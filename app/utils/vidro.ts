/** Desenho do vidro: gomos claros em volta do pictograma. A semente dá a cada obra um corte próprio. */
export const vidro = (semente = '') => {
  let h = 7
  for (const c of semente) h = (h * 31 + c.charCodeAt(0)) >>> 0
  const n = semente ? [8, 10, 12, 14, 16, 18][h % 6]! : 12
  const giro = semente ? ((h >>> 5) % 30) * Math.PI / 180 : 0
  const anel = semente ? 26 + ((h >>> 9) % 14) : 0
  const r = (x: number) => Math.round(x * 10) / 10
  const p = (raio: number, a: number) => `${r(50 + raio * Math.sin(a))} ${r(50 - raio * Math.cos(a))}`

  const claros: string[] = ['', '']
  let riscos = anel ? `M${50 - anel} 50a${anel} ${anel} 0 1 0 ${2 * anel} 0a${anel} ${anel} 0 1 0 ${-2 * anel} 0` : ''
  for (let i = 0; i < n; i++) {
    const a = i * 2 * Math.PI / n + giro
    const b = a + 2 * Math.PI / n
    const tom = i % (n % 3 ? 2 : 3)
    if (tom) claros[tom - 1] += `M50 50L${p(48, a)}A48 48 0 0 1 ${p(48, b)}Z`
    riscos += `M50 50L${p(48, a)}`
  }
  return { claros, riscos }
}
