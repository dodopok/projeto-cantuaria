<template>
  <ul class="autores">
    <li v-for="a in autores" :key="a.slug"><NuxtLink :to="`/autores/${a.slug}`"><span class="sigla" :style="{ background: corDoNome(a.nome) }" aria-hidden="true">{{ iniciaisDe(a.nome) }}</span><strong>{{ a.nome }}</strong><span>{{ obras(a.obras) }}</span></NuxtLink></li>
  </ul>
</template>

<script setup lang="ts">
defineProps<{ autores: { nome: string, slug: string, obras: number }[] }>()
</script>

<style scoped>
.autores { display: grid; grid-template-columns: repeat(auto-fill, minmax(min(340px, 100%), 1fr)); gap: 0 40px; }
a { display: flex; align-items: center; gap: 16px; min-height: 76px; border-top: 1.5px solid var(--tinta); }
strong { flex: 1; min-width: 0; line-height: 1.25; }
.sigla { flex: 0 0 48px; height: 48px; border-radius: 24px; color: #fff; font-weight: 700; font-size: 16px; display: grid; place-items: center; transition: transform .2s; }
a:hover .sigla { transform: scale(1.1); }
a:hover strong { text-decoration: underline; text-underline-offset: 3px; }
</style>
