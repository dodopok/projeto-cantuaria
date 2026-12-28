<template>
  <NuxtLayout>
    <div v-if="dados" class="capa-tema" :style="{ background: tema.fundo, color: tema.tinta }">
      <div class="faixa">
        <div class="dizer">
          <nav aria-label="Você está em"><NuxtLink to="/temas">Temas</NuxtLink><span aria-hidden="true">/</span><span aria-current="page">{{ tema.nome }}</span></nav>
          <h1 class="titulo t1">{{ tema.nome }}</h1>
          <p>{{ tema.abertura }} <strong>{{ dados.total === 1 ? 'Há uma obra' : `São ${obras(dados.total)}` }} neste tema, de graça.</strong></p>
          <div class="botoes">
            <a v-if="dados.tres.length" class="btn" :class="i === 3 ? 'btn-tinta' : 'btn-ouro'" href="#comece">Comece por aqui</a>
            <NuxtLink v-if="ehPeriodicos" class="btn btn-ouro" to="/publicacao/estandarte-cristao">Abrir O Estandarte Christão</NuxtLink>
            <a class="btn btn-linha" href="#todas">Ver as obras</a>
          </div>
        </div>
        <div class="figura"><TemaIcone :tema="i" /></div>
      </div>
    </div>

    <template v-if="dados">
      <section v-if="dados.tres.length" id="comece" class="faixa secao">
        <h2 class="titulo t2">Três leituras para começar</h2>
        <ol class="tres">
          <li v-for="t in dados.tres" :key="t.obra.slug"><NuxtLink :to="`/documento/${t.obra.slug}`" class="cartao-ligacao leitura"><span><ObraCapa :obra="t.obra" /></span><span><strong class="cartao-titulo">{{ t.obra.titulo }}</strong><span class="cartao-linha">{{ linhaDaObra(t.obra) }}</span><span>{{ t.nota }}</span></span></NuxtLink></li>
        </ol>
      </section>

      <section v-if="dados.livros.length" id="edicoes" class="fundo-rosado">
        <div class="faixa secao">
          <h2 class="titulo t2">Que Livro de Oração é este?</h2>
          <p class="medida">Compare as edições do acervo pela igreja que as usa, pelo ano e pela língua.</p>
          <ul class="edicoes">
            <li v-for="o in dados.livros" :key="o.slug"><NuxtLink :to="`/documento/${o.slug}`"><span class="titulo ano">{{ o.ano || 's.d.' }}</span><strong>{{ o.titulo }}</strong><span>{{ edicaoDoLivro(o) ? `${edicaoDoLivro(o)!.igreja}. ${edicaoDoLivro(o)!.nota}` : autoresTexto(o) }}</span><span class="so-mesa">{{ o.idioma }}</span></NuxtLink></li>
          </ul>
        </div>
      </section>

      <section id="todas" class="faixa secao">
        <div class="cabeca"><h2 class="titulo t2">{{ dados.livros.length ? 'Estudos, hinários e manuais' : 'Todas as obras do tema' }}</h2><NuxtLink class="chip" :to="{ path: '/biblioteca', query: { tema: tema.slug } }">Filtrar por época ou idioma</NuxtLink></div>
        <div class="grade"><ObraCartao v-for="o in dados.lista" :key="o.slug" :obra="o" /></div>
      </section>

      <section v-if="ehLiturgia" class="fundo-nevoa"><div class="faixa secao perguntas-linha"><h2 class="titulo t2">Perguntas sobre liturgia</h2><PerguntasFrequentes :itens="PERGUNTAS" /></div></section>
      <section class="faixa secao">
        <h2 class="titulo t2">Outros temas</h2>
        <div class="outros"><NuxtLink v-for="o in outros" :key="o.t.slug" class="chip" :to="temaUrl(o.i)"><span><TemaIcone :tema="o.i" /></span>{{ o.t.nome }}</NuxtLink></div>
      </section>
    </template>
  </NuxtLayout>
</template>

<script setup lang="ts">
const route = useRoute()
const i = TEMAS.findIndex((t) => t.slug === route.params.slug)
if (i < 0) throw createError({ statusCode: 404, statusMessage: 'Nao encontrado', message: 'Este tema não existe.', fatal: true })
const tema = TEMAS[i]!
const ehLiturgia = i === TEMA_LITURGIA
const ehPeriodicos = i === TEMA_PERIODICOS

const TRES = [
  { slug: 'breve-historia-4240', nota: 'De onde vieram os livros e como mudaram, de 1549 a 1995.' },
  { slug: 'livro-de-oracao-comum-ieab-2021-2015-86vj', nota: 'O livro em uso, para ver os ritos por inteiro.' },
  { slug: 'pequeno-vocabulario-anglicano-4305', nota: 'As palavras do culto anglicano, explicadas.' }
]

const { data: dados, error } = await useAsyncData(`tema-${tema.slug}`, async () => {
  const todas = await carregarIndice()
  const l = todas.filter((o) => o.tema === i)
  const livros = ehLiturgia ? l.filter((o) => o.tipo === 'livro-de-oracao').sort((a, b) => (a.ano || 0) - (b.ano || 0)) : []
  const tres = ehLiturgia ? TRES.map((t) => ({ nota: t.nota, obra: todas.find((o) => o.slug === t.slug)! })).filter((t) => t.obra) : []
  const lista = l.filter((o) => o.tipo !== 'livro-de-oracao' || !ehLiturgia)
  return { total: l.length, livros, tres: tres.length === 3 ? tres : [], lista }
})
if (error.value) throw falhaDaPagina(error.value, '')

