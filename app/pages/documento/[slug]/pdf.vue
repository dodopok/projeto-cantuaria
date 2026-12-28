<template>
  <div v-if="obra" class="tela">
    <header>
      <NuxtLink :to="`/documento/${obra.slug}`" class="voltar"><UiIcone nome="volta" />Voltar</NuxtLink>
      <h1>{{ obra.titulo }}</h1>
      <div>
        <NuxtLink v-if="obra.texto" :to="`/documento/${obra.slug}/texto`" class="so-mesa">Ler o texto</NuxtLink>
        <a v-if="obra.pdf" :href="obra.pdf" target="_blank" rel="noopener" aria-label="Abrir o arquivo em outra aba"><UiIcone nome="baixar" :tamanho="22" /></a>
      </div>
    </header>
    <main><Reader :url="obra.pdf" /></main>
  </div>
</template>

<script setup lang="ts">
definePageMeta({ layout: false })

const route = useRoute()
const slug = String(route.params.slug)
const { data: doc, error } = await useAsyncData(`document-${slug}`, () => $fetch<any>(`/api/documents/${slug}`))
if (error.value) throw falhaDaPagina(error.value, 'Esta obra não está no acervo.')
const obra = computed(() => (doc.value ? paraObra(doc.value) : null))

useSeoMeta({
  title: () => `PDF: ${obra.value?.titulo} | Projeto Cantuária`,
  description: () => `PDF original de ${obra.value?.titulo}, grátis.`,
  // Visualizador sem conteúdo próprio: não indexar; a página canônica é a da obra
  robots: 'noindex, follow'
})
useHead({ link: [{ rel: 'canonical', href: () => `${SITE_URL}/documento/${obra.value?.slug || slug}` }] })
</script>

<style scoped>
.tela { height: 100dvh; display: flex; flex-direction: column; overflow: hidden; }
header { flex: none; display: flex; align-items: center; gap: 16px; min-height: 60px; padding: 0 16px; background: var(--azul); color: #fff; }
h1 { flex: 1; min-width: 0; font-family: 'Hanken Grotesk', sans-serif; font-weight: 600; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
header a { display: inline-flex; align-items: center; gap: 8px; min-height: 46px; font-weight: 700; }
header > div { display: flex; gap: 18px; }
header > div a { min-width: 46px; justify-content: center; }
main { flex: 1; min-height: 0; }
</style>
