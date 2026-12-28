export const iniciaisDe = (nome: string) => {
  const p = nome.split(' ').filter((x) => /^\p{Lu}/u.test(x))
  return `${p[0]?.[0] || nome[0] || ''}${p.length > 1 ? p[p.length - 1]![0] : ''}`
}
export const corDoNome = (nome: string) => ['#1E2C5C', '#7A1E2E', '#24574A', '#4A2A4E', '#27505F'][nome.length % 5]!
