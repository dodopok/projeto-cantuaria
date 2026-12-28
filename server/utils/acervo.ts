/** Obra com o que só o servidor precisa (resumo, capa e data de entrada). */
export interface ObraCompleta extends Obra {
  resumo: string | null
  capa: string | null
  entrada: string | null
}

const COLUNAS = 'slug, title, type, language, publication_year, publication_id, file_url, thumbnail_url, summary, created_at, has_markdown, views_count, authors(name, slug), categories(name, slug), tags(name)'

/**
 * Todas as obras publicadas, da mais recente para a mais antiga. É a fonte única das listas,
 * da busca, do acervo.json, do llms.txt e do sitemap. Fica 1 minuto em cache; quando o banco
 * falha, a função lança o erro (que não entra no cache) em vez de devolver uma lista vazia.
 */
export const carregarAcervo = defineCachedFunction(async (): Promise<ObraCompleta[]> => {
  const linhas = await publishedDocuments(useAdminSupabase(), COLUNAS)
  return (linhas as any[]).reverse().map((d) => ({
    ...paraObra(d),
    resumo: d.summary?.trim() || null,
    capa: typeof d.thumbnail_url === 'string' && d.thumbnail_url.startsWith('http') ? d.thumbnail_url : null,
    entrada: d.created_at || null
  }))
}, { name: 'acervo', getKey: () => 'tudo', maxAge: 60, swr: true })

export const paraLista = ({ resumo, capa, entrada, ...obra }: ObraCompleta): Obra => obra

/** Falha do banco vira 503 (tente de novo), nunca 404 nem lista vazia. */
export const acervoOuErro = async (): Promise<ObraCompleta[]> => {
  try {
    return await carregarAcervo()
  } catch (err: any) {
    throw bancoForaDoAr(err)
  }
}

/** Erro padrão para banco indisponível: 503 não é indexado nem guardado como "não encontrado". */
export const bancoForaDoAr = (err?: any) => {
  console.error('[Acervo] Banco indisponível:', err?.message || err)
  return createError({ statusCode: 503, statusMessage: 'Acervo temporariamente indisponivel', message: 'O acervo está fora do ar por um instante. Tente de novo em alguns minutos.' })
}
