/** Minúsculas e sem acento, para comparar e buscar. */
export const semAcento = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()

export const plural = (n: number, um: string, varios: string) => `${n.toLocaleString('pt-BR')} ${n === 1 ? um : varios}`

export const obras = (n: number) => plural(n, 'obra', 'obras')

/** Corta em uma palavra inteira, para descrições de busca. */
export const cortar = (s: string | null | undefined, max = 160) => {
  const t = (s || '').replace(/\s+/g, ' ').trim()
  return t.length > max ? `${t.slice(0, max - 1).replace(/\s+\S*$/, '')}…` : t
}
