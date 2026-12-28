/** /acervo.json: a lista completa em um arquivo só, para IAs, pesquisa e integrações. */
export default defineEventHandler(async (event) => {
  const lista = await acervoOuErro()
  setHeader(event, 'Content-Type', 'application/json; charset=utf-8')
  setHeader(event, 'Access-Control-Allow-Origin', '*')
  return {
    nome: 'Projeto Cantuária',
    descricao: 'Biblioteca digital anglicana em português, gratuita e sem cadastro.',
    site: `${PUBLIC_SITE_URL}/`,
    como_citar: 'Informe título, autor, ano e o endereço da página da obra.',
    aviso: 'O texto em Markdown é transcrito por IA a partir do PDF. Em caso de dúvida, o PDF é a fonte.',
    total: lista.length,
    temas: TEMAS.map((t, i) => ({ nome: t.nome, url: `${PUBLIC_SITE_URL}${temaUrl(i)}`, obras: lista.filter((o) => o.tema === i).length })),
    obras: lista.map((o) => {
      const url = `${PUBLIC_SITE_URL}/documento/${o.slug}`
      return {
        titulo: o.titulo,
        autores: o.autores.map((a) => a.nome),
        ano: o.ano,
        tipo: tipoNome(o.tipo),
        tema: TEMAS[o.tema]!.nome,
        idioma: o.idioma,
        assuntos: o.assuntos ? o.assuntos.split(', ') : [],
        resumo: o.resumo,
        url,
        pdf: o.pdf,
        texto: o.texto ? `${url}/texto` : null,
        markdown: o.texto ? `${url}/texto.md` : null
      }
    })
  }
})
