import { defineEventHandler, getQuery } from 'h3'

export default defineEventHandler(async (event) => {
  const query = getQuery(event)
  const page = parseInt(query.page as string || '0')
  const pageSize = parseInt(query.pageSize as string || '9')
  const search = query.q as string || ''
  const type = query.tipo as string || ''
  const category = query.categoria as string || ''
  const seculo = query.seculo as string || ''
  const idioma = query.idioma as string || ''
  const sort = query.sort as string || 'recent'

  const adminSupabase = useAdminSupabase()

  // Seleção otimizada para listagem pública
  // O join só é obrigatório quando há filtro de categoria; sem isso, obras sem categoria sumiam da lista
  const optimizedSelect = `id, title, slug, type, thumbnail_url, publication_year, language, created_at, has_markdown, views_count, authors(name), categories${category ? '!inner' : ''}(name, slug), tags(name)`

  let dbQuery = adminSupabase
    .from('documents')
    .select(optimizedSelect, { count: 'exact' })
    .eq('status', 'published')

  // Pesquisa de Texto (Full Text Search)
  if (search) {
    dbQuery = dbQuery.textSearch('search_vector', search, { 
      config: 'portuguese',
      type: 'websearch'
    })
  }

  // Ordenação
  switch (sort) {
    case 'oldest':
      dbQuery = dbQuery.order('publication_year', { ascending: true, nullsFirst: false })
      break
    case 'newest':
      dbQuery = dbQuery.order('publication_year', { ascending: false, nullsFirst: false })
      break
    case 'alpha':
      dbQuery = dbQuery.order('title', { ascending: true })
      break
    case 'popular':
      dbQuery = dbQuery.order('views_count', { ascending: false, nullsFirst: false })
      break
    case 'recent':
    default:
      dbQuery = dbQuery.order('created_at', { ascending: false })
      break
  }

  // Filtro de Categoria (via Slugs na tabela relacionada)
  if (category) {
    const categorySlugs = category.split(',').map(s => s.trim())
    dbQuery = dbQuery.in('categories.slug', categorySlugs)
  }

  // Filtro de Múltiplos Tipos
  if (type) {
    const types = type.split(',').map(t => {
      const clean = t.trim().toLowerCase()
      if (clean === 'loc') return 'LOC'
      if (clean === 'livro') return 'Livro'
      if (clean === 'artigo') return 'Artigo'
      if (clean === 'revista') return 'Revista'
      if (clean === 'foto') return 'Foto'
      if (clean === 'documento') return 'Documento'
      return t
    })
    dbQuery = dbQuery.in('type', types)
  }

  // Filtro de Idioma
  if (idioma) {
    // O banco tem o mesmo idioma com nomes diferentes ("Inglês" e "English")
    dbQuery = dbQuery.in('language', grafiasDoIdioma(idioma))
  }

  // Filtro de Século
  if (seculo) {
    // Século XX = 1901 a 2000
    const startYear = parseInt(seculo) * 100 - 99
    const endYear = parseInt(seculo) * 100
    dbQuery = dbQuery.gte('publication_year', startYear).lte('publication_year', endYear)
  }

  // Paginação aplicada ao final
  dbQuery = dbQuery.range(page * pageSize, (page + 1) * pageSize - 1)

  const { data, count, error } = await dbQuery

  if (error) {
    console.error('[API GET Error]:', error)
    throw bancoForaDoAr(error)
  }

  return {
    documents: data || [],
    total: count,
    page,
    pageSize,
    hasMore: count ? (page + 1) * pageSize < count : false
  }
})
