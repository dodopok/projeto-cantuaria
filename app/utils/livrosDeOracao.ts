/** O que distingue cada edição do Livro de Oração Comum no acervo. */
const EDICOES: Record<string, { igreja: string, nota: string }> = {
  'the-book-of-common-prayer-1662-go2k': { igreja: 'Igreja da Inglaterra', nota: 'Texto de 1662, impressão de 1762' },
  'the-book-of-common-prayer-canada-1962-eonh': { igreja: 'Igreja Anglicana do Canadá', nota: 'Edição canadense de 1962' },
  'the-book-of-common-prayer-tec-1979-gofo': { igreja: 'Igreja Episcopal dos Estados Unidos', nota: 'Edição de 1979' },
  'livro-de-oracao-comum-ieab-2015-wqji': { igreja: 'Igreja Episcopal Anglicana do Brasil', nota: 'Edição de 1987' },
  'the-book-of-common-prayer-tec-2007-h2m8': { igreja: 'Igreja Episcopal dos Estados Unidos', nota: 'Texto de 1979, edição certificada em 2007' },
  'livro-de-oracao-comum-brasileiro-2008-6s6e': { igreja: 'Diocese do Recife', nota: 'Edição de 2008' },
  'livro-de-oracao-comum-iarb-7sgv': { igreja: 'Igreja Anglicana Reformada no Brasil', nota: 'Edição de 2009' },
  'livro-de-oracao-comum-ieab-2021-2015-86vj': { igreja: 'Igreja Episcopal Anglicana do Brasil', nota: 'Edição de 2015, reimpressa em 2021' },
  'the-book-of-common-prayer-acna-2019-rer7': { igreja: 'Igreja Anglicana na América do Norte', nota: 'Edição de 2019' }
}
export const edicaoDoLivro = (o: { slug: string }) => EDICOES[o.slug]
