import { TEMAS } from './temas'
import { SECULOS, idiomaNormal, seculoDe, tipoNome, type Obra, type TipoSlug } from './acervo'
import { semAcento } from './texto'
import { categoriasAtuais } from './enderecosAntigos'

/**
 * Busca do acervo, igual no servidor e no navegador. Entende tipo, ano, século e idioma
 * escritos na frase ("jornal 1894", "livro de oração em inglês"), aceita sinônimos e
 * tolera erro de digitação.
 */
const VAZIAS = new Set('de da do das dos e o a os as em no na com por para sobre um uma que quero ler obra obras pdf gratis'.split(' '))

const SINONIMOS: Record<string, string> = {
  missa: 'liturgia', eucaristia: 'liturgia', culto: 'liturgia', hino: 'hinario', hinos: 'hinario', cantico: 'hinario',
  rezar: 'oracao', reza: 'oracao', oracoes: 'oracao', biblia: 'biblico', mulher: 'feminino', mulheres: 'feminino',
  bispa: 'bispo', padre: 'presbitero', missao: 'missionari', catecismo: 'catequese'
}

const ROMANOS: Record<string, string> = { xvi: '16', xvii: '17', xviii: '18', xix: '19', xx: '20', xxi: '21' }
const IDIOMAS_BUSCA: Record<string, string> = { portugues: 'Português', ingles: 'Inglês', espanhol: 'Espanhol', latim: 'Latim' }

interface Entendido {
  tipo: TipoSlug | ''
  ano: number
  seculo: string
  idioma: string
  /** Rótulos para mostrar "Entendi: …". */
  rotulos: string[]
  palavras: string[]
}

export interface ResultadoDaBusca {
  obras: Obra[]
  entendi: string[]
  /** Nenhum resultado exato: estes são os de grafia parecida. */
  aproximado: boolean
  palavras: string[]
}

interface Ficha { titulo: string, autor: string, geral: string, ano: string, palavras: string[] }

const fichas = new WeakMap<Obra[], Ficha[]>()
const fichasDe = (lista: Obra[]) => {
  let f = fichas.get(lista)
  if (!f) {
    f = lista.map((o) => {
      const titulo = semAcento(o.titulo)
      const autor = semAcento(o.autores.map((a) => a.nome).join(' '))
      const geral = semAcento(`${TEMAS[o.tema]?.nome || ''} ${o.assuntos}`)
      return { titulo, autor, geral, ano: String(o.ano || ''), palavras: [...new Set(`${titulo} ${autor} ${geral}`.split(/[^a-z0-9]+/))].filter((x) => x.length > 3) }
    })
    fichas.set(lista, f)
  }
  return f
}

/** Distância de edição, parando quando passa do limite. */
const distancia = (a: string, b: string, limite: number) => {
  if (Math.abs(a.length - b.length) > limite) return 9
  let p = Array.from({ length: b.length + 1 }, (_, i) => i)
  for (let i = 1; i <= a.length; i++) {
    const c = [i]
    for (let j = 1; j <= b.length; j++) c[j] = Math.min(p[j]! + 1, c[j - 1]! + 1, p[j - 1]! + (a[i - 1] === b[j - 1] ? 0 : 1))
    p = c
  }
  return p[b.length]!
}

export const entender = (frase: string, literal = false): Entendido => {
  let s = ` ${semAcento(frase).replace(/[^a-z0-9 ]+/g, ' ').replace(/\s+/g, ' ').trim()} `
  const e: Entendido = { tipo: '', ano: 0, seculo: '', idioma: '', rotulos: [], palavras: [] }
  const tirar = (re: RegExp, fn: (m: RegExpMatchArray) => void) => {
    const m = s.match(re)
    if (m) { fn(m); s = s.replace(re, ' ') }
  }
  if (!literal) {
    const tipos: [RegExp, TipoSlug][] = [
      [/ (livros? de oracao( comum)?|loc|bcp|book of common prayer|common prayer) /, 'livro-de-oracao'],
      [/ (jornal|jornais|revistas?|periodicos?) /, 'jornal'],
      [/ (livros?) /, 'livro'],
      [/ (artigos?) /, 'artigo'],
      [/ (documentos?) /, 'documento']
    ]
    for (const [re, tipo] of tipos) if (!e.tipo) tirar(re, () => { e.tipo = tipo; e.rotulos.push(tipoNome(tipo)) })
    tirar(/ seculo (xviii|xvii|xvi|xix|xxi|xx|16|17|18|19|20|21) /, (m) => {
      e.seculo = ROMANOS[m[1]!] || m[1]!
      e.rotulos.push(SECULOS.find((x) => x.slug === e.seculo)!.nome)
    })
    tirar(/ (1[5-9]\d\d|20[0-3]\d) /, (m) => { e.ano = Number(m[1]); e.rotulos.push(m[1]!) })
    tirar(/ (portugues|ingles|espanhol|latim) /, (m) => { e.idioma = IDIOMAS_BUSCA[m[1]!]!; e.rotulos.push(`Em ${e.idioma.toLowerCase()}`) })
  }
  e.palavras = s.split(' ').filter((x) => x && !VAZIAS.has(x))
  return e
}

