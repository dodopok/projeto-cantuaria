<template>
  <NuxtLayout>
    <div v-if="video" class="faixa secao">
      <nav aria-label="Você está em"><NuxtLink to="/videos" class="ligacao">Vídeos</NuxtLink><template v-if="video.playlists"> / <NuxtLink :to="`/videos?playlist=${video.playlists.slug}`" class="ligacao">{{ video.playlists.title }}</NuxtLink></template></nav>
      <iframe :src="`https://www.youtube-nocookie.com/embed/${video.youtube_id}?rel=0`" :title="video.title" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen />
      <div class="texto">
        <h1 class="titulo t2">{{ video.title }}</h1>
        <p>{{ [...authors, video.publication_year].filter(Boolean).join(', ') }}</p>
        <p v-if="video.summary" class="resumo">{{ video.summary }}</p>
        <p v-if="tags.length">Assuntos: {{ tags.join(', ') }}</p>
        <a :href="video.url" target="_blank" rel="noopener" class="btn btn-linha">Ver no YouTube</a>
      </div>
      <section v-if="playlistVideos.length > 1"><h2 class="titulo t3">Na mesma série</h2><div class="videos"><CartaoVideo v-for="v in playlistVideos.filter((x: any) => x.id !== video.id)" :key="v.id" :video="v" /></div></section>
    </div>
  </NuxtLayout>
</template>

<script setup lang="ts">
const route = useRoute()
const slug = computed(() => route.params.slug as string)

const { data: video, error } = await useAsyncData(
  () => `video-${slug.value}`,
  () => $fetch(`/api/videos/${slug.value}`) as Promise<any>
)

if (error.value) throw falhaDaPagina(error.value, 'Este vídeo não está no acervo.')

const authors = computed(() =>
  (video.value?.video_authors || []).map((va: any) => va.authors?.name).filter(Boolean)
)

const tags = computed(() =>
  (video.value?.video_tags || []).map((vt: any) => vt.tags?.name).filter(Boolean)
)

const { data: playlistVideosData } = await useAsyncData(
  () => `playlist-videos-${video.value?.playlist_id || 'none'}`,
  async () => {
    if (!video.value?.playlist_id) return []
    const result: any = await $fetch('/api/videos', { query: { playlist_id: video.value.playlist_id, page_size: 50 } })
    return result.data || []
  }
)

const playlistVideos = computed(() => playlistVideosData.value || [])

useSeoMeta({
  title: () => `${video.value?.title} | Projeto Cantuária`,
  description: () => cortar(video.value?.summary, 160) || `Assista a ${video.value?.title}.`,
  ogImage: () => video.value?.thumbnail_url || `${SITE_URL}/og-image.jpg`,
  twitterCard: 'summary_large_image'
})
</script>

<style scoped>
iframe { width: 100%; max-width: 1000px; aspect-ratio: 16 / 9; border: 0; border-radius: 16px; background: var(--tinta); }
.texto, section { display: flex; flex-direction: column; gap: 14px; align-items: flex-start; }
.resumo { white-space: pre-line; max-width: 64ch; }
.videos { width: 100%; display: grid; grid-template-columns: repeat(auto-fill, minmax(min(280px, 100%), 1fr)); gap: 28px 24px; }
</style>
