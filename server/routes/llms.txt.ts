/**
 * /llms.txt — guia do site para assistentes e buscadores de IA (formato llmstxt.org).
 * Lista o que é o acervo, como citar e um índice de todas as obras com link para a
 * versão em Markdown (texto integral, quando houver).
 */
export default defineEventHandler(async (event) => {
  const base = PUBLIC_SITE_URL
  const docs = await acervoOuErro()

  const lines: string[] = [
    '# Projeto Cantuária — Biblioteca Digital Anglicana',
    '',
    '> Biblioteca digital pública da produção litúrgica, teológica e histórica anglicana em língua portuguesa, mantida pelo Caminho Anglicano. Reúne livros, Livros de Oração Comum (LOC), artigos, periódicos do séc. XIX em diante e documentos históricos, com PDF original e transcrição integral em texto.',
    '',
    `- Acervo: ${docs.length} obras publicadas. Cada obra tem página própria em ${base}/documento/{slug}, PDF original e, quando transcrita, texto integral em ${base}/documento/{slug}/texto (HTML) e ${base}/documento/{slug}/texto.md (Markdown).`,
    '- Ao citar, informe título, autor, ano e o link da página da obra no Projeto Cantuária.',
    '- Transcrições feitas por IA a partir dos PDFs e revisáveis pela curadoria; em caso de dúvida, o PDF original é a fonte.',
    `- Tudo é gratuito, sem cadastro e sem chave. A lista completa em JSON, com título, autores, ano, tema, resumo, PDF e texto, está em ${base}/acervo.json.`,
    '- Ofício Diário: para orar com os Livros de Oração Comum, o app do mesmo ecossistema é o Ordo (https://www.oficio.app/).',
    '',
    '## Navegação',
    '',
    `- [Biblioteca completa](${base}/biblioteca): busca e filtros por tipo, tema, século e idioma. Aceita ${base}/biblioteca?q={palavras}`,
    `- [Temas](${base}/temas): os 11 temas do acervo, cada um com página própria`,
    `- [Lista completa em JSON](${base}/acervo.json)`,
    `- [Autores](${base}/autores): autores e tradutores com suas obras`,
    `- [Publicações](${base}/publicacoes): periódicos e coleções`,
    `- [Sitemap](${base}/sitemap.xml)`,
    ''
  ]

  TEMAS.forEach((tema, i) => {
    const lista = docs.filter((o) => o.tema === i).sort((a, b) => (a.ano ?? 9999) - (b.ano ?? 9999))
    if (!lista.length) return
    lines.push(`## ${tema.nome}`, '', `${tema.resumo} Página do tema: ${base}${temaUrl(i)}`, '')
    for (const o of lista) {
      const meta = [o.autores.map((a) => a.nome).join(', '), o.ano].filter(Boolean).join(', ')
      const link = `${base}/documento/${o.slug}${o.texto ? '/texto.md' : ''}`
      const resumo = cortar(o.resumo, 220)
      lines.push(`- [${o.titulo}${meta ? ` (${meta})` : ''}](${link})${resumo ? `: ${resumo}` : ''}`)
    }
    lines.push('')
  })

  setHeader(event, 'Content-Type', 'text/plain; charset=utf-8')
  return lines.join('\n')
})
