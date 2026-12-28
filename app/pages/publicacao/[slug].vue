<template>
  <NuxtLayout>
    <template v-if="pub && jornal">
      <div class="abre">
        <div class="faixa">
          <h1 class="titulo">O Estandarte Christão</h1>
          <div class="linha"><span>Rio Grande do Sul</span><span>Fundado em janeiro de 1893</span><span>{{ plural(edicoes.length, 'edição digitalizada', 'edições digitalizadas') }}</span></div>
          <p><strong>O Estandarte Christão é o jornal da missão que deu origem à Igreja Episcopal Anglicana do Brasil.</strong> J. W. Morris e W. C. Brown o fundaram em 1893. O acervo tem os quatro primeiros anos completos e edições de vários períodos até {{ ultimo }}.</p>
        </div>
      </div>

      <section class="faixa secao">
        <h2 class="titulo t2">Escolha um mês</h2>
        <div role="group" aria-label="Ano" class="anos"><button v-for="y in ANOS" :key="y" type="button" class="chip" :aria-pressed="ano === y" @click="escolher(y)">{{ y }}</button></div>
        <!-- Os quatro anos ficam no HTML: buscadores e IAs acham todas as edições -->
        <div v-for="y in ANOS" :key="y" class="meses" :class="{ fora: ano !== y }">
          <template v-for="m in mesesDe(y)" :key="m.mes">
            <NuxtLink v-if="m.obra" :to="`/documento/${m.obra.slug}`" class="edicao" :aria-label="m.obra.titulo"><span class="titulo nome">O Estandarte Christão</span><span class="titulo mes">{{ m.mes }}</span><span class="pe"><span>{{ y }}</span><span>Ler</span></span></NuxtLink>
          </template>
        </div>
      </section>

      <section class="citacao"><div class="faixa secao"><blockquote class="titulo">“Uma publicação por mais pequena e insignificante que seja, deve ter uma razão de existencia.”</blockquote><p>Abertura da primeira edição, janeiro de 1893</p></div></section>

      <section class="faixa secao"><h2 class="titulo t2">Depois de 1896</h2><div class="grade"><ObraCartao v-for="o in depois" :key="o.slug" :obra="o" /></div></section>
    </template>

    <div v-else-if="pub" class="faixa secao">
      <nav aria-label="Você está em"><NuxtLink to="/publicacoes" class="ligacao">Publicações</NuxtLink></nav>
      <h1 class="titulo t1">{{ pub.title }}</h1>
      <p>{{ [pub.publisher, periodo, obras(edicoes.length)].filter(Boolean).join(', ') }}</p>
      <p v-if="pub.description" class="descricao">{{ pub.description }}</p>
      <div class="grade"><ObraCartao v-for="o in edicoes" :key="o.slug" :obra="o" nivel="h2" /></div>
    </div>
  </NuxtLayout>
</template>

<script setup lang="ts">
const ANOS = [1893, 1894, 1895, 1896]
const route = useRoute()
const slug = String(route.params.slug)
const jornal = slug === 'estandarte-cristao'

const { data, error } = await useAsyncData(`publicacao-${slug}`, async () => {
  const p = await $fetch<any>(`/api/publications/${slug}`, { query: { pageSize: 500 } })
  const { title, publisher, description, start_year, end_year } = p
  return { pub: { title, publisher, description, start_year, end_year }, edicoes: (p.documents || []).map(paraObra) as Obra[] }
})
if (error.value) throw falhaDaPagina(error.value, 'Esta publicação não está no acervo.')

const pub = computed(() => data.value?.pub)
// Ordem de publicação: ano e, dentro dele, mês
const mesDa = (o: Obra) => MESES_DO_ANO.findIndex((m) => semAcento(o.titulo).includes(`, ${semAcento(m)}`))
const edicoes = computed(() => [...(data.value?.edicoes || [])].sort((a, b) => (a.ano || 9999) - (b.ano || 9999) || mesDa(a) - mesDa(b)))
const mesesDe = (y: number) => MESES_DO_ANO.map((mes, i) => ({ mes: mes.charAt(0).toUpperCase() + mes.slice(1), obra: edicoes.value.find((o) => o.ano === y && mesDa(o) === i) }))
const depois = computed(() => edicoes.value.filter((o) => !o.ano || o.ano > 1896))
const ultimo = computed(() => Math.max(1896, ...edicoes.value.map((o) => o.ano || 0)))
const periodo = computed(() => [...new Set([pub.value?.start_year, pub.value?.end_year].filter(Boolean))].join(' a '))

