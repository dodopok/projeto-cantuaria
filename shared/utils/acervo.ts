import { semAcento } from './texto'
import { TEMA_LITURGIA, TEMA_PERIODICOS, temaDaCategoria } from './temas'

/** Tipos como o leitor os entende. "Jornal" junta revistas, jornais e boletins. */
export const TIPOS = [
  { slug: 'livro-de-oracao', nome: 'Livro de Oração', varios: 'Livros de Oração' },
  { slug: 'livro', nome: 'Livro', varios: 'Livros' },
  { slug: 'artigo', nome: 'Artigo', varios: 'Artigos' },
  { slug: 'jornal', nome: 'Jornal', varios: 'Jornais' },
  { slug: 'documento', nome: 'Documento', varios: 'Documentos' }
] as const

export type TipoSlug = typeof TIPOS[number]['slug']

export const tipoNome = (slug: string) => TIPOS.find((t) => t.slug === slug)?.nome || 'Documento'

export const IDIOMAS = ['Português', 'Inglês', 'Espanhol', 'Latim'] as const

export const SECULOS = [
  { slug: '16', nome: 'Século XVI' },
  { slug: '17', nome: 'Século XVII' },
  { slug: '18', nome: 'Século XVIII' },
  { slug: '19', nome: 'Século XIX' },
  { slug: '20', nome: 'Século XX' },
  { slug: '21', nome: 'Século XXI' },
  { slug: 'sem-data', nome: 'Sem data' }
] as const

/** Século de um ano: 1901 a 2000 é o XX. */
export const seculoDe = (ano?: number | null) => (ano ? Math.floor((ano - 1) / 100) + 1 : 0)

export interface AutorRef { nome: string, slug: string }

/** Obra na forma leve usada em listas, busca e capas. */
export interface Obra {
  slug: string
  titulo: string
  autores: AutorRef[]
  ano: number | null
  tipo: TipoSlug
  tema: number
  idioma: string
  /** Tem o texto para ler na tela. */
  texto: boolean
  pdf: string | null
  /** Capa digitalizada para as listas; sem ela, entra a capa desenhada. */
  imagem: string | null
  /** Categoria original no banco (links antigos usam o slug dela). */
  categoria: string | null
  assuntos: string
  vistas: number
}

export interface AutorDoAcervo {
  nome: string
  slug: string
  /** Outros endereços do mesmo autor (grafias diferentes no banco). */
  variantes: string[]
  obras: number
}

const IDIOMA: Record<string, string> = {
  english: 'Inglês', ingles: 'Inglês', en: 'Inglês',
  espanol: 'Espanhol', espanhol: 'Espanhol', spanish: 'Espanhol', es: 'Espanhol',
  portugues: 'Português', portuguese: 'Português', pt: 'Português', 'pt-br': 'Português',
  latim: 'Latim', latin: 'Latim', la: 'Latim'
}

/** O banco guarda o mesmo idioma com nomes diferentes ("English" e "Inglês"). */
export const idiomaNormal = (idioma?: string | null) => {
  const s = (idioma || '').trim()
  return IDIOMA[semAcento(s)] || s || 'Português'
}

/** Todas as grafias de um idioma que podem estar no banco. */
export const grafiasDoIdioma = (idioma: string) => {
  const alvo = idiomaNormal(idioma)
  const conhecidas: Record<string, string[]> = {
    Português: ['Português', 'Portugues', 'Portuguese', 'pt', 'pt-BR'],
    Inglês: ['Inglês', 'Ingles', 'English', 'en'],
    Espanhol: ['Espanhol', 'Español', 'Spanish', 'es'],
    Latim: ['Latim', 'Latin', 'Latín', 'la']
  }
  return conhecidas[alvo] || [idioma]
}

export const codigoDoIdioma = (idioma?: string | null) =>
  ({ Português: 'pt-BR', Inglês: 'en', Espanhol: 'es', Latim: 'la' } as Record<string, string>)[idiomaNormal(idioma)] || 'pt-BR'

// ---------------------------------------------------------------- Títulos

