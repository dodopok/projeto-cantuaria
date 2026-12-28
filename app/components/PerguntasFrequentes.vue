<template>
  <div class="perguntas">
    <details v-for="(p, i) in itens" :key="p.p" :open="i === 0"><summary><h3>{{ p.p }}</h3><UiIcone nome="mais" /></summary><p>{{ p.r }}</p></details>
  </div>
</template>

<script setup lang="ts">
const props = defineProps<{ itens: { p: string, r: string }[] }>()
useHead({
  script: [{
    type: 'application/ld+json',
    key: 'ld-perguntas',
    innerHTML: () => JSON.stringify({
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: props.itens.map((i) => ({ '@type': 'Question', name: i.p, acceptedAnswer: { '@type': 'Answer', text: i.r } }))
    })
  }]
})
</script>

<style>
.perguntas { flex: 2 1 520px; min-width: 0; border-bottom: 2px solid; }
.perguntas details { border-top: 2px solid; }
.perguntas summary { list-style: none; cursor: pointer; display: flex; justify-content: space-between; align-items: center; gap: 20px; padding: 18px 0; line-height: 1.3; }
.perguntas summary::-webkit-details-marker { display: none; }
.perguntas h3 { font-family: inherit; font-size: 20px; font-weight: 700; }
.perguntas summary svg { flex: none; transition: transform .2s; }
.perguntas details[open] summary svg { transform: rotate(45deg); }
.perguntas p { padding: 0 0 22px; max-width: 62ch; }
</style>
