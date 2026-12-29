import type { SupabaseClient } from '@supabase/supabase-js'
import { countPdfPages, extractPdfPages, joinChunks, missingPagesMark, planChunks, transcribePdfRange } from '../lib/transcription-core.mjs'

/**
 * Retranscrição em segundo plano, sem navegador aberto.
 *
 * Cada execução do cron avança um pouco a fila: prepara documentos (queued → active),
 * transcreve partes pendentes e grava os que terminaram (active → done). Execuções
 * podem se sobrepor: cada passo é reservado com um UPDATE condicional, então duas
 * execuções nunca pegam o mesmo documento ou a mesma parte.
 *
 * O texto publicado só é trocado quando todas as partes deram certo e o resultado
 * não encolheu. O texto anterior fica em transcription_queue.previous_markdown.
 */
const MAX_ACTIVE_DOCS = 3
const CONCURRENCY = 6
const MAX_ATTEMPTS = 4
/** Depois disso não começa parte nova: a função é encerrada aos 300 s. */
const START_UNTIL_MS = 140_000
const HARD_STOP_MS = 280_000
/** Reserva mais velha que isto é de uma execução que morreu. */
const STALE_MS = 6 * 60_000
/** Espera antes de repetir uma parte que falhou, para não gastar as tentativas numa instabilidade curta. */
const RETRY_AFTER_MS = 60_000
const INCOMPLETE_MARK = '[transcrição incompleta nesta página]'

const now = () => new Date().toISOString()

/** Tamanho sem as linhas de pontos repetidos (o texto antigo às vezes tem 100 mil pontos). */
export const usefulLength = (text: string | null | undefined) =>
  (text || '').replace(/(?:[.·_-]\s?){6,}/g, ' ').replace(/\s+/g, ' ').trim().length

const check = <T>(res: { data: T; error: any }): T => {
  if (res.error) throw new Error(`Supabase: ${res.error.message}`)
  return res.data
}

const releaseStale = async (db: SupabaseClient) => {
  const limit = new Date(Date.now() - STALE_MS).toISOString()
  check(await db.from('transcription_queue').update({ status: 'queued', updated_at: now() }).eq('status', 'preparing').lt('updated_at', limit))
  check(await db.from('transcription_queue').update({ status: 'active', updated_at: now() }).eq('status', 'finishing').lt('updated_at', limit))
}

/** Reserva a mudança de status; false se outra execução chegou antes. */
const claimDoc = async (db: SupabaseClient, id: string, from: string, to: string) =>
  !!check(await db.from('transcription_queue').update({ status: to, updated_at: now() })
    .eq('document_id', id).eq('status', from).select('document_id'))?.length

const setDoc = async (db: SupabaseClient, id: string, values: Record<string, unknown>) =>
  check(await db.from('transcription_queue').update({ ...values, updated_at: now() }).eq('document_id', id))

const prepareDocs = async (db: SupabaseClient) => {
  const { count, error } = await db.from('transcription_queue')
    .select('document_id', { count: 'exact', head: true }).in('status', ['preparing', 'active', 'finishing'])
  if (error) throw new Error(`Supabase: ${error.message}`)
  const free = MAX_ACTIVE_DOCS - (count ?? 0)
  if (free <= 0) return

  const next = check(await db.from('transcription_queue').select('document_id, attempts')
    .eq('status', 'queued').order('priority').order('created_at').limit(free)) || []

  for (const { document_id: id, attempts } of next) {
    if (!await claimDoc(db, id, 'queued', 'preparing')) continue
    try {
      // Já refeito pelo painel depois de entrar na fila? Não refaz.
      const doc = check(await db.from('documents').select('transcribed_at').eq('id', id).single())
      if (doc?.transcribed_at) {
        await setDoc(db, id, { status: 'skipped' })
        continue
      }
      const bytes = await downloadDocumentPdf(await getDocumentFileUrl(db, id))
      const pages = await countPdfPages(bytes)
      check(await db.from('transcription_chunks').delete().eq('document_id', id))
      check(await db.from('transcription_chunks').insert(
        planChunks(pages, bytes.length).map(c => ({ document_id: id, page_from: c.from, page_to: c.to, status: 'pending' }))
      ))
      await setDoc(db, id, { status: 'active', page_count: pages, error: null })
    } catch (err: any) {
      const failed = attempts + 1 >= MAX_ATTEMPTS
      await setDoc(db, id, { status: failed ? 'error' : 'queued', attempts: attempts + 1, error: String(err?.message || err).slice(0, 500) })
    }
  }
}

