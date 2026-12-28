<template>
  <NuxtLayout>
    <div class="faixa secao">
      <h1 class="titulo t1">Publicações</h1>
      <p>Jornais, revistas e séries do acervo, com as edições reunidas.</p>
      <ul>
        <li v-for="p in lista" :key="p.id"><NuxtLink :to="`/publicacao/${p.slug}`" class="painel"><h2 class="titulo t2">{{ p.title }}</h2><p v-if="p.description">{{ cortar(p.description, 220) }}</p><strong>{{ plural(p.document_count, 'edição', 'edições') }}</strong></NuxtLink></li>
      </ul>
    </div>
  </NuxtLayout>
</template>

<script setup lang="ts">
const { data, error } = await useAsyncData('publicacoes', () => $fetch<any[]>('/api/publications'))
if (error.value) throw falhaDaPagina(error.value, '')
const lista = computed(() => [...(data.value || [])].sort((a, b) => b.document_count - a.document_count))

useSeoMeta({
  title: 'Jornais e revistas anglicanos | Projeto Cantuária',
  description: 'Jornais, revistas e séries anglicanas em português, com as edições digitalizadas para ler grátis.',
  twitterCard: 'summary_large_image'
})
</script>

<style scoped>
ul { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(380px, 100%), 1fr)); gap: 20px; }
.painel { height: 100%; transition: transform .2s var(--mola); }
.painel:hover { transform: translateY(-3px); }
</style>