const MESES = 'janeiro fevereiro março abril maio junho julho agosto setembro outubro novembro dezembro'.split(' ')
export const MESES_DO_ANO = MESES

const PROPRIOS = ['Brasil', 'Igreja', 'Robinson', 'Cavalcanti', 'Salomão', 'Ferraz', 'Santo André', 'Rio de Janeiro', 'Mariana', 'Estados Unidos', 'América', 'Fórum Social Mundial', 'Lambeth', 'Maria', 'Lilian', 'Pereira', 'Primaz', 'Deus']
const LETRA = 'a-zà-öø-ÿ'

/** Título para ler: tira espaços repetidos, CAIXA ALTA e as datas em código dos jornais. */
export const tituloLimpo = (original: string): string => {
  let t = original.replace(/\s+/g, ' ').trim()

  const jornal = t.match(/^(O )?(Estandarte \S+) - (\d\d)(?:-(\d\d))?\/(\d{4})$/)
  if (jornal) {
    const mes = MESES[Number(jornal[3]) - 1]
    const ate = jornal[4] ? MESES[Number(jornal[4]) - 1] : null
    if (mes) return `${jornal[1] || ''}${jornal[2]}, ${mes}${ate ? ` e ${ate}` : ''} de ${jornal[5]}`
  }

  const loc = t.match(/^(Livro de Oração Comum|The Book of Common Prayer)( Brasileiro)?\s*-\s*(.+)$/)
  if (loc) {
    const resto = loc[3]!.replace(/\s*-?\s*(\d{4}|\d{4} \(\d{4}\))$/, '').replace(/^[\s-]+|[\s-]+$/g, '')
    return `${loc[1]}${loc[2] || ''}${resto ? `, ${resto}` : ''}`.replace('Canada', 'Canadá')
  }

  const letras = [...t].filter((c) => c.toLowerCase() !== c.toUpperCase())
  const altas = letras.filter((c) => c === c.toUpperCase()).length
  if (letras.length > 8 && altas > 0.6 * letras.length) {
    t = t.toLowerCase()
    t = t.charAt(0).toUpperCase() + t.slice(1)
    for (const p of PROPRIOS) t = t.replace(new RegExp(`(^|[^${LETRA}])${p.toLowerCase()}(?![${LETRA}])`, 'g'), `$1${p}`)
    t = t.replace(/(^|\s)(ii|iii|iv|vi|vii|viii|ix|xix|xx|xxi|ieab|j\. i\.)(?=[\s,.:)]|$)/gi, (m) => m.toUpperCase())
    t = t.replace(new RegExp(`([–:.] ?)([${LETRA}])`, 'g'), (_m, a, b) => a + b.toUpperCase())
    t = t.replace(/(^|\s)d(om|\.) (?=Robinson|Salomão)/g, '$1D$2 ')
  }
  return t
}

// ---------------------------------------------------------------- Autores

const TRATAMENTO = /^(?:(?:reverend[íi]ssimo|revmo|revm°|revma|revdos?|revda|revd|reverendo|rev|bispo|dom|d|dr|prof\.?ª?|pe|frei|c[ôo]nego|c[ôo]n|ven|arc|arq|rvdo|bishop|ml|m\.l|de[ãa]o)(?:\.[ªº°]?|[ªº°]\.?)?\s+)+/i

