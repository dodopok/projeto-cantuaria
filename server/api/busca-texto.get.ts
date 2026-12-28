/** Obras que têm as palavras dentro do texto (busca no conteúdo, não só no título). */
export default defineEventHandler(async (event) => {
  const q = String(getQuery(event).q || '').trim().slice(0, 200)
  if (q.length < 3) return { slugs: [] as string[] }
  const { data, error } = await useAdminSupabase()
    .from('documents')
    .select('slug')
    .eq('status', 'published')
    .textSearch('search_vector', q, { config: 'portuguese', type: 'websearch' })
    .limit(300)
  if (error) throw bancoForaDoAr(error)
  return { slugs: (data || []).map((d: any) => d.slug as string) }
})