const procurar = (lista: Obra[], frase: string, literal: boolean): ResultadoDaBusca => {
  const e = entender(frase, literal)
  const f = fichasDe(lista)
  const achadas: { n: number, i: number, o: Obra, aprox: boolean }[] = []

  lista.forEach((o, i) => {
    if (e.tipo && o.tipo !== e.tipo) return
    if (e.ano && o.ano !== e.ano) return
    if (e.idioma && o.idioma !== e.idioma) return
    if (e.seculo && seculoDe(o.ano) !== Number(e.seculo)) return
    const h = f[i]!
    let n = 0
    let aprox = false
    for (const x of e.palavras) {
      let q = 0
      // Palavra com sinônimo vale só inteira: "missa" não é o começo de "missão"
      if (SINONIMOS[x]) {
        const inteira = new RegExp(`\\b${x}\\b`)
        if (inteira.test(h.titulo)) q = 8
        else if (inteira.test(h.autor)) q = 6
        else if (inteira.test(h.geral)) q = 2
        else if ((h.titulo + h.geral).includes(SINONIMOS[x]!)) q = 1.5
        if (!q) return
        n += q
        continue
      }
      if (h.titulo.startsWith(x)) q = 9
      else if (` ${h.titulo}`.includes(` ${x}`)) q = 7
      else if (h.titulo.includes(x)) q = 4
      if (` ${h.autor}`.includes(` ${x}`)) q = Math.max(q, 8)
      else if (h.autor.includes(x)) q = Math.max(q, 3)
      if (!q && h.ano === x) q = 5
      if (!q && h.geral.includes(x)) q = 2
      if (!q && x.length > 4) {
        const limite = x.length > 7 ? 2 : 1
        if (h.palavras.some((p) => distancia(x, p, limite) <= limite || (p.length > x.length && distancia(x, p.slice(0, x.length), 1) <= 1))) { q = 1; aprox = true }
      }
      if (!q) return
      n += q
    }
    achadas.push({ n, i, o, aprox })
  })

  const exatas = achadas.filter((x) => !x.aprox)
  const usar = exatas.length ? exatas : achadas
  usar.sort((a, b) => b.n - a.n || a.i - b.i)
  return { obras: usar.map((x) => x.o), entendi: e.rotulos, aproximado: !exatas.length && usar.length > 0, palavras: e.palavras }
}

export const buscar = (lista: Obra[], frase: string, literal = false): ResultadoDaBusca => {
  if (!frase.trim()) return { obras: lista, entendi: [], aproximado: false, palavras: [] }
  const r = procurar(lista, frase, literal)
  if (r.obras.length || literal || !r.entendi.length) return r
  // "Livro sobre jornal": se o que foi entendido não dá em nada, vale a frase ao pé da letra
  const aoPe = procurar(lista, frase, true)
  return aoPe.obras.length ? aoPe : r
}

// ---------------------------------------------------------------- Filtros do acervo

export interface Filtros {
  q: string
  literal: boolean
  tipos: TipoSlug[]
  tema: number
  seculo: string
  idioma: string
  texto: boolean
  categoria: string
  ordem: string
  pagina: number
}

export const POR_PAGINA = 24

const TIPOS_ANTIGOS: Record<string, TipoSlug> = { loc: 'livro-de-oracao', revista: 'jornal', foto: 'documento' }

