import { semAcento } from './texto'

/**
 * Os 11 temas do acervo. O banco tem dezenas de categorias parecidas (criadas pela IA na
 * catalogação); aqui cada uma cai em um tema só, sem alterar o banco.
 */
export interface Tema {
  slug: string
  nome: string
  /** Uma linha, para listas. */
  resumo: string
  /** Resposta direta ao abrir a página do tema. */
  abertura: string
  fundo: string
  tinta: string
  categorias: string[]
  /** Pictograma em viewBox 100x100: caminho e cor (null = só traço; "@" = traço grosso colorido). */
  icone: [string, string | null][]
}

export const TEMA_LITURGIA = 0
export const TEMA_TEOLOGIA = 5
export const TEMA_PERIODICOS = 9

export const TEMAS: Tema[] = [
  {
    slug: 'liturgia-e-oracao',
    nome: 'Liturgia e oração',
    resumo: 'Livros de Oração, hinários e estudos sobre o culto.',
    abertura: 'A liturgia anglicana é o culto organizado pelo Livro de Oração Comum. O primeiro foi compilado por Thomas Cranmer em 1549 e pôs num só livro, na língua do povo, as orações diárias, os sacramentos e os salmos.',
    fundo: '#7A1E2E',
    tinta: '#FFFFFF',
    categorias: [
      'Bibliografia Litúrgica',
      'Hinário litúrgico',
      'Hinário Litúrgico Anglicano',
      'Hinos e Cânticos Religiosos',
      'Liturgia',
      'Liturgia Anglicana',
      'Liturgia e Espiritualidade',
      'Liturgy and Worship',
      'Referência Teológica e Litúrgica',
      'Teologia Litúrgica',
      'Arquitetura Religiosa'
    ],
    icone: [
      ['M40 24a10 10 0 1 0 20 0a10 10 0 1 0 -20 0Z', '#FFFFFF'],
      ['M30 37H70C70 55 62 63 50 63C38 63 30 55 30 37Z', '#D9A94E'],
      ['M46 62H54V73H46Z', '#D9A94E'],
      ['M33 82C35 74 42 72 50 72C58 72 65 74 67 82Z', '#D9A94E'],
      ['M50 19V29M45 24H55', null]
    ]
  },
  {
    slug: 'espiritualidade-e-devocao',
    nome: 'Espiritualidade e devoção',
    resumo: 'Textos para a oração pessoal e a vida interior.',
    abertura: 'A espiritualidade anglicana nasce da oração comum: a oração da manhã e da tarde, os salmos e a leitura diária da Bíblia. Aqui estão devocionários, reflexões e textos para a oração pessoal.',
    fundo: '#4A2A4E',
    tinta: '#FFFFFF',
    categorias: [
      'Devocionário Anglicano',
      'Espiritualidade',
      'Espiritualidade Anglicana',
      'Religião Espiritual',
      'Teologia e Reflexão Espiritual',
      'Literatura Religiosa',
      'Mariologia'
    ],
    icone: [
      ['M50 13C61 26 61 41 50 41C39 41 39 26 50 13Z', '#D9A94E'],
      ['M50 26C55 32 54 39 50 39C46 39 45 32 50 26Z', '#A33446'],
      ['M41 45H59V74H41Z', '#FFFFFF'],
      ['M29 74H71L64 84H36Z', '#D9A94E'],
      ['M50 45V40', null]
    ]
  },
  {
    slug: 'historia-da-igreja',
    nome: 'História da Igreja',
    resumo: 'Da Reforma inglesa às províncias de hoje.',
    abertura: 'A Igreja da Inglaterra se separou de Roma no século XVI e deu origem a uma comunhão presente em todos os continentes. Estas obras contam essa história, da Reforma inglesa às províncias de hoje.',
    fundo: '#24574A',
    tinta: '#FFFFFF',
    categorias: [
      'História Anglicana',
      'História da Igreja',
      'História da Igreja Anglicana',
      'História do Anglicanismo',
      'História e Teologia Anglicana',
      'História Eclesiástica',
      'História Religiosa'
    ],
    icone: [
      ['M22 81V61L41 50V81Z', '#BCD2E4'],
      ['M78 81V61L59 50V81Z', '#BCD2E4'],
      ['M41 81V42L50 28L59 42V81Z', '#FFFFFF'],
      ['M45 81V69C45 62 55 62 55 69V81Z', '#A33446'],
      ['M45.5 51a4.5 4.5 0 1 0 9.0 0a4.5 4.5 0 1 0 -9.0 0Z', '#D9A94E'],
      ['M48 11H52V16H57V20H52V29H48V20H43V16H48Z', '#D9A94E']
    ]
  },
  {
    slug: 'anglicanismo-no-brasil',
    nome: 'Anglicanismo no Brasil',
    resumo: 'A chegada, as igrejas e os debates brasileiros.',
    abertura: 'A missão que deu origem à Igreja Episcopal Anglicana do Brasil começou no Rio Grande do Sul no fim do século XIX. Este tema reúne a memória da igreja brasileira, suas dioceses e seus debates.',
    fundo: '#C99B45',
    tinta: '#171A2E',
    categorias: [
      'Anglicanismo no Brasil',
      'História da Igreja Episcopal Anglicana do Brasil',
      'Publicação oficial da Igreja Episcopal Anglicana do Brasil',
      'Religião Nacional',
      'Religião Protestante Episcopal'
    ],
    icone: [
      ['M54.5 20.2L57.0 26.2L66.2 31.2L73.2 31.7L80.8 35.4L81.6 40.0L77.7 45.3L74.8 48.9L74.5 55.8L71.9 62.3L65.9 64.4L59.4 69.0L59.1 73.2L56.5 76.4L51.5 81.6L44.7 75.9L50.8 71.1L49.5 68.3L50.0 65.9L44.3 62.8L44.2 56.2L40.4 53.2L40.1 49.2L32.2 46.1L32.0 42.7L25.4 44.8L19.4 42.2L18.2 38.8L24.6 34.0L25.4 27.8L28.6 23.9L34.3 24.6L33.5 20.4L40.4 18.6L41.1 24.6L47.2 23.4L52.4 23.3Z', '#2F6B52']
    ]
  },
  {
    slug: 'identidade-e-doutrina-anglicana',
    nome: 'Identidade e doutrina anglicana',
    resumo: 'O que os anglicanos creem e como se organizam.',
    abertura: 'O anglicanismo se define pela Escritura, pelos credos, pelos sacramentos do Batismo e da Eucaristia e pelo episcopado histórico. Aqui estão estudos sobre o que os anglicanos creem e como se organizam.',
    fundo: '#1E2C5C',
    tinta: '#FFFFFF',
    categorias: [
      'Anglicanismo',
      'Religião Anglicana',
      'Teologia Anglicana',
      'Teologia Episcopal',
      'Catecismo Anglicano',
      'Eclesiologia'
    ],
    icone: [
      ['M50 18H26V50H50Z', '#FFFFFF'],
      ['M50 18H74V50H50Z', '#BCD2E4'],
      ['M26 50C26 66 37 78 50 85V50Z', '#BCD2E4'],
      ['M74 50C74 66 63 78 50 85V50Z', '#FFFFFF'],
      ['M45 18H55V44H74V54H55V82L50 85L45 82V54H26V44H45Z', '#A33446']
    ]
  },
  {
    slug: 'teologia',
    nome: 'Teologia',
    resumo: 'Estudos bíblicos, sistemáticos e de religião.',
    abertura: 'Estudos bíblicos, teologia sistemática e ciências da religião, escritos por anglicanos ou úteis para quem estuda a tradição anglicana em português.',
    fundo: '#27505F',
    tinta: '#FFFFFF',
    categorias: [
      'Artigo teológico',
      'Teologia',
      'Teologia Cristã',
      'Teologia Cristã Independente',
      'Teologia Evangélica',
      'Teologia Sistemática',
      'Teologia da Sexualidade',
      'Teologia e Estudos Religiosos',
      'Religião',
      'Religião e Teologia',
      'Ciências das Religiões'
    ],
    icone: [
      ['M50 34C41 26 29 24 17 26V71C29 69 41 71 50 78Z', '#FFFFFF'],
      ['M50 34C59 26 71 24 83 26V71C71 69 59 71 50 78Z', '#BCD2E4'],
      ['M62 27.500V52L67 47L72 52V25.500Z', '#A33446'],
      ['M25 38C31 37 37 38.500 42 41M25 48C31 47 37 48.500 42 51M25 58C31 57 37 58.500 42 61', null]
    ]
  },
  {
    slug: 'vida-pastoral-e-ensino',
    nome: 'Vida pastoral e ensino',
    resumo: 'Sermões, catequese e formação de ministros.',
    abertura: 'Textos para quem ensina, prega e cuida de comunidades: sermões, catequese, evangelização e formação de ministros leigos e ordenados.',
    fundo: '#855548',
    tinta: '#FFFFFF',
    categorias: [
      'Educação',
      'Educação Cristã',
      'Educação Cristã Anglicana',
      'Evangelização',
      'Teologia e Ministério Leigo',
      'Teologia Pastoral',
      'Sermão Religioso',
      'Documento de Estudo Diocesano'
    ],
    icone: [
      ['@M42 86V42C42 20 71 20 71 41C71 55 53 54 55 42', '#D9A94E']
    ]
  },
  {
    slug: 'igreja-e-sociedade',
    nome: 'Igreja e sociedade',
    resumo: 'Política, cultura, direitos e diálogo ecumênico.',
    abertura: 'Como a igreja fala de política, cultura, direitos humanos e diálogo com outras igrejas. Artigos, ensaios e estudos de vários autores.',
    fundo: '#954828',
    tinta: '#FFFFFF',
    categorias: [
      'Antropologia',
      'Cultura',
      'Direitos Humanos',
      'Ensaio Político',
      'Movimentos Sociais',
      'Religião e Política',
      'Sociologia da Religião',
      'Teologia e Nacionalismo',
      'Teologia Política',
      'Ecumenismo'
    ],
    icone: [
      ['M20.5 42a8.5 8.5 0 1 0 17.0 0a8.5 8.5 0 1 0 -17.0 0Z', '#EBCDBF'],
      ['M14 74C14 60 20 54 29 54C38 54 44 60 44 74Z', '#BCD2E4'],
      ['M62.5 42a8.5 8.5 0 1 0 17.0 0a8.5 8.5 0 1 0 -17.0 0Z', '#EBCDBF'],
      ['M56 74C56 60 62 54 71 54C80 54 86 60 86 74Z', '#D9A94E'],
      ['M39.5 33a10.5 10.5 0 1 0 21.0 0a10.5 10.5 0 1 0 -21.0 0Z', '#EBCDBF'],
      ['M31 80C31 58 38 48 50 48C62 48 69 58 69 80Z', '#FFFFFF']
    ]
  },
  {
    slug: 'documentos-oficiais',
    nome: 'Documentos oficiais',
    resumo: 'Cartas, comunicados, cânones e relatórios.',
    abertura: 'Cartas pastorais, comunicados, cânones, relatórios e resoluções de igrejas anglicanas, no Brasil e no mundo.',
    fundo: '#30344F',
    tinta: '#FFFFFF',
    categorias: [
      'Carta Pastoral',
      'Comunicado Eclesiástico',
      'Comunicado Oficial',
      'Conferência de Lambeth 1998',
      'Correspondência Eclesiástica',
      'Documento Eclesiástico',
      'Documento Eclesiástico Anglicano',
      'Documentos Eclesiásticos',
      'Documentos Eclesiásticos e Canônicos',
      'Documentos Eclesiásticos Vaticanos',
      'Relatório de Gestão',
      'Relatório Eclesiástico',
      'Relatórios',
      'Relatórios Pastorais'
    ],
    icone: [
      ['M29 16H58L71 29V80H29Z', '#FFFFFF'],
      ['M58 16V29H71Z', '#BCD2E4'],
      ['M59 72L55 90L64 85L73 90L69 72Z', '#A33446'],
      ['M53 66a11 11 0 1 0 22 0a11 11 0 1 0 -22 0Z', '#D9A94E'],
      ['M37 38H62M37 47H58M37 56H49', null]
    ]
  },
  {
    slug: 'periodicos',
    nome: 'Periódicos',
    resumo: 'Jornais, revistas e boletins, desde 1893.',
    abertura: 'Jornais, revistas e boletins da imprensa anglicana, a começar por O Estandarte Christão, fundado em 1893 no Rio Grande do Sul.',
    fundo: '#3B5B7B',
    tinta: '#FFFFFF',
    categorias: [
      'Informativo Institucional',
      'Periódico Institucional',
      'Periódico Religioso',
      'Periódico Religioso Anglicano',
      'Publicação oficial religiosa',
      'Publicação Religiosa',
      'Publicação religiosa anglicana'
    ],
    icone: [
      ['M70 38H82V71C82 77 79 80 75 80H70Z', '#BCD2E4'],
      ['M18 23H70V80H26C21 80 18 77 18 71Z', '#FFFFFF'],
      ['M25 30H63V40H25Z', '#D9A94E'],
      ['M25 48H42V66H25Z', '#A33446'],
      ['M49 49H63M49 57H63M49 65H63M25 73H63', null]
    ]
  },
  {
    slug: 'biografias-e-testemunhos',
    nome: 'Biografias e testemunhos',
    resumo: 'Vidas de bispos, clérigos e leigos.',
    abertura: 'Vidas de bispos, clérigos e leigos que fizeram a história anglicana, contadas em biografias, homenagens e testemunhos.',
    fundo: '#566638',
    tinta: '#FFFFFF',
    categorias: [
      'Biografia Religiosa',
      'Testemunho Eclesiástico',
      'Testemunho Episcopal'
    ],
    icone: [
      ['M25 38a25 25 0 1 0 50 0a25 25 0 1 0 -50 0Z', '#D9A94E'],
      ['M22 86C22 68 34 60 50 60C66 60 78 68 78 86Z', '#BCD2E4'],
      ['M42 60L50 72L58 60Z', '#FFFFFF'],
      ['M36 40a14 14 0 1 0 28 0a14 14 0 1 0 -28 0Z', '#EBCDBF']
    ]
  }
]

