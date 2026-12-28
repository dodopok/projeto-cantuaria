<template>
  <button type="button" :class="grande ? 'btn btn-linha' : 'acao'" :style="grande ? undefined : { width: '44px' }" :aria-pressed="sim" :aria-label="grande ? undefined : `${sim ? 'Tirar das guardadas' : 'Guardar para depois'}: ${titulo}`" @click="tocar">
    <UiIcone nome="marcador" :tamanho="grande ? 20 : 19" :cheio="sim" :class="{ pulou }" />
    <template v-if="grande">{{ sim ? 'Guardada' : 'Guardar' }}</template>
  </button>
</template>

<script setup lang="ts">
const props = defineProps<{ slug: string, titulo: string, grande?: boolean }>()
const { guardada, alternar } = useGuardadas()
const sim = computed(() => guardada(props.slug))
const pulou = ref(false)
const tocar = () => {
  alternar(props.slug)
  pulou.value = false
  nextTick(() => { pulou.value = sim.value })
}
</script>

<style scoped>
.pulou { animation: pulo .35s; }
</style>
