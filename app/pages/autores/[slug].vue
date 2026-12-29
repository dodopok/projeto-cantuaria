<template>
  <NuxtLayout>
    <div v-if="a" class="faixa pagina">
      <nav aria-label="Você está em"><NuxtLink to="/autores" class="ligacao">Autores</NuxtLink></nav>
      <div class="quem">
        <img v-if="a.foto" :src="a.foto" :alt="`Retrato de ${a.nome}`" width="120" height="120">
        <span v-else class="sigla" :style="{ background: corDoNome(a.nome) }" aria-hidden="true">{{ iniciaisDe(a.nome) }}</span>
        <div><h1 class="titulo t2">{{ a.nome }}</h1><p>{{ [vida, a.obras.length ? `${obras(a.obras.length)} no acervo` : 'Sem obras publicadas no acervo', epoca].filter(Boolean).join(', ') }}</p></div>
      </div>
      <p v-if="a.bio" class="bio">{{ a.bio }}</p>
      <div v-if="tipos.length > 1" class="trilho" role="group" aria-label="Tipo de obra"><button type="button" class="chip" :aria-pressed="!tipo" @click="tipo = ''">Tudo {{ a.obras.length }}</button><button v-for="t in tipos" :key="t.slug" type="button" class="chip" :aria-pressed="tipo === t.slug" @click="tipo = t.slug">{{ t.varios }} {{ t.n }}</button></div>
      <div class="grade"><ObraCartao v-for="o in lista" :key="o.slug" :obra="o" nivel="h2" /></div>
    </div>
  </NuxtLayout>
</template>

<script setup lang="ts">
const route = useRoute()
const slug = String(route.params.slug)
const { data: a, error } = await useAsyncData(`autor-${slug}`, () => $fetch(`/api/authors/${slug}`))
if (error.value) throw falhaDaPagina(error.value, 'Este autor não está no acervo.')
// Endereço antigo ou de outra grafia do nome: leva ao principal
if (a.value && a.value.slug !== slug) await navigateTo(`/autores/${a.value.slug}`, { redirectCode: 301, replace: true })

const tipo = ref('')
const tipos = computed(() => TIPOS.map((t) => ({ ...t, n: (a.value?.obras || []).filter((o: Obra) => o.tipo === t.slug).length })).filter((t) => t.n))
const lista = computed(() => (a.value?.obras || []).filter((o: Obra) => !tipo.value || o.tipo === tipo.value) as Obra[])
const vida = computed(() => (a.value?.nascimento ? `${a.value.nascimento} a ${a.value.morte || 'hoje'}` : ''))
const epoca = computed(() => {
  const anos = (a.value?.obras || []).map((o: Obra) => o.ano).filter((x: number | null): x is number => !!x)
  if (!anos.length) return ''
  const [de, ate] = [Math.min(...anos), Math.max(...anos)]
  return de === ate ? `de ${de}` : `de ${de} a ${ate}`
})

const url = `${SITE_URL}/autores/${a.value?.slug || slug}`
useSeoMeta({
  title: () => `${a.value?.nome}: obras grátis em português | Projeto Cantuária`,
  ogTitle: () => `${a.value?.nome} | Projeto Cantuária`,
  description: () => cortar(a.value?.bio, 160) || `${obras(lista.value.length)} de ${a.value?.nome} para abrir em PDF ou ler na tela, grátis: ${cortar(lista.value.slice(0, 3).map((o) => o.titulo).join('; '), 90)}`,
  ogImage: () => a.value?.foto || `${SITE_URL}/og-image.jpg`,
  robots: () => (a.value?.obras.length ? 'index, follow' : 'noindex, follow'),
  twitterCard: 'summary_large_image'
})
useHead({
  // Grafias diferentes do mesmo nome apontam para um endereço só
  link: [{ rel: 'canonical', href: url }],
  script: [{
    type: 'application/ld+json',
    key: 'ld-autor',
    innerHTML: () => JSON.stringify({
      '@context': 'https://schema.org',
      '@graph': [
        { '@type': 'ProfilePage', url, mainEntity: { '@type': /igreja|diocese|comissão|centro|junta|comunhão|church|secretaria/i.test(a.value?.nome || '') ? 'Organization' : 'Person', '@id': `${url}#autor`, name: a.value?.nome, description: a.value?.bio || undefined, image: a.value?.foto || undefined, url } },
        { '@type': 'ItemList', numberOfItems: a.value?.obras.length, itemListElement: (a.value?.obras || []).map((o: Obra, i: number) => ({ '@type': 'ListItem', position: i + 1, name: o.titulo, url: `${SITE_URL}/documento/${o.slug}` })) },
        { '@type': 'BreadcrumbList', itemListElement: [{ '@type': 'ListItem', position: 1, name: 'Autores', item: `${SITE_URL}/autores` }, { '@type': 'ListItem', position: 2, name: a.value?.nome, item: url }] }
      ]
    }).replace(/</g, '\\u003c')
  }]
})
</script>

<style scoped>
.pagina { padding-block: 24px 88px; display: flex; flex-direction: column; gap: 26px; }
.quem { display: flex; align-items: center; gap: 24px; }
.quem img, .sigla { flex: none; width: 96px; height: 96px; border-radius: 50%; object-fit: cover; }
.sigla { color: #fff; display: grid; place-items: center; font-weight: 700; font-size: 30px; }
.quem p { padding-top: 8px; color: var(--cinza); }
.bio { max-width: 64ch; font-size: 19px; white-space: pre-line; }
.trilho { gap: 8px; padding: 3px; }
@media (max-width: 820px) { .quem { gap: 16px; } .quem img, .sigla { width: 68px; height: 68px; font-size: 22px; } }
</style>
