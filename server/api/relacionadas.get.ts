/** Obras para continuar a leitura e o endereço principal de cada autor da obra. */
export default defineEventHandler(async (event) => {
  const slug = String(getQuery(event).slug || '').toLowerCase()
  const lista = (await acervoOuErro()).map(paraLista)
  const obra = lista.find((o) => o.slug === slug)
  if (!obra) return { obras: [] as Obra[], autores: {} as Record<string, string> }
  const autores = autoresDoAcervo(lista)
  return {
    obras: relacionadas(lista, obra),
    autores: Object.fromEntries(obra.autores.map((a) => [a.slug, autores.find((x) => x.slug === a.slug || x.variantes.includes(a.slug))?.slug || a.slug]))
  }
})