const um = (v: unknown) => String((Array.isArray(v) ? v[0] : v) ?? '').trim()

/** Lê os filtros do endereço. Aceita também os endereços antigos (tipo=LOC, idioma=English, seculo=19). */
export const filtrosDoEndereco = (query: Record<string, unknown>): Filtros => {
  const slugs = new Set(['livro-de-oracao', 'livro', 'artigo', 'jornal', 'documento'])
  const tipos = um(query.tipo).toLowerCase().split(',').map((t) => t.trim()).map((t) => TIPOS_ANTIGOS[t] || t).filter((t) => slugs.has(t)) as TipoSlug[]
  const idioma = um(query.idioma)
  const seculo = um(query.seculo)
  return {
    q: um(query.q),
    literal: um(query.literal) === '1',
    tipos: [...new Set(tipos)],
    tema: TEMAS.findIndex((t) => t.slug === um(query.tema)),
    seculo: SECULOS.some((s) => s.slug === seculo) ? seculo : '',
    idioma: idioma ? idiomaNormal(idioma) : '',
    texto: um(query.texto) === '1',
    categoria: um(query.categoria),
    ordem: ['newest', 'oldest', 'alpha', 'popular'].includes(um(query.sort)) ? um(query.sort) : '',
    pagina: Math.max(1, Math.floor(Number(um(query.pagina))) || 1)
  }
}

export const enderecoDosFiltros = (f: Filtros): Record<string, string> => {
  const q: Record<string, string> = {}
  if (f.q) q.q = f.q
  if (f.literal && f.q) q.literal = '1'
  if (f.tipos.length) q.tipo = f.tipos.join(',')
  if (f.tema >= 0) q.tema = TEMAS[f.tema]!.slug
  if (f.seculo) q.seculo = f.seculo
  if (f.idioma) q.idioma = f.idioma
  if (f.texto) q.texto = '1'
  if (f.categoria) q.categoria = f.categoria
  if (f.ordem) q.sort = f.ordem
  if (f.pagina > 1) q.pagina = String(f.pagina)
  return q
}

export interface PaginaDoAcervo {
  obras: Obra[]
  total: number
  paginas: number
  pagina: number
  porTipo: Record<string, number>
  porTema: number[]
  entendi: string[]
  aproximado: boolean
}

export const consultar = (lista: Obra[], f: Filtros): PaginaDoAcervo => {
  const b = buscar(lista, f.q, f.literal)
  const categorias = categoriasAtuais(f.categoria)
  const passa = (o: Obra, menos = '') =>
    (menos === 'tipo' || !f.tipos.length || f.tipos.includes(o.tipo)) &&
    (menos === 'tema' || f.tema < 0 || o.tema === f.tema) &&
    (!f.seculo || (f.seculo === 'sem-data' ? !o.ano : seculoDe(o.ano) === Number(f.seculo))) &&
    (!f.idioma || o.idioma === f.idioma) &&
    (!f.texto || o.texto) &&
    (!f.categoria || categorias.includes(o.categoria || ''))

  const r = b.obras.filter((o) => passa(o))
  if (f.ordem === 'alpha') r.sort((x, y) => x.titulo.localeCompare(y.titulo, 'pt-BR'))
  else if (f.ordem === 'newest') r.sort((x, y) => (y.ano || 0) - (x.ano || 0))
  else if (f.ordem === 'oldest') r.sort((x, y) => (x.ano || 9999) - (y.ano || 9999))
  else if (f.ordem === 'popular') r.sort((x, y) => y.vistas - x.vistas)

  const porTipo: Record<string, number> = { '': 0 }
  const porTema = TEMAS.map(() => 0)
  for (const o of b.obras) {
    if (passa(o, 'tipo')) { porTipo['']!++; porTipo[o.tipo] = (porTipo[o.tipo] || 0) + 1 }
    if (passa(o, 'tema')) porTema[o.tema]!++
  }

  const paginas = Math.max(1, Math.ceil(r.length / POR_PAGINA))
  const pagina = Math.min(f.pagina, paginas)
  return { obras: r.slice((pagina - 1) * POR_PAGINA, pagina * POR_PAGINA), total: r.length, paginas, pagina, porTipo, porTema, entendi: b.entendi, aproximado: b.aproximado }
}
