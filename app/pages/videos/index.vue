<template>
  <NuxtLayout>
    <div class="faixa secao">
      <h1 class="titulo t1">Vídeos</h1>
      <div v-if="videos.length || searchQuery" class="busca"><label for="qv" class="escondido">Buscar vídeos</label><input id="qv" v-model="searchQuery" class="campo" type="search" placeholder="Buscar vídeos"></div>
      <div v-if="playlists.length" class="listas"><NuxtLink to="/videos" class="chip" :aria-current="activePlaylist ? undefined : 'true'">Todos</NuxtLink><NuxtLink v-for="p in playlists" :key="p.id" :to="`/videos?playlist=${p.slug}`" class="chip" :aria-current="activePlaylist?.id === p.id ? 'true' : undefined">{{ p.title }}</NuxtLink></div>
      <div v-if="!videos.length" class="painel"><h2 class="titulo t3">{{ searchQuery ? 'Nenhum vídeo com esse nome' : 'Ainda não há vídeos' }}</h2><p>Enquanto isso, o acervo tem livros, jornais e artigos para ler.</p><NuxtLink to="/biblioteca" class="btn btn-tinta">Ver o acervo</NuxtLink></div>
      <div v-else class="videos"><CartaoVideo v-for="v in videos" :key="v.id" :video="v" /></div>
    </div>
  </NuxtLayout>
</template>

<script setup lang="ts">
import { useDebounceFn } from '@vueuse/core'

const route = useRoute()
const router = useRouter()

const playlistSlug = computed(() => route.query.playlist as string | undefined)
const searchQuery = ref((route.query.q as string) || '')

const { data: playlistsData, error: erroListas } = await useAsyncData('playlists-list', () =>
  $fetch('/api/playlists') as Promise<any[]>
)
const playlists = computed(() => playlistsData.value || [])

const activePlaylist = computed(() =>
  playlistSlug.value ? playlists.value.find((p: any) => p.slug === playlistSlug.value) : null
)

const buildQuery = () => {
  const q: Record<string, any> = { page_size: 50 }
  if (playlistSlug.value && activePlaylist.value?.id) q.playlist_id = activePlaylist.value.id
  if (searchQuery.value.trim()) q.search = searchQuery.value.trim()
  return q
}

const { data: videosResult, error: erroVideos, refresh } = await useAsyncData(
  () => `videos-list-${playlistSlug.value || 'all'}-${searchQuery.value}`,
  () => $fetch('/api/videos', { query: buildQuery() }) as Promise<{ data: any[]; count: number }>
)

if (erroListas.value || erroVideos.value) throw falhaDaPagina(erroListas.value || erroVideos.value, '')

const videos = computed(() => videosResult.value?.data || [])

const clearPlaylist = () => { router.push('/videos') }

const debouncedRefresh = useDebounceFn(() => refresh(), 400)
watch(searchQuery, debouncedRefresh)
watch(playlistSlug, () => refresh())

useSeoMeta({
  title: 'Vídeos | Projeto Cantuária',
  description: 'Sermões, conferências e documentários da tradição anglicana em vídeo.',
  robots: () => (videos.value.length || searchQuery.value ? 'index, follow' : 'noindex, follow')
})
</script>

<style scoped>
.busca { max-width: 620px; }
.busca .campo { border-radius: 28px; height: 58px; padding: 0 22px; font-size: 18px; }
.listas { display: flex; flex-wrap: wrap; gap: 8px; }
.painel { align-items: flex-start; }
.videos { display: grid; grid-template-columns: repeat(auto-fill, minmax(min(300px, 100%), 1fr)); gap: 32px 24px; }
</style>
