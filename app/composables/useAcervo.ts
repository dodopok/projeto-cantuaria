/** Índice do acervo no navegador: baixa uma vez, só quando a busca ou os filtros precisam. */
let pedido: Promise<Obra[]> | null = null
let recebido = 0
const VALIDADE = 5 * 60_000

export const carregarIndice = (): Promise<Obra[]> => {
  if (import.meta.server) return $fetch<Obra[]>('/api/acervo')
  if (!pedido || Date.now() - recebido > VALIDADE) {
    recebido = Date.now()
    pedido = $fetch<Obra[]>('/api/acervo').catch((err) => { pedido = null; throw err })
  }
  return pedido
}

export const useBusca = () => {
  const aberta = useState('busca-aberta', () => false)
  const inicio = useState('busca-inicio', () => '')
  return {
    aberta,
    inicio,
    abrir: (texto = '') => {
      inicio.value = texto
      aberta.value = true
      carregarIndice().catch(() => {})
    }
  }
}

/** Repassa a falha da API como erro de página: 404 é "não existe", o resto é "tente de novo". */
export const falhaDaPagina = (erro: any, naoExiste: string) => {
  const status = Number(erro?.statusCode || erro?.status) || 503
  return status === 404
    ? createError({ statusCode: 404, statusMessage: 'Nao encontrado', message: naoExiste, fatal: true })
    : createError({ statusCode: 503, statusMessage: 'Acervo temporariamente indisponivel', message: 'O acervo está fora do ar por um instante.', fatal: true })
}