const activeDocIds = async (db: SupabaseClient): Promise<string[]> =>
  (check(await db.from('transcription_queue').select('document_id')
    .eq('status', 'active').order('priority').order('created_at')) || []).map((d: any) => d.document_id)

/** Reserva a próxima parte pendente (ou abandonada) dos documentos ativos. */
const claimChunk = async (db: SupabaseClient) => {
  const ids = await activeDocIds(db)
  if (!ids.length) return null
  const stale = new Date(Date.now() - STALE_MS).toISOString()

  const retry = new Date(Date.now() - RETRY_AFTER_MS).toISOString()

  const candidates = check(await db.from('transcription_chunks')
    .select('id, document_id, page_from, page_to, attempts, status, updated_at')
    .in('document_id', ids).lt('attempts', MAX_ATTEMPTS)
    .or(`status.eq.pending,and(status.eq.error,updated_at.lt."${retry}"),and(status.eq.processing,updated_at.lt."${stale}")`)
    .order('attempts').order('page_from').limit(30)) || []

  for (const c of candidates) {
    const claimed = check(await db.from('transcription_chunks')
      .update({ status: 'processing', attempts: c.attempts + 1, updated_at: now() })
      .eq('id', c.id).eq('status', c.status).eq('attempts', c.attempts).select('id'))
    if (claimed?.length) return { ...c, attempts: c.attempts + 1 }
  }
  return null
}

const splitChunk = async (db: SupabaseClient, chunk: any) => {
  const mid = Math.floor((chunk.page_from + chunk.page_to) / 2)
  // Primeiro a segunda metade: se a execução morrer entre os dois passos, a parte
  // original continua inteira e a repetição é resolvida pelo upsert.
  check(await db.from('transcription_chunks').upsert(
    { document_id: chunk.document_id, page_from: mid + 1, page_to: chunk.page_to, status: 'pending', attempts: 0, updated_at: now() },
    { onConflict: 'document_id,page_from' }
  ))
  check(await db.from('transcription_chunks')
    .update({ page_to: mid, status: 'pending', attempts: 0, error: null, updated_at: now() }).eq('id', chunk.id))
}

const processChunk = async (db: SupabaseClient, chunk: any, hardStop: number) => {
  const claude = useClaudeConfig()
  const canSplit = chunk.page_to > chunk.page_from
  const signal = AbortSignal.timeout(Math.max(1000, hardStop - Date.now()))
  try {
    const doc: any = check(await db.from('documents').select('title').eq('id', chunk.document_id).single())
    const queue: any = check(await db.from('transcription_queue').select('page_count, model, rights_note').eq('document_id', chunk.document_id).single())
    const bytes = await downloadDocumentPdf(await getDocumentFileUrl(db, chunk.document_id))
    const result = await transcribePdfRange({
      apiKey: claude.apiKey,
      model: queue?.model || claude.ocrModel,
      pdfBytes: await extractPdfPages(bytes, chunk.page_from, chunk.page_to),
      from: chunk.page_from,
      to: chunk.page_to,
      totalPages: queue?.page_count ?? chunk.page_to,
      title: doc?.title,
      rightsNote: queue?.rights_note,
      signal
    })
    if (result.truncated && canSplit) return await splitChunk(db, chunk)

    check(await db.from('transcription_chunks').update({
      status: 'done',
      markdown: result.truncated ? `${result.markdown}\n\n${INCOMPLETE_MARK}` : result.markdown,
      model: result.model,
      input_tokens: result.inputTokens,
      output_tokens: result.outputTokens,
      error: null,
      updated_at: now()
    }).eq('id', chunk.id))
  } catch (err: any) {
    // O modelo não quis transcrever: tenta mais uma vez e, se repetir, respeita e deixa
    // um aviso no lugar. Não divide nem insiste.
    if (err?.declined && chunk.attempts >= 2) {
      check(await db.from('transcription_chunks').update({
        status: 'done',
        markdown: missingPagesMark(chunk.page_from, chunk.page_to),
        error: null,
        updated_at: now()
      }).eq('id', chunk.id))
      return
    }
    // Demorou demais ou falhou várias vezes: partes menores costumam resolver
    if (canSplit && !err?.declined && (signal.aborted || chunk.attempts >= MAX_ATTEMPTS - 1)) return await splitChunk(db, chunk)
    // Limite de taxa ou API sobrecarregada não conta como tentativa
    const busy = err?.status === 429 || err?.status === 529
    check(await db.from('transcription_chunks').update({
      status: 'error',
      attempts: busy ? chunk.attempts - 1 : chunk.attempts,
      error: String(err?.message || err).slice(0, 500),
      updated_at: now()
    }).eq('id', chunk.id))
    if (busy) await new Promise(r => setTimeout(r, 20_000))
  }
}