const outros = TEMAS.map((t, n) => ({ t, i: n })).filter((o) => o.i !== i)
const PERGUNTAS = [
  { p: 'O que é o Livro de Oração Comum?', r: 'É o livro que reúne as orações e os ritos das igrejas anglicanas. “Comum” quer dizer comunitário: clérigos e leigos usam o mesmo livro. Nele estão as orações da manhã e da tarde, os sacramentos, os salmos e outros ritos.' },
  { p: 'Qual foi o primeiro Livro de Oração Comum?', r: 'O de 1549, da Igreja da Inglaterra, compilado pelo arcebispo Thomas Cranmer. Uma segunda versão saiu em 1552, e a de 1662 marcou as edições seguintes.' },
  { p: 'Quais edições em português estão no acervo?', r: 'Quatro: a da IEAB de 1987, a da Diocese do Recife de 2008, a da IARB de 2009 e a da IEAB de 2015.' },
  { p: 'Como orar o Ofício Diário hoje?', r: 'O Ordo, app do Caminho Anglicano, monta as orações e leituras de cada dia a partir dos Livros de Oração Comum.' }
]

const url = `${SITE_URL}${temaUrl(i)}`
useSeoMeta({
  title: `${tema.nome}: obras anglicanas grátis em português | Projeto Cantuária`,
  ogTitle: `${tema.nome} | Projeto Cantuária`,
  description: () => `${tema.resumo} ${obras(dados.value?.total || 0)} para abrir em PDF ou ler na tela, grátis e sem cadastro.`,
  ogDescription: tema.abertura,
  twitterCard: 'summary_large_image'
})
useHead({
  script: [{
    type: 'application/ld+json',
    key: 'ld-tema',
    innerHTML: JSON.stringify({
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'CollectionPage', '@id': url, url, name: tema.nome, description: tema.abertura, inLanguage: 'pt-BR', isPartOf: { '@id': `${SITE_URL}/#site` },
          mainEntity: { '@type': 'ItemList', numberOfItems: dados.value?.total, itemListElement: [...(dados.value?.livros || []), ...(dados.value?.lista || [])].map((o, n) => ({ '@type': 'ListItem', position: n + 1, name: o.titulo, url: `${SITE_URL}/documento/${o.slug}` })) }
        },
        { '@type': 'BreadcrumbList', itemListElement: [{ '@type': 'ListItem', position: 1, name: 'Temas', item: `${SITE_URL}/temas` }, { '@type': 'ListItem', position: 2, name: tema.nome, item: url }] }
      ]
    })
  }]
})
</script>

<style scoped>
.capa-tema { overflow: hidden; }
.capa-tema .faixa { position: relative; padding-block: 28px clamp(48px, 6vw, 88px); }
.dizer { display: flex; flex-direction: column; gap: 20px; max-width: 720px; }
.dizer nav { display: flex; gap: 10px; }
.dizer nav a { text-decoration: underline; text-underline-offset: 3px; }
.dizer p { font-size: clamp(19px, 1.7vw, 22px); line-height: 1.45; }
.botoes { display: flex; flex-wrap: wrap; gap: 10px; }
.figura { position: absolute; width: 330px; right: 60px; top: 40px; }
.tres { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(330px, 100%), 1fr)); gap: 28px; }
.leitura { flex-direction: row; gap: 20px; }
.leitura > span:first-child { flex: 0 0 128px; }
.leitura > span:last-child { min-width: 0; display: flex; flex-direction: column; gap: 8px; }
.leitura .cartao-titulo { font-size: 20px; line-height: 1.25; }
.fundo-rosado { background: #F6EFEC; }
.fundo-nevoa { background: var(--nevoa); }
.medida { max-width: 60ch; }
.edicoes { border-bottom: 1.5px solid var(--tinta); }
.edicoes li { border-top: 1.5px solid var(--tinta); }
.edicoes a { display: grid; grid-template-columns: 110px 1.2fr 1.4fr 110px; gap: 24px; align-items: center; min-height: 72px; padding: 8px 0; line-height: 1.3; transition: background .15s; }
.edicoes a:hover { background: #EBCDBF; }
.ano { font-size: 38px; }
.perguntas-linha { flex-flow: row wrap; gap: 32px 72px; }
.perguntas-linha .titulo { flex: 1 1 300px; }
.outros { display: flex; flex-wrap: wrap; gap: 10px; }
.outros .chip { padding-left: 5px; min-height: 48px; border-radius: 24px; }
.outros .chip > span { width: 36px; }
#comece, #todas, #edicoes { scroll-margin-top: 8px; }
@media (max-width: 1180px) { .figura { display: none; } }
@media (max-width: 820px) {
  .edicoes a { grid-template-columns: 76px 1fr; gap: 2px 16px; padding: 14px 0; }
  .ano { grid-row: span 2; }
}
</style>
