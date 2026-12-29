/**
 * Autor com todas as suas obras. Junta as grafias diferentes da mesma pessoa no banco
 * ("Dom Sumio Takatsu" e "D. Sumio Takatsu"); `slug` é o endereço principal dela.
 */
export default defineEventHandler(async (event) => {
  const slug = String(getRouterParam(event, 'slug') || '').toLowerCase()
  const lista = (await acervoOuErro()).map(paraLista)
  const autores = autoresDoAcervo(lista)
  const achar = (s: string) => autores.find((a) => a.slug === s || a.variantes.includes(s))
  const autor = achar(slug) || achar(autorAtual(slug))
  const slugs = autor ? [autor.slug, ...autor.variantes] : [slug]

  const { data, error } = await useAdminSupabase()
    .from('authors')
    .select('name, slug, bio, photo_url, born_year, died_year')
    .in('slug', slugs)
  if (error) throw bancoForaDoAr(error)
  if (!data?.length) throw createError({ statusCode: 404, statusMessage: 'Autor nao encontrado', message: 'Autor não encontrado' })

  const com = (campo: string) => (data as any[]).find((d) => d[campo])?.[campo] ?? null
  return {
    nome: autor?.nome || autorBase((data[0] as any).name),
    slug: autor?.slug || slug,
    bio: com('bio') as string | null,
    foto: com('photo_url') as string | null,
    nascimento: com('born_year') as number | null,
    morte: com('died_year') as number | null,
    obras: lista.filter((o) => o.autores.some((a) => slugs.includes(a.slug)))
  }
})
