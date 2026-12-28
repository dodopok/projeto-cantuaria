export default defineEventHandler(async () => {
  const { data, error } = await useAdminSupabase().from('categories').select('*').order('name')
  if (error) throw bancoForaDoAr(error)
  return data || []
})
