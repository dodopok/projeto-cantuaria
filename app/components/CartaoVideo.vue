<template>
  <NuxtLink :to="`/videos/${video.slug}`" class="video">
    <img v-if="video.thumbnail_url" :src="video.thumbnail_url" alt="" loading="lazy" width="320" height="180">
    <span v-else class="sem" aria-hidden="true" />
    <strong>{{ video.title }}</strong>
    <span class="sub">{{ [...(video.video_authors || []).slice(0, 2).map((x: any) => x.authors?.name), video.publication_year].filter(Boolean).join(', ') }}</span>
  </NuxtLink>
</template>

<script setup lang="ts">
defineProps<{ video: any }>()
</script>

<style scoped>
.video { display: flex; flex-direction: column; gap: 6px; }
img, .sem { width: 100%; aspect-ratio: 16 / 9; object-fit: cover; border-radius: 14px; background: var(--azul); transition: transform .25s var(--mola); }
.video:hover img { transform: translateY(-4px); }
strong { line-height: 1.3; padding-top: 4px; }
.video:hover strong { text-decoration: underline; text-underline-offset: 3px; }
.sub { color: var(--cinza); }
</style>
