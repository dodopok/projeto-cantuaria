<template>
  <NuxtLayout>
    <div class="faixa pagina">
      <h1 class="titulo t2">Obras guardadas</h1>
      <p v-if="erro">O acervo está fora do ar por um instante. <button type="button" class="ligacao" @click="buscarObras">Tentar de novo</button></p>
      <p v-else-if="!pronto || (lista.length && !indice)">Abrindo as suas obras…</p>
      <div v-else-if="!guardadas.length" class="painel"><h2 class="titulo t3">Você ainda não guardou nenhuma obra</h2><p>Toque no marcador ao lado do botão PDF para guardar uma obra aqui. Ela fica neste aparelho, sem cadastro.</p><NuxtLink to="/biblioteca" class="btn btn-tinta">Ver o acervo</NuxtLink></div>
      <template v-else><p>{{ obras(guardadas.length) }} neste aparelho.</p><div class="grade"><ObraCartao v-for="o in guardadas" :key="o.slug" :obra="o" nivel="h2" /></div></template>
    </div>
  </NuxtLayout>
</template>

<script setup lang="ts">
const { lista, pronto } = useGuardadas()
const indice = shallowRef<Obra[] | null>(null)
const erro = ref(false)
const buscarObras = async () => {
  erro.value = false
  try { indice.value = await carregarIndice() } catch { erro.value = true }
}
onMounted(buscarObras)
const guardadas = computed(() => lista.value.map((s) => indice.value?.find((o) => o.slug === s)).filter((o): o is Obra => !!o))
useSeoMeta({ title: 'Obras guardadas | Projeto Cantuária', robots: 'noindex, follow' })
</script>

<style scoped>
.pagina { padding-block: 24px 88px; display: flex; flex-direction: column; gap: 22px; min-height: 60vh; }
</style>
