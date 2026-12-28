<template>
  <div v-if="obra" class="leitura" :class="`papel-${papel}`">
    <header class="leitura-topo">
      <div class="faixa">
        <NuxtLink :to="`/documento/${obra.slug}`" class="voltar"><UiIcone nome="volta" />Voltar</NuxtLink>
        <div>
          <a v-if="obra.pdf" class="chip" :href="obra.pdf" target="_blank" rel="noopener">PDF</a>
          <button v-if="indice.length > 1" type="button" class="chip botao-indice" :aria-expanded="verIndice" @click="verIndice = !verIndice; verAjustes = false">Índice</button>
          <button type="button" class="chip" :aria-expanded="verAjustes" aria-label="Ajustar a leitura" @click="verAjustes = !verAjustes; verIndice = false">Aa</button>
        </div>
      </div>
      <div class="progresso" aria-hidden="true"><div :style="{ transform: `scaleX(${lido})` }" /></div>
      <div v-if="verAjustes" class="faixa ajustes-lugar">
        <div role="group" aria-label="Ajustes de leitura" class="ajustes">
          <div><button type="button" class="chip" aria-label="Letra menor" @click="tamanho = Math.max(15, tamanho - 1)">A−</button><strong>{{ tamanho }}</strong><button type="button" class="chip" aria-label="Letra maior" @click="tamanho = Math.min(30, tamanho + 1)">A+</button></div>
          <div><button v-for="p in PAPEIS" :key="p.id" type="button" class="papel" :class="`papel-${p.id}`" :aria-pressed="papel === p.id" @click="papel = p.id">{{ p.nome }}</button></div>
        </div>
      </div>
    </header>

    <div class="faixa leitura-corpo" :class="{ 'sem-indice': indice.length < 2 }">
      <nav v-if="indice.length > 1" aria-label="Índice do texto" class="indice" :class="{ aberto: verIndice }">
        <strong class="titulo t3">Índice</strong>
        <ol><li v-for="s in indice" :key="s.id" :class="`n${s.nivel}`"><a :href="`#${s.id}`" :aria-current="atual === s.id ? 'true' : undefined" @click="verIndice = false">{{ s.texto }}</a></li></ol>
        <button type="button" class="chip so-celular" @click="verIndice = false">Fechar</button>
      </nav>

      <article :style="{ fontSize: `${tamanho}px` }">
        <h1 class="titulo">{{ obra.titulo }}</h1>
        <p class="ui autoria"><strong><template v-for="(a, i) in obra.autores" :key="a.slug">{{ i ? ', ' : '' }}<NuxtLink :to="`/autores/${a.slug}`">{{ a.nome }}</NuxtLink></template></strong>{{ obra.autores.length ? ', ' : '' }}{{ obra.ano || 'sem data' }}</p>
        <p class="ui aviso">Transcrição feita por IA a partir do PDF, pode ter erros. <a v-if="obra.pdf" :href="obra.pdf" target="_blank" rel="noopener">Confira no original</a> antes de citar.</p>
        <details v-if="doc?.summary" class="ui sobre"><summary>Sobre esta obra<UiIcone nome="mais" /></summary><p>{{ doc.summary }}</p></details>
        <!-- eslint-disable-next-line vue/no-v-html : o HTML da transcrição é escapado antes -->
        <div v-if="texto" class="prosa" :lang="codigoDoIdioma(obra.idioma)" v-html="texto" />
        <p v-else class="ui">Esta obra só está em PDF. <a v-if="obra.pdf" :href="obra.pdf" target="_blank" rel="noopener">Abrir o PDF original</a>.</p>
        <footer class="ui fim">
          <NuxtLink class="btn btn-ouro" :to="`/documento/${obra.slug}`">Citar esta obra</NuxtLink>
          <NuxtLink class="btn btn-linha" :to="temaUrl(obra.tema)">Mais sobre {{ TEMAS[obra.tema]!.nome.toLowerCase().replace('igreja', 'Igreja').replace('brasil', 'Brasil') }}</NuxtLink>
        </footer>
        <OrdoPromo v-if="isLiturgicalWork(doc as any)" variant="card" :slug="obra.slug" class="ui" />
      </article>
    </div>
  </div>
