/**
 * /documento/{slug}/texto.md — texto integral da obra em Markdown, com cabeçalho de
 * metadados. Formato leve para assistentes de IA e leitores de tela; a página HTML
 * correspondente é /documento/{slug}/texto.
 */
export default defineEventHandler(async (event) => {
  const slug = String(getRouterParam(event, 'slug') || '').toLowerCase()
  const supabase = useAdminSupabase()

  const { data: doc, error } = await supabase
    .from('documents')
    .select('title, slug, summary, type, language, publication_year, content_markdown, publication_id, authors(name), categories(name)')
    .eq('slug', slug)
    .eq('status', 'published')
    .maybeSingle()

  // Falha do banco é passageira: 503, nunca "não encontrada"
  if (error) throw bancoForaDoAr(error)

  if (!doc?.content_markdown) {
    throw createError({ statusCode: 404, statusMessage: 'Transcrição não encontrada' })
  }

  const d: any = doc
  const tema = TEMAS[temaDaObra(d)]!
  const page = `${PUBLIC_SITE_URL}/documento/${d.slug}`
  const header = [
    `# ${tituloLimpo(d.title)}`,
    '',
    d.authors?.length ? `- Autor(es): ${d.authors.map((a: any) => autorNaObra(a.name)).join(', ')}` : null,
    d.publication_year ? `- Ano: ${d.publication_year}` : null,
    `- Tipo: ${tipoNome(tipoDaObra(d.type, temaDaObra(d)))}`,
    `- Tema: ${tema.nome}`,
    `- Idioma: ${idiomaNormal(d.language)}`,
    `- Fonte: Projeto Cantuária — Biblioteca Digital Anglicana (${page})`,
    '- Transcrição integral gerada por IA a partir do PDF original; em caso de dúvida, consulte o PDF.',
    d.summary ? `\n## Resumo\n\n${d.summary.trim()}` : null,
    '',
    '---',
    ''
  ].filter((l) => l !== null).join('\n')

  setHeader(event, 'Content-Type', 'text/markdown; charset=utf-8')
  setHeader(event, 'Link', `<${page}/texto>; rel="canonical"`)
  return `${header}\n${d.content_markdown.trim()}\n`
})
