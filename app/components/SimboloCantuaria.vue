<template>
  <svg aria-hidden="true" viewBox="-100 -100 200 200" :width="tamanho" :height="tamanho" fill="currentColor">
    <path d="M18.3 -8.2Q45.7 -5.5 74.9 -53.5A92 92 0 0 1 74.9 53.5Q45.7 5.5 18.3 8.2ZM8.2 18.3Q5.5 45.7 53.5 74.9A92 92 0 0 1 -53.5 74.9Q-5.5 45.7 -8.2 18.3ZM-18.3 8.2Q-45.7 5.5 -74.9 53.5A92 92 0 0 1 -74.9 -53.5Q-45.7 -5.5 -18.3 -8.2ZM-8.2 -18.3Q-5.5 -45.7 -53.5 -74.9A92 92 0 0 1 53.5 -74.9Q5.5 -45.7 8.2 -18.3Z" /><circle r="13" />
  </svg>
</template>

<script setup lang="ts">
withDefaults(defineProps<{ tamanho?: number }>(), { tamanho: 38 })
</script>
