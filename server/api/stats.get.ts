/** Números do acervo. */
export default defineEventHandler(async () => {
  const lista = await acervoOuErro()
  return {
    documents: lista.length,
    transcribed: lista.filter((o) => o.texto).length,
    authors: autoresDoAcervo(lista).length,
    categories: TEMAS.length
  }
})