const ano = ref(1893)
const escolher = (y: number) => {
  ano.value = y
  history.replaceState(history.state, '', `?ano=${y}`)
}
onMounted(() => {
  const y = Number(new URLSearchParams(location.search).get('ano'))
  if (ANOS.includes(y)) ano.value = y
})

const url = `${SITE_URL}/publicacao/${slug}`
const titulo = computed(() => (jornal ? 'O Estandarte Christão, jornal anglicano de 1893' : pub.value?.title))
const descricao = computed(() => (jornal
  ? `Leia grátis ${edicoes.value.length} edições de O Estandarte Christão, jornal da missão que deu origem à Igreja Episcopal Anglicana do Brasil. Completo de 1893 a 1896.`
  : cortar(pub.value?.description, 160) || `${pub.value?.title}: ${obras(edicoes.value.length)} no acervo, grátis.`))
useSeoMeta({
  title: () => `${titulo.value} | Projeto Cantuária`,
  ogTitle: titulo,
  description: descricao,
  ogDescription: descricao,
  twitterCard: 'summary_large_image'
})
useHead({
  link: [{ rel: 'canonical', href: url }],
  script: [{
    type: 'application/ld+json',
    key: 'ld-publicacao',
    innerHTML: () => JSON.stringify({
      '@context': 'https://schema.org',
      '@graph': [
        { '@type': 'Periodical', '@id': url, url, name: jornal ? 'O Estandarte Christão' : pub.value?.title, alternateName: jornal ? 'Estandarte Cristão' : undefined, startDate: jornal ? '1893-01' : pub.value?.start_year || undefined, publisher: pub.value?.publisher ? { '@type': 'Organization', name: pub.value.publisher } : undefined, description: descricao.value, inLanguage: 'pt-BR', isAccessibleForFree: true },
        { '@type': 'ItemList', numberOfItems: edicoes.value.length, itemListElement: edicoes.value.map((o, i) => ({ '@type': 'ListItem', position: i + 1, name: o.titulo, url: `${SITE_URL}/documento/${o.slug}` })) },
        { '@type': 'BreadcrumbList', itemListElement: [{ '@type': 'ListItem', position: 1, name: 'Publicações', item: `${SITE_URL}/publicacoes` }, { '@type': 'ListItem', position: 2, name: titulo.value, item: url }] }
      ]
    }).replace(/</g, '\\u003c')
  }]
})
</script>

<style scoped>
.abre { background: var(--ceu); }
.abre .faixa { padding-block: 32px clamp(44px, 5vw, 72px); display: flex; flex-direction: column; gap: 24px; }
.abre h1 { font-size: clamp(40px, 8.6vw, 108px); line-height: 1; }
.linha { border-top: 4px solid; border-bottom: 1.5px solid; padding: 10px 0; display: flex; flex-wrap: wrap; justify-content: space-between; gap: 4px 24px; font-weight: 700; }
.abre p { font-size: clamp(19px, 1.7vw, 22px); line-height: 1.45; max-width: 60ch; }
.anos { display: flex; flex-wrap: wrap; gap: 8px; }
.anos .chip { min-height: 56px; border-radius: 28px; padding: 0 24px; font-size: 20px; font-weight: 700; justify-content: center; }
.meses { display: grid; grid-template-columns: repeat(6, minmax(0, 1fr)); gap: 20px; }
.meses.fora { display: none; }
.edicao { aspect-ratio: 3 / 4; border: 1.5px solid var(--tinta); padding: 14px; display: flex; flex-direction: column; gap: 8px; background: #fff; transition: transform .2s var(--mola), background .2s; }
.edicao:hover { background: var(--ouro); transform: translateY(-4px); }
.edicao:active { transform: scale(.97); }
.nome { font-size: clamp(14px, 1.3vw, 17px); line-height: 1.15; border-bottom: 2px solid; padding-bottom: 8px; text-align: center; }
.mes { font-size: clamp(20px, 2vw, 26px); flex: 1; display: flex; align-items: center; justify-content: center; }
.pe { display: flex; justify-content: space-between; font-weight: 700; font-size: 15px; }
.citacao { background: var(--tinta); color: #fff; }
blockquote { font-size: clamp(26px, 3.6vw, 48px); line-height: 1.2; max-width: 22ch; }
.descricao { max-width: 64ch; }
@media (max-width: 1000px) { .meses { grid-template-columns: repeat(4, minmax(0, 1fr)); } }
@media (max-width: 820px) {
  .meses { grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 10px; }
  .edicao { aspect-ratio: auto; min-height: 136px; padding: 10px; }
  .nome { font-size: 13px; }
  .mes { font-size: 18px; }
  .anos { gap: 6px; }
  .anos .chip { flex: 1; padding: 0 6px; }
}
</style>