const finishDocs = async (db: SupabaseClient) => {
  let finished = 0
  for (const id of await activeDocIds(db)) {
    const open = check(await db.from('transcription_chunks').select('id').eq('document_id', id)
      .or(`status.in.(pending,processing),and(status.eq.error,attempts.lt.${MAX_ATTEMPTS})`).limit(1))
    if (open?.length) continue
    if (!await claimDoc(db, id, 'active', 'finishing')) continue

    const chunks: any[] = check(await db.from('transcription_chunks')
      .select('page_from, page_to, status, markdown, model, input_tokens, output_tokens, error')
      .eq('document_id', id).order('page_from')) || []
    const doc: any = check(await db.from('documents').select('content_markdown').eq('id', id).single())
    const queue: any = check(await db.from('transcription_queue').select('page_count, previous_markdown, previous_chars').eq('document_id', id).single())

    // Se uma execução morreu depois da cópia, vale a cópia já guardada (o documento pode já ter o texto novo)
    const previous: string | null = queue?.previous_chars != null ? queue.previous_markdown : (doc?.content_markdown ?? null)
    const markdown = joinChunks(chunks.filter(c => c.status === 'done'))
    const summary = {
      previous_markdown: previous,
      previous_chars: previous?.length ?? 0,
      new_chars: markdown.length,
      input_tokens: chunks.reduce((n, c) => n + (c.input_tokens || 0), 0),
      output_tokens: chunks.reduce((n, c) => n + (c.output_tokens || 0), 0)
    }

    const failed = chunks.filter(c => c.status !== 'done')
    const before = usefulLength(previous)
    const after = usefulLength(markdown)
    const problem = failed.length
      ? `${failed.length} parte(s) com erro: ${failed.map(c => `p. ${c.page_from}-${c.page_to} ${c.error || ''}`).join('; ')}`
      : after < Math.max(1, before * 0.9)
        ? `Texto novo menor que o anterior (${before} → ${after} caracteres úteis)`
        : null

    // Na dúvida, o texto publicado fica como está e as partes ficam guardadas para revisão
    if (problem) {
      await setDoc(db, id, { ...summary, status: 'review', error: problem.slice(0, 1000) })
      continue
    }

    // A cópia do texto anterior é gravada antes da troca
    await setDoc(db, id, summary)
    check(await db.from('documents').update({
      content_markdown: markdown,
      page_count: queue?.page_count ?? null,
      transcription_status: chunks.some(c => c.markdown?.includes(INCOMPLETE_MARK) || c.markdown === missingPagesMark(c.page_from, c.page_to)) ? 'partial' : 'complete',
      transcription_model: [...new Set(chunks.map(c => c.model).filter(Boolean))].join(', ') || null,
      transcribed_at: now()
    }).eq('id', id))
    await setDoc(db, id, { status: 'done', error: null })
    check(await db.from('transcription_chunks').delete().eq('document_id', id))
    finished++
  }
  if (finished) await purgeCache()
  return finished
}

export const runTranscriptionQueue = async () => {
  const started = Date.now()
  const db = useAdminSupabase()

  const waiting = check(await db.from('transcription_queue').select('document_id')
    .in('status', ['queued', 'preparing', 'active', 'finishing']).limit(1))
  if (!waiting?.length) return { idle: true }

  await releaseStale(db)
  await prepareDocs(db)

  let chunks = 0
  const worker = async () => {
    while (Date.now() - started < START_UNTIL_MS) {
      const chunk = await claimChunk(db)
      if (!chunk) return
      await processChunk(db, chunk, started + HARD_STOP_MS)
      chunks++
    }
  }
  const results = await Promise.allSettled(Array.from({ length: CONCURRENCY }, worker))
  for (const r of results) if (r.status === 'rejected') console.error('[Fila de transcrição]', r.reason)

  const finished = await finishDocs(db)
  return { idle: false, chunks, finished }
}