/** Mesma pessoa, grafias diferentes no banco. Chave sem tratamento e sem acento. */
const MESMA_PESSOA: Record<string, string> = {
  'a. v. cabral': 'Américo Vespúcio Cabral',
  'a. c. v. cabral': 'Américo Vespúcio Cabral',
  'americo v cabral': 'Américo Vespúcio Cabral',
  'w. c. brown': 'William Cabell Brown',
  'wm. cabell brown': 'William Cabell Brown',
  'j. w. morris': 'James Watson Morris',
  'l. l. kinsolving': 'Lucien Lee Kinsolving',
  'carlos eduardo calvani': 'Carlos Eduardo Brandão Calvani',
  'carlos eduardo b. calvani': 'Carlos Eduardo Brandão Calvani',
  'jaci maraschin': 'Jaci Correia Maraschin',
  'jaci correa maraschin': 'Jaci Correia Maraschin',
  'mauricio andrade': 'Maurício José Araújo de Andrade',
  'mauricio jose de araujo andrade': 'Maurício José Araújo de Andrade',
  'orlando santos de oliveira – primaz': 'Orlando Santos de Oliveira',
  'agostinho g. soria - presidente': 'Agostinho Sória',
  'filadelfo de oliveira neto': 'Filadelfo Oliveira Neto',
  'francisco de a. da silva': 'Francisco de Assis da Silva',
  'eduardo coelho grillo': 'Eduardo Grillo',
  'humberto maiztegui goncalves': 'Humberto Maiztegui',
  'henrique todt jr.': 'Henrique Todt Junior',
  'fabio vasconcelos': 'Fábio de Souza Vasconcelos',
  'gecionny rodrigo': 'Gecionny Rodrigo Pinto de Souza',
  'lilian pereira da c. linhares': 'Lílian Pereira da Costa Linhares',
  'luiz marcos silva ose': 'Luiz Marcos Silva',
  'james griffis': 'James Griffiss',
  'salomao ferras': 'Salomão Ferraz',
  'pro verilate': 'Pro Veritate',
  'centro de estudos anglicanos (cea)': 'Centro de Estudos Anglicanos'
}

const nomeProprio = (n: string) =>
  n === n.toUpperCase() && n.replace(/[^\p{L}]/gu, '').length > 8 && n.includes(' ')
    ? n.toLowerCase().replace(/(^|\s)(\p{L})/gu, (_m, a, b) => a + b.toUpperCase()).replace(/ (De|Da|Do|Dos|Das|E) /g, (m) => m.toLowerCase())
    : n

/** Nome sem "Rev.", "Dom" etc., igual para todas as grafias da mesma pessoa. */
export const autorBase = (nome: string): string => {
  const limpo = nome.replace(/\s+/g, ' ').trim()
  let base = limpo.replace(TRATAMENTO, '').trim()
  // "Bispo Primaz da Igreja…" e "Bispo titular de…" são cargos, não tratamento
  if (!base || /^(primaz|titular)\b/i.test(base)) base = limpo
  return MESMA_PESSOA[semAcento(base)] || nomeProprio(base)
}

/** Nome como aparece na obra: mantém o tratamento, corrige a grafia. */
export const autorNaObra = (nome: string): string => {
  const limpo = nome.replace(/\s+/g, ' ').trim()
  const base = autorBase(limpo)
  const tratamento = limpo.match(TRATAMENTO)?.[0] || ''
  return base === limpo ? limpo : `${tratamento}${base}`.replace(/\bDeão (?=\S)/, '').trim()
}

export const autorConhecido = (nome?: string | null) => !!nome && !/^(autor )?desconhecido$/i.test(nome.trim())

/** Siglas e iniciais soltas têm página, mas não entram na lista de autores. */
export const autorListavel = (nome: string) =>
  nome.length > 3 && !/^(\p{Lu}\.?\s*){1,4}(\(.*\))?$/u.test(nome) && !/^(oasb|hera|bueno|thompson|bispo titular)/i.test(nome) && !/^M\.A/.test(nome)

/** "Fulano", "Fulano e Sicrano" ou "Fulano e outros". */
export const autoresTexto = (o: Pick<Obra, 'autores'>) => {
  const [a, b] = o.autores
  if (!a) return ''
  if (o.autores.length > 2) return `${a.nome} e outros`
  const dois = b ? `${a.nome} e ${b.nome}` : a.nome
  return dois.length > 58 && b ? `${a.nome} e outros` : dois
}

export const linhaDaObra = (o: Pick<Obra, 'autores' | 'ano'>) => [autoresTexto(o), o.ano || 'sem data'].filter(Boolean).join(', ')

// ---------------------------------------------------------------- Do banco para o leitor

