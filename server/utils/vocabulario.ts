/** Tags já usadas no acervo, das mais comuns para as menos, para a IA reaproveitar. */
export const tagsMaisUsadas = async (supabase: any, max = 150): Promise<string[]> => {
  const { data } = await supabase.from('tags').select('name, document_tags(count)').limit(1000)
  return ((data || []) as any[])
    .map((t) => ({ name: t.name as string, n: t.document_tags?.[0]?.count ?? 0 }))
    .sort((a, b) => b.n - a.n)
    .slice(0, max)
    .map((t) => t.name)
}

/** Nomes digitados ou sugeridos pela IA: sem "Rev." e "Dom", na grafia do acervo e sem repetição. */
export const autoresDaLista = (lista: string) =>
  [...new Set(lista.split(',').map((n) => n.trim()).filter(Boolean).map(autorBase))]