/** Página de um tema. */
export const temaUrl = (i: number) => `/temas/${TEMAS[i]?.slug || ''}`

const POR_CATEGORIA = new Map(TEMAS.flatMap((t, i) => t.categorias.map((c) => [semAcento(c), i] as const)))

/** Categorias novas, que ainda não estão na lista, são encaixadas pelo nome. */
const PELO_NOME: [RegExp, number][] = [
  [/liturg|hinari|hinos|oracao comum|prayer/, 0],
  [/periodic|jornal|revista|informativo|boletim/, 9],
  [/biograf|testemunho|memorias/, 10],
  [/carta pastoral|comunicado|relatorio|canon|\bata\b|resoluc|documento/, 8],
  [/brasil/, 3],
  [/histori/, 2],
  [/espiritual|devoc|oracao/, 1],
  [/anglican|episcopal|catecismo|eclesiolog/, 4],
  [/pastoral|sermao|educac|ensino|evangeliz|ministerio/, 6],
  [/politic|social|sociedade|direitos|cultura|ecumen/, 7]
]

export const temaDaCategoria = (categoria?: string | null): number => {
  const nome = semAcento(categoria || '').trim()
  if (!nome) return TEMA_TEOLOGIA
  return POR_CATEGORIA.get(nome) ?? PELO_NOME.find(([re]) => re.test(nome))?.[1] ?? TEMA_TEOLOGIA
}
