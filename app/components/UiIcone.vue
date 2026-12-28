<template>
  <svg aria-hidden="true" :width="tamanho" :height="tamanho" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
    <path :d="CAMINHOS[nome]" :fill="cheio ? 'currentColor' : 'none'" />
  </svg>
</template>

<script setup lang="ts">
const CAMINHOS = {
  lupa: 'M4 10.5a7 7 0 1 0 14 0a7 7 0 1 0-14 0M16 16l5.5 5.5',
  seta: 'M4 12h15M13 6l6 6-6 6',
  volta: 'M20 12H5M11 6l-6 6 6 6',
  fecha: 'M5 5l14 14M19 5L5 19',
  mais: 'M12 4v16M4 12h16',
  menu: 'M3 6h18M3 12h18M3 18h18',
  pdf: 'M5 2h9l5 5v15H5zM14 2v5h5M9 13h6M9 17h4',
  marcador: 'M5 3h14v18l-7-5-7 5z',
  casa: 'M3 11l9-8 9 8v10h-6v-6H9v6H3z',
  temas: 'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
  pessoa: 'M7.5 8a4.5 4.5 0 1 0 9 0a4.5 4.5 0 1 0-9 0M3.5 21c.6-4.5 4-7 8.5-7s7.900 2.500 8.500 7',
  baixar: 'M12 3v12M6 10l6 6 6-6M4 21h16',
  enviar: 'M12 16V3M6 8l6-6 6 6M4 14v7h16v-7',
  topo: 'M12 20V5M6 11l6-6 6 6'
} as const

withDefaults(defineProps<{ nome: keyof typeof CAMINHOS, tamanho?: number, cheio?: boolean }>(), { tamanho: 20, cheio: false })
</script>
