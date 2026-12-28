<template>
  <span class="capa">
    <span class="capa-folha" :style="{ background: tema.fundo, color: tema.tinta }">
      <span class="capa-topo"><span>{{ obra.tipo === 'livro-de-oracao' ? 'Liturgia' : tipoNome(obra.tipo) }}</span><span>{{ obra.ano || 'Sem data' }}</span></span>
      <span class="capa-icone"><span><TemaIcone :tema="obra.tema" :semente="obra.titulo + (obra.ano || '')" /></span></span>
      <span class="capa-titulo" :class="{ longo: obra.titulo.length > 44 }">{{ obra.titulo }}</span>
      <!-- Por cima da capa desenhada: se a imagem falhar, a desenhada continua visível -->
      <img v-if="obra.imagem && !falhou" ref="foto" :src="obra.imagem" alt="" loading="lazy" decoding="async" class="capa-real" @error="falhou = true">
    </span>
  </span>
</template>

<script setup lang="ts">
const props = defineProps<{ obra: Obra }>()
const tema = computed(() => TEMAS[props.obra.tema] || TEMAS[TEMA_TEOLOGIA]!)
const falhou = ref(false)
const foto = ref<HTMLImageElement | null>(null)
watch(() => props.obra.imagem, () => { falhou.value = false })
// A imagem pode ter falhado antes de a página ficar interativa
onMounted(() => { if (foto.value?.complete && !foto.value.naturalWidth) falhou.value = true })
</script>

<style>
.capa { display: block; container-type: inline-size; width: 100%; }
.capa-real { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; object-position: top; }
.capa-folha { position: relative; aspect-ratio: 3 / 4; overflow: hidden; border-radius: 6px; box-shadow: inset 5px 0 0 rgba(23, 26, 46, .25), 0 0 0 1.5px var(--tinta), 0 12px 22px -14px rgba(23, 26, 46, .6); display: flex; flex-direction: column; padding: 7cqw 8cqw 7cqw 10cqw; }
.capa-topo { display: flex; justify-content: space-between; font-size: max(12px, 6.8cqw); line-height: 1.2; font-weight: 600; }
.capa-icone { flex: 1; min-height: 0; display: flex; align-items: center; justify-content: center; padding: 3cqw 0; }
.capa-icone > span { width: 52cqw; max-height: 100%; }
.capa-titulo { font-family: Baskervville, Georgia, serif; font-weight: 600; font-size: max(14px, 9.6cqw); line-height: 1.16; overflow-wrap: break-word; display: -webkit-box; -webkit-line-clamp: 4; -webkit-box-orient: vertical; overflow: hidden; }
.capa-titulo.longo { font-size: max(12.5px, 7.6cqw); }
</style>
