<template>
  <NuxtLayout>
    <div class="faixa pagina">
      <h1 class="titulo t1">Autores</h1>
      <div class="busca"><label for="qa">Buscar um nome</label><input id="qa" v-model="q" class="campo" type="search" autocomplete="off" placeholder="Ex.: Takatsu"></div>
      <nav class="letras" aria-label="Letra inicial"><a v-for="g in grupos" :key="g.letra" class="chip" :href="`#letra-${g.letra}`" @click="q = ''">{{ g.letra }}</a></nav>

      <section v-if="n"><h2 class="titulo t2" aria-live="polite">{{ plural(achados.length, 'nome', 'nomes') }}</h2><ListaAutores :autores="achados" /></section>
      <template v-else>
        <section><h2 class="titulo t2">Mais presentes</h2><ListaAutores :autores="presentes" /></section>
        <section v-for="g in grupos" :id="`letra-${g.letra}`" :key="g.letra" class="grupo"><h2 class="titulo t2">{{ g.letra }}</h2><ListaAutores :autores="g.autores" /></section>
      </template>
    </div>
  </NuxtLayout>
</template>

<script setup lang="ts">
const { data: autores, error } = await useAsyncData('autores', async () =>
  autoresDoAcervo(await carregarIndice()).filter((a) => autorListavel(a.nome)).map(({ nome, slug, obras }) => ({ nome, slug, obras })))
if (error.value) throw falhaDaPagina(error.value, '')

const q = ref('')
const n = computed(() => semAcento(q.value.trim()))
const achados = computed(() => (autores.value || []).filter((a) => semAcento(a.nome).includes(n.value)))
const presentes = computed(() => [...(autores.value || [])].sort((a, b) => b.obras - a.obras).slice(0, 9))
const grupos = computed(() => {
  const g = new Map<string, { nome: string, slug: string, obras: number }[]>()
  for (const a of autores.value || []) {
    const l = semAcento(a.nome)[0]!.toUpperCase()
    g.set(l, [...(g.get(l) || []), a])
  }
  return [...g].map(([letra, autores]) => ({ letra, autores }))
})

useSeoMeta({
  title: 'Autores anglicanos em português | Projeto Cantuária',
  ogTitle: 'Autores do acervo | Projeto Cantuária',
  description: () => `${autores.value?.length} autores do acervo anglicano em português, de bispos missionários a teólogos de hoje, com todas as obras grátis.`,
  ogDescription: 'Bispos, missionários e teólogos, com todas as obras grátis.',
  twitterCard: 'summary_large_image'
})
</script>

<style scoped>
.pagina { padding-block: 32px 88px; display: flex; flex-direction: column; gap: 28px; }
.busca { max-width: 620px; }
.busca label { display: block; font-weight: 700; padding-bottom: 8px; }
.busca .campo { border-radius: 28px; height: 58px; padding: 0 22px; font-size: 18px; }
.letras { display: flex; flex-wrap: wrap; gap: 8px; }
.letras .chip { min-width: 46px; min-height: 46px; padding: 0 12px; justify-content: center; }
section { display: flex; flex-direction: column; gap: 14px; }
.grupo { padding-top: 14px; scroll-margin-top: 8px; }
@media (max-width: 820px) {
  .letras { flex-wrap: nowrap; overflow-x: auto; scrollbar-width: none; margin-inline: -20px; padding: 3px 20px; }
  .letras > * { flex: none; }
}
</style>
