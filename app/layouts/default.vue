<template>
  <div class="site">
    <a href="#conteudo" class="pular">Ir para o conteúdo</a>
    <AppHeader />
    <main id="conteudo"><slot /></main>
    <AppFooter />
    <BarraCelular v-if="barra" />
    <LazyBuscaPainel v-if="aberta" />
  </div>
</template>

<script setup lang="ts">
withDefaults(defineProps<{ barra?: boolean }>(), { barra: true })

const { aberta, abrir } = useBusca()
const route = useRoute()
watch(() => route.fullPath, () => { aberta.value = false })

// "/" ou Ctrl+K abre a busca de qualquer página
const atalho = (e: KeyboardEvent) => {
  const alvo = e.target as HTMLElement | null
  const digitando = !!alvo?.closest?.('input, textarea, select, [contenteditable]')
  if ((e.key === '/' && !digitando) || ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k')) {
    e.preventDefault()
    abrir()
  }
}
onMounted(() => window.addEventListener('keydown', atalho))
onUnmounted(() => window.removeEventListener('keydown', atalho))
</script>

<style scoped>
.site { background: var(--tinta); min-height: 100dvh; display: flex; flex-direction: column; }
main { flex: 1; background: #fff; }
.pular { position: absolute; left: 12px; top: -60px; z-index: 90; background: var(--tinta); color: #fff; padding: 12px 18px; border-radius: 12px; font-weight: 700; }
.pular:focus { top: 12px; }
</style>
