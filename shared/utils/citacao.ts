import { autorBase, type Obra } from './acervo'
import { semAcento } from './texto'

const INSTITUICAO = /igreja|diocese|comissão|centro|junta|comunhão|sínodo|província|secretaria|church|ieab|encontro|clero|arcebispos|fé & ordem|gt comunicação/i
const SUFIXO = /^(filho|neto|junior|júnior|jr\.?|sobrinho)$/i

const partes = (nome: string) => {
  const base = autorBase(nome)
  if (INSTITUICAO.test(base) || !base.includes(' ')) return { inst: true, sobrenome: base, resto: '' }
  const p = base.split(' ')
  let n = 1
  if (p.length > 2 && SUFIXO.test(p[p.length - 1]!)) n = 2
  return { inst: false, sobrenome: p.slice(-n).join(' '), resto: p.slice(0, -n).join(' ') }
}

const MES_ABNT = ['jan.', 'fev.', 'mar.', 'abr.', 'maio', 'jun.', 'jul.', 'ago.', 'set.', 'out.', 'nov.', 'dez.']

export type FormatoDaCitacao = 'ABNT' | 'APA' | 'BibTeX'
export const FORMATOS: FormatoDaCitacao[] = ['ABNT', 'APA', 'BibTeX']

/** Referência pronta para copiar. Usa só o que está na ficha; edição e páginas ficam por conta do leitor. */
export const citar = (o: Pick<Obra, 'titulo' | 'autores' | 'ano' | 'slug' | 'tipo'>, formato: FormatoDaCitacao, url: string, hoje = new Date()): string => {
  const titulo = o.titulo.replace(/\.$/, '')
  const autores = o.autores.map((a) => partes(a.nome))

  if (formato === 'ABNT') {
    const nomes = autores.slice(0, 3).map((a) => (a.inst ? a.sobrenome.toUpperCase() : `${a.sobrenome.toUpperCase()}, ${a.resto}`)).join('; ')
    const quem = autores.length > 3 ? `${nomes.split('; ')[0]} et al.` : nomes
    const acesso = `${hoje.getDate()} ${MES_ABNT[hoje.getMonth()]} ${hoje.getFullYear()}`
    return `${quem ? `${quem.replace(/\.$/, '')}. ` : ''}${titulo}. ${o.ano || '[S. d.]'}. Disponível em: ${url}. Acesso em: ${acesso}.`
  }

  if (formato === 'APA') {
    const nomes = autores.map((a) => (a.inst ? a.sobrenome : `${a.sobrenome}, ${a.resto.split(' ').filter((p) => /^\p{Lu}/u.test(p)).map((p) => `${p[0]}.`).join(' ')}`))
    const quem = nomes.length > 1 ? `${nomes.slice(0, -1).join(', ')}, & ${nomes[nomes.length - 1]}` : nomes[0] || ''
    return quem
      ? `${quem.replace(/\.$/, '')}${/\.$/.test(quem) ? '.' : ''} (${o.ano || 's.d.'}). ${titulo}. ${url}`
      : `${titulo}. (${o.ano || 's.d.'}). ${url}`
  }

  const chave = `${semAcento(autores[0]?.sobrenome || 'cantuaria').replace(/[^a-z]/g, '').slice(0, 24)}${o.ano || ''}`
  const linhas = [
    autores.length ? `  author = {${autores.map((a) => (a.inst ? `{${a.sobrenome}}` : `${a.sobrenome}, ${a.resto}`)).join(' and ')}}` : '',
    `  title = {${titulo}}`,
    o.ano ? `  year = {${o.ano}}` : '',
    `  url = {${url}}`
  ].filter(Boolean)
  return `@misc{${chave},\n${linhas.join(',\n')}\n}`
}
