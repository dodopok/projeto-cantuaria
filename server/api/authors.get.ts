export default defineEventHandler(async () => {
  const { data, error } = await useAdminSupabase().from('authors').select('*').order('name')
  if (error) throw bancoForaDoAr(error)
  return data || []
})
