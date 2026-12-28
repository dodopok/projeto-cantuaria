/** Obras guardadas para depois. Ficam só neste aparelho, sem cadastro. */
const CHAVE = 'cantuaria-salvos'

export const useGuardadas = () => {
  const lista = useState<string[]>('guardadas', () => [])
  const pronto = useState('guardadas-pronto', () => false)

  const ler = () => {
    try {
      const v = JSON.parse(localStorage.getItem(CHAVE) || '[]')
      lista.value = Array.isArray(v) ? v.filter((s) => typeof s === 'string') : []
    } catch { lista.value = [] }
  }

  onMounted(() => {
    if (pronto.value) return
    pronto.value = true
    ler()
    window.addEventListener('storage', (e) => { if (e.key === CHAVE) ler() })
  })

  const guardada = (slug: string) => lista.value.includes(slug)
  const alternar = (slug: string) => {
    lista.value = guardada(slug) ? lista.value.filter((s) => s !== slug) : [slug, ...lista.value]
    try { localStorage.setItem(CHAVE, JSON.stringify(lista.value)) } catch { /* navegação privada */ }
  }
  return { lista, pronto, guardada, alternar }
}
