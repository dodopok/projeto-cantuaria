<template>
  <svg class="tema-icone" aria-hidden="true" viewBox="0 0 100 100">
    <circle cx="50" cy="50" r="48" :fill="t.fundo" />
    <g class="vidro">
      <path v-if="v.claros[0]" :d="v.claros[0]" fill="#fff" fill-opacity=".1" />
      <path v-if="v.claros[1]" :d="v.claros[1]" fill="#fff" fill-opacity=".05" />
      <path :d="v.riscos" fill="none" stroke="#171A2E" stroke-width="1.1" />
    </g>
    <circle cx="50" cy="50" r="48" fill="none" stroke="#171A2E" stroke-width="3" />
    <g stroke="#171A2E" stroke-width="2.8" stroke-linejoin="round" stroke-linecap="round">
      <path v-for="(p, i) in partes" :key="i" :d="p.d" :fill="p.cor" :stroke="p.risco" :stroke-width="p.largura" />
    </g>
  </svg>
</template>

<script setup lang="ts">
const props = defineProps<{ tema: number, semente?: string }>()

const t = computed(() => TEMAS[props.tema] || TEMAS[TEMA_TEOLOGIA]!)
const v = computed(() => vidro(props.semente))
const partes = computed(() => t.value.icone.flatMap(([d, cor]) =>
  d.startsWith('@')
    ? [{ d: d.slice(1), cor: 'none', risco: '#171A2E', largura: 13.5 }, { d: d.slice(1), cor: 'none', risco: cor || '#fff', largura: 8 }]
    : [{ d, cor: cor || 'none', risco: undefined, largura: undefined }]
))
</script>

<style>
.tema-icone { display: block; width: 100%; height: 100%; }
.tema-icone .vidro { transition: transform .9s cubic-bezier(.2, .7, .2, 1); transform-origin: 50px 50px; }
a:hover .tema-icone .vidro, button:hover .tema-icone .vidro { transform: rotate(30deg); }
</style>