export const tipoDaObra = (tipoNoBanco: string | null | undefined, tema: number): TipoSlug => {
  if (tipoNoBanco === 'LOC') return 'livro-de-oracao'
  if (tema === TEMA_PERIODICOS || tipoNoBanco === 'Revista') return 'jornal'
  if (tipoNoBanco === 'Livro') return 'livro'
  if (tipoNoBanco === 'Artigo') return 'artigo'
  return 'documento'
}

export const temaDaObra = (d: { title?: string | null, type?: string | null, categories?: { name?: string | null } | null, publication_id?: string | null }): number => {
  if (d.type === 'LOC') return TEMA_LITURGIA
  if (d.type === 'Revista' || d.publication_id || /estandarte crist|estandarte christ|^báculo|^partilha/i.test(d.title || '')) return TEMA_PERIODICOS
  return temaDaCategoria(d.categories?.name)
}

/**
 * Tipos que mostram a capa digitalizada nas listas. As imagens são a primeira página do PDF:
 * em livro costuma ser a capa; em jornal, artigo e documento é texto miúdo.
 */
const COM_CAPA_REAL: TipoSlug[] = ['livro', 'livro-de-oracao']

/** Linha do banco (com authors, categories e tags) na forma leve. */
export const paraObra = (d: any): Obra => {
  const tema = temaDaObra(d)
  const tipo = tipoDaObra(d.type, tema)
  return {
    slug: d.slug,
    titulo: tituloLimpo(d.title || 'Sem título'),
    autores: (d.authors || []).filter((a: any) => autorConhecido(a?.name)).map((a: any) => ({ nome: autorNaObra(a.name), slug: a.slug })),
    ano: d.publication_year || null,
    tipo,
    tema,
    idioma: idiomaNormal(d.language),
    texto: !!d.has_markdown,
    pdf: d.file_url || null,
    imagem: COM_CAPA_REAL.includes(tipo) && String(d.thumbnail_url || '').startsWith('http') ? d.thumbnail_url : null,
    categoria: d.categories?.slug || null,
    assuntos: (d.tags || []).map((t: any) => t.name).filter(Boolean).join(', '),
    vistas: d.views_count || 0
  }
}

/** Junta as grafias de cada autor. O endereço principal é o da grafia com mais obras. */
export const autoresDoAcervo = (lista: Obra[]): AutorDoAcervo[] => {
  const porNome = new Map<string, { nome: string, slugs: Map<string, number>, obras: Set<string> }>()
  for (const o of lista) {
    for (const a of o.autores) {
      const nome = autorBase(a.nome)
      const chave = semAcento(nome)
      const g = porNome.get(chave) || { nome, slugs: new Map(), obras: new Set() }
      g.slugs.set(a.slug, (g.slugs.get(a.slug) || 0) + 1)
      g.obras.add(o.slug)
      porNome.set(chave, g)
    }
  }
  return [...porNome.values()].map((g) => {
    const slugs = [...g.slugs.entries()].sort((a, b) => b[1] - a[1] || a[0].length - b[0].length || a[0].localeCompare(b[0])).map((s) => s[0])
    return { nome: g.nome, slug: slugs[0]!, variantes: slugs.slice(1), obras: g.obras.size }
  }).sort((a, b) => semAcento(a.nome).localeCompare(semAcento(b.nome)))
}

/** Obras parecidas: mesmo tema, com peso para autor, tipo e época. */
export const relacionadas = (lista: Obra[], o: Obra, max = 6): Obra[] => {
  const nomes = new Set(o.autores.map((a) => autorBase(a.nome)))
  return lista
    .filter((x) => x.slug !== o.slug && (x.tema === o.tema || x.autores.some((a) => nomes.has(autorBase(a.nome)))))
    .map((x, i) => ({
      x,
      n: (x.autores.some((a) => nomes.has(autorBase(a.nome))) ? 50 : 0) + (x.tipo === o.tipo ? 5 : 0) - Math.abs((x.ano || 0) - (o.ano || 0)) / 40 - i / 999
    }))
    .sort((a, b) => b.n - a.n)
    .slice(0, max)
    .map((r) => r.x)
}
