/** Índice leve de todas as obras, usado pela busca instantânea no navegador. */
export default defineEventHandler(async () => (await acervoOuErro()).map(paraLista))
