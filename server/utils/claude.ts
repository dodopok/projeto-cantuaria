import { createError } from 'h3'
import { DEFAULT_METADATA_MODEL, DEFAULT_OCR_MODEL } from '../lib/transcription-core.mjs'

/** Configuração do Claude (Anthropic). Modelos podem ser trocados por variável de ambiente. */
export const useClaudeConfig = () => {
  const config = useRuntimeConfig()
  const apiKey = (config.anthropicApiKey as string) || process.env.ANTHROPIC_API_KEY
  if (!apiKey) {
    throw createError({ statusCode: 500, statusMessage: 'ANTHROPIC_API_KEY não configurada.' })
  }
  return {
    apiKey,
    ocrModel: (config.anthropicOcrModel as string) || DEFAULT_OCR_MODEL,
    metadataModel: (config.anthropicMetadataModel as string) || DEFAULT_METADATA_MODEL
  }
}

const downloads = new Map<string, Promise<Uint8Array>>()
const TMP_PREFIX = 'cantuaria-'
/** O /tmp da função tem 512 MB; acima disto os PDFs mais antigos saem. */
const TMP_LIMIT_BYTES = 250 * 1024 * 1024

const pruneTmp = async () => {
  const { readdir, stat, unlink } = await import('node:fs/promises')
  const files = await Promise.all((await readdir('/tmp')).filter(f => f.startsWith(TMP_PREFIX) && f.endsWith('.pdf')).map(async f => {
    const s = await stat(`/tmp/${f}`)
    return { path: `/tmp/${f}`, size: s.size, time: s.mtimeMs }
  }))
  let total = files.reduce((n, f) => n + f.size, 0)
  for (const f of files.sort((a, b) => a.time - b.time)) {
    if (total <= TMP_LIMIT_BYTES) break
    await unlink(f.path)
    total -= f.size
  }
}

const fetchPdf = async (fileUrl: string): Promise<Uint8Array> => {
  const { createHash, randomUUID } = await import('node:crypto')
  const { readFile, writeFile, stat, rename, unlink } = await import('node:fs/promises')
  const cachePath = `/tmp/${TMP_PREFIX}${createHash('sha1').update(fileUrl).digest('hex')}.pdf`

  try {
    const s = await stat(cachePath)
    if (s.size > 0) return new Uint8Array(await readFile(cachePath))
  } catch {}

  const res = await fetch(fileUrl)
  if (!res.ok) throw createError({ statusCode: 502, statusMessage: `Falha ao baixar o PDF (HTTP ${res.status}).` })
  const bytes = new Uint8Array(await res.arrayBuffer())
  // Grava com outro nome e renomeia: ninguém lê um arquivo pela metade
  const partial = `${cachePath}.${randomUUID()}`
  try {
    await pruneTmp()
    await writeFile(partial, bytes)
    await rename(partial, cachePath)
  } catch {
    await unlink(partial).catch(() => {})
  }
  return bytes
}

/**
 * Baixa o PDF do documento (URL lida do banco) com cache em /tmp na mesma instância.
 * Partes em paralelo do mesmo documento dividem um único download.
 */
export const downloadDocumentPdf = (fileUrl: string): Promise<Uint8Array> => {
  let pending = downloads.get(fileUrl)
  if (!pending) {
    pending = fetchPdf(fileUrl).finally(() => downloads.delete(fileUrl))
    downloads.set(fileUrl, pending)
  }
  return pending
}