</template>

<script setup lang="ts">
import { Marked } from 'marked'

definePageMeta({ layout: false })

const PAPEIS = [{ id: 'claro', nome: 'Claro' }, { id: 'papel', nome: 'Papel' }, { id: 'noite', nome: 'Noite' }] as const
const route = useRoute()
const slug = String(route.params.slug)

const { data: doc, error } = await useAsyncData(`document-text-${slug}`, () => $fetch<any>(`/api/documents/${slug}`, { params: { full: 'true' } }))
if (error.value) throw falhaDaPagina(error.value, 'Esta obra não está no acervo.')
const obra = computed(() => (doc.value ? paraObra({ ...doc.value, has_markdown: doc.value.has_markdown ?? !!doc.value.content_markdown }) : null))

// HTML cru vindo da transcrição é exibido como texto (nunca interpretado): evita XSS armazenado
const escapar = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
const enderecoSeguro = (h?: string | null) => (/^(https?:|mailto:|#|\/)/i.test((h || '').trim()) ? h!.trim().replace(/"/g, '&quot;') : null)

const pronto = computed(() => {
  const secoes: { id: string, texto: string, nivel: number }[] = []
  if (!doc.value?.content_markdown) return { html: '', secoes }
  let n = 0
  const md = new Marked({
    renderer: {
      html: (t: any) => escapar(t.text || ''),
      // O título da página já é o <h1>; os da transcrição descem um nível e ganham âncora
      heading(this: any, t: any) {
        const dentro = this.parser.parseInline(t.tokens)
        const texto = dentro.replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>').trim()
        const nivel = Math.min(6, t.depth + 1)
        const id = `s${++n}`
        if (texto && t.depth <= 3) secoes.push({ id, texto: cortar(texto, 90), nivel: t.depth })
        return `<h${nivel} id="${id}">${dentro}</h${nivel}>\n`
      },
      link(this: any, t: any) {
        const h = enderecoSeguro(t.href)
        const dentro = this.parser.parseInline(t.tokens)
        return h ? `<a href="${h}" rel="nofollow noopener">${dentro}</a>` : dentro
      },
      image: (t: any) => escapar(t.text || '')
    }
  })
  return { html: md.parse(doc.value.content_markdown) as string, secoes }
})
const texto = computed(() => pronto.value.html)
const indice = computed(() => {
  // Transcrições longas têm centenas de títulos: fica o nível mais alto que cabe em um índice
  const s = pronto.value.secoes
  if (s.length <= 40) return s
  const altos = s.filter((x) => x.nivel <= 2)
  return (altos.length <= 80 && altos.length > 1 ? altos : s.filter((x) => x.nivel === 1)).slice(0, 80)
})

const tamanho = ref(19)
const papel = ref<typeof PAPEIS[number]['id']>('claro')
const verAjustes = ref(false)
const verIndice = ref(false)
const lido = ref(0)
const atual = ref('')

let marcas: HTMLElement[] = []
let quadro = 0
const rolar = () => {
  if (quadro) return
  quadro = requestAnimationFrame(() => {
    quadro = 0
    const m = document.documentElement.scrollHeight - window.innerHeight
    lido.value = m > 0 ? Math.min(1, window.scrollY / m) : 0
    let a = ''
    for (const x of marcas) { if (x.getBoundingClientRect().top < 140) a = x.id; else break }
    atual.value = a
  })
}
onMounted(() => {
  try {
    const v = JSON.parse(localStorage.getItem('cantuaria-leitura') || '{}')
    if (v.tamanho >= 15 && v.tamanho <= 30) tamanho.value = v.tamanho
    if (PAPEIS.some((p) => p.id === v.papel)) papel.value = v.papel
  } catch { /* sem ajuste salvo */ }
  watch([tamanho, papel], () => { try { localStorage.setItem('cantuaria-leitura', JSON.stringify({ tamanho: tamanho.value, papel: papel.value })) } catch { /* navegação privada */ } })
  marcas = indice.value.map((s) => document.getElementById(s.id)).filter((x): x is HTMLElement => !!x)
  window.addEventListener('scroll', rolar, { passive: true })
  rolar()
})
onUnmounted(() => { window.removeEventListener('scroll', rolar); cancelAnimationFrame(quadro) })

const url = `${SITE_URL}/documento/${obra.value?.slug || slug}`
const descricao = computed(() => cortar(doc.value?.summary, 160) || `Texto completo de ${obra.value?.titulo}, grátis.`)
useSeoMeta({
  title: () => `${obra.value?.titulo} (texto completo) | Projeto Cantuária`,
  ogTitle: () => `${obra.value?.titulo} (texto completo)`,
  description: descricao,
  ogDescription: descricao,
  ogImage: () => (doc.value?.thumbnail_url?.startsWith('http') ? doc.value.thumbnail_url : `${SITE_URL}/og-image.jpg`),
  ogType: 'article',
  twitterCard: 'summary_large_image',
  robots: () => (texto.value ? 'index, follow' : 'noindex, follow')
})
useHead(() => (obra.value
  ? {
      link: texto.value ? [{ rel: 'alternate', type: 'text/markdown', href: `${url}/texto.md`, title: 'Texto integral em Markdown' }] : [],
      script: [{
        type: 'application/ld+json',
        key: 'ld-texto',
        innerHTML: JSON.stringify({
          '@context': 'https://schema.org',
          '@graph': [
            { '@type': 'BreadcrumbList', itemListElement: [{ '@type': 'ListItem', position: 1, name: 'Acervo', item: `${SITE_URL}/biblioteca` }, { '@type': 'ListItem', position: 2, name: obra.value.titulo, item: url }, { '@type': 'ListItem', position: 3, name: 'Texto completo', item: `${url}/texto` }] },
            { '@type': 'WebPage', '@id': `${url}/texto`, name: `${obra.value.titulo} (texto completo)`, inLanguage: codigoDoIdioma(obra.value.idioma), isPartOf: { '@id': `${SITE_URL}/#site` }, about: { '@id': `${url}#obra` }, description: doc.value?.summary || undefined }
          ]
        }).replace(/</g, '\\u003c')
      }]
    }
  : {}))
</script>

<style>
.papel-claro { --f: #fff; --t: #171A2E; --l: #DCE1EA; --d: #1E2C5C; }
.papel-papel { --f: #F3EBDC; --t: #2B1D12; --l: #DDD0B8; --d: #7A1E2E; }
.papel-noite { --f: #171A2E; --t: #E9E8F4; --l: #34325F; --d: #D9A94E; }
.leitura { background: var(--f); color: var(--t); min-height: 100dvh; transition: background .25s, color .25s; }
.leitura .chip { background: transparent; color: inherit; border-color: currentColor; }
.leitura .chip[aria-expanded=true] { background: var(--t); color: var(--f); }
.leitura-topo { position: sticky; top: 0; z-index: 8; background: var(--f); }
.leitura-topo > .faixa:first-child { display: flex; align-items: center; justify-content: space-between; gap: 12px; min-height: 66px; }
.leitura-topo > .faixa:first-child > div { display: flex; gap: 8px; }
.voltar { display: inline-flex; align-items: center; gap: 10px; min-height: 48px; font-weight: 700; }
.botao-indice { display: none; }
.progresso { height: 5px; background: var(--l); }
.progresso div { height: 5px; background: var(--d); transform-origin: left; }
.ajustes-lugar { position: relative; }
.ajustes { position: absolute; right: clamp(20px, 4vw, 48px); top: 10px; width: min(330px, calc(100% - 40px)); background: var(--f); border: 2px solid var(--t); border-radius: 22px; padding: 18px; display: flex; flex-direction: column; gap: 14px; animation: sobe .2s; }
.ajustes > div { display: flex; align-items: center; justify-content: space-between; gap: 10px; }
.ajustes .chip { flex: 1; justify-content: center; }
.papel { flex: 1; min-height: 52px; border-radius: 14px; border: 1px solid var(--t); background: var(--f); color: var(--t); font-weight: 700; }
.papel[aria-pressed=true] { border: 3px solid var(--d); }
.leitura-corpo { display: grid; grid-template-columns: 260px minmax(0, 1fr); gap: clamp(40px, 7vw, 110px); padding-block: 44px 96px; align-items: start; }
.leitura-corpo.sem-indice { grid-template-columns: minmax(0, 1fr); justify-items: center; }
.indice { position: sticky; top: 96px; max-height: calc(100dvh - 120px); overflow: auto; display: flex; flex-direction: column; gap: 10px; font-size: 16px; overscroll-behavior: contain; }
.indice a { display: flex; align-items: center; min-height: 44px; padding: 6px 0 6px 12px; line-height: 1.3; font-weight: 600; border-left: 3px solid transparent; overflow-wrap: anywhere; }
.indice a[aria-current] { border-color: var(--ouro); }
.indice .n3 a { padding-left: 26px; font-weight: 500; }
.leitura article { font-family: Literata, Georgia, serif; line-height: 1.65; width: 100%; max-width: 35em; min-width: 0; display: flex; flex-direction: column; gap: 1.1em; }
.leitura h1.titulo { font-size: clamp(30px, 3.6vw, 46px); }
.leitura .ui { font-family: 'Hanken Grotesk', sans-serif; font-size: 17px; line-height: 1.5; }
.leitura .autoria { font-size: 18px; }
.leitura article a:not(.btn) { text-decoration: underline; text-underline-offset: 3px; }
.aviso { border-block: 2px solid; padding: 14px 0; font-size: 16px !important; }
.sobre summary { list-style: none; cursor: pointer; display: flex; align-items: center; justify-content: space-between; min-height: 44px; font-weight: 700; }
.sobre summary::-webkit-details-marker { display: none; }
.sobre summary svg { transition: transform .2s; }
.sobre[open] summary svg { transform: rotate(45deg); }
.sobre p { white-space: pre-line; padding-bottom: 10px; }
.prosa > * + * { margin-top: 1.1em; }
.prosa { overflow-wrap: break-word; }
.prosa h2, .prosa h3, .prosa h4, .prosa h5, .prosa h6 { font-family: Baskervville, Georgia, serif; font-weight: 600; line-height: 1.2; padding-top: .6em; scroll-margin-top: 80px; text-wrap: balance; }
.prosa h2 { font-size: 1.6em; }
.prosa h3 { font-size: 1.35em; }
.prosa h4, .prosa h5, .prosa h6 { font-size: 1.12em; }
.prosa ul { list-style: disc; padding-left: 1.2em; }
.prosa ol { list-style: decimal; padding-left: 1.5em; }
.prosa blockquote { border-left: 4px solid var(--ouro); padding-left: 1.1em; font-style: italic; }
.prosa hr { border: 0; border-top: 1px solid var(--l); width: 40%; margin-inline: auto; }
.prosa table { display: block; overflow-x: auto; border-collapse: collapse; font-size: .85em; }
.prosa th, .prosa td { border: 1px solid var(--l); padding: 6px 10px; text-align: left; vertical-align: top; }
.prosa pre { overflow-x: auto; }
.fim { border-top: 2px solid; padding-top: 24px; display: flex; flex-wrap: wrap; gap: 10px; }
.fim .btn { white-space: normal; text-align: center; }
@media (max-width: 820px) {
  .botao-indice { display: inline-flex; }
  .leitura-corpo { grid-template-columns: minmax(0, 1fr); padding-top: 26px; }
  .indice { display: none; }
  .indice.aberto { display: flex; position: fixed; inset: auto 0 0; z-index: 20; background: var(--tinta); color: #fff; border-radius: 26px 26px 0 0; padding: 26px 22px max(28px, env(safe-area-inset-bottom)); max-height: 80dvh; animation: sobe .22s; }
}
</style>
