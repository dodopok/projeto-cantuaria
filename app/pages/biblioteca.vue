<template>
  <NuxtLayout>
    <div class="faixa acervo">
      <h1 class="titulo t2">{{ f.tema >= 0 ? TEMAS[f.tema]!.nome : 'Acervo' }}</h1>

      <form class="linha-busca" role="search" action="/biblioteca" @submit.prevent="aplicar({ q: texto.trim() })">
        <div class="caixa-busca">
          <label for="q" class="escondido">Buscar por título, autor, tema ou ano</label>
          <UiIcone nome="lupa" :tamanho="22" />
          <input id="q" v-model="texto" class="campo" name="q" type="search" autocomplete="off" enterkeyhint="search" maxlength="120" placeholder="Título, autor, tema">
        </div>
        <button type="button" class="btn btn-tinta so-celular" :aria-expanded="filtros" @click="filtros = true">Filtros{{ quantos ? ` (${quantos})` : '' }}</button>
      </form>

      <div class="trilho tipos" role="group" aria-label="Tipo de obra">
        <button type="button" class="chip" :aria-pressed="!f.tipos.length" @click="aplicar({ tipos: [] })">Tudo <span>{{ r.porTipo[''] }}</span></button>
        <button v-for="t in TIPOS" :key="t.slug" type="button" class="chip" :aria-pressed="f.tipos.includes(t.slug)" @click="aplicar({ tipos: f.tipos.length === 1 && f.tipos[0] === t.slug ? [] : [t.slug] })">{{ t.varios }} <span>{{ r.porTipo[t.slug] || 0 }}</span></button>
      </div>

      <div class="colunas">
        <section aria-label="Filtros" class="filtros" :class="{ aberto: filtros }">
          <div class="so-celular filtros-topo"><h2 class="titulo t3">Filtros</h2><button type="button" class="chip" @click="filtros = false">Fechar</button></div>
          <fieldset>
            <legend>Tema</legend>
            <button v-for="(t, i) in TEMAS" :key="t.slug" type="button" class="filtro-tema" :aria-pressed="f.tema === i" :style="f.tema === i ? { background: t.fundo, color: t.tinta } : undefined" @click="aplicar({ tema: f.tema === i ? -1 : i })">
              <span><TemaIcone :tema="i" /></span><span>{{ t.nome }}</span><span>{{ r.porTema[i] }}</span>
            </button>
          </fieldset>
          <div><label for="sec">Época</label><select id="sec" class="campo" :value="f.seculo" @change="aplicar({ seculo: valor($event) })"><option value="">Qualquer época</option><option v-for="s in SECULOS.slice(2)" :key="s.slug" :value="s.slug">{{ s.nome }}</option></select></div>
          <div><label for="idi">Idioma</label><select id="idi" class="campo" :value="f.idioma" @change="aplicar({ idioma: valor($event) })"><option value="">Todos</option><option v-for="i in IDIOMAS" :key="i">{{ i }}</option></select></div>
          <label class="marcar"><input type="checkbox" :checked="f.texto" @change="aplicar({ texto: !f.texto })">Só com texto para ler</label>
          <button type="button" class="btn btn-tinta so-celular" @click="filtros = false">Ver {{ obras(r.total) }}</button>
        </section>

        <section aria-label="Resultados" class="resultados">
          <div class="resultados-topo">
            <p aria-live="polite">{{ obras(r.total) }}</p>
            <div><label for="ord" class="escondido">Ordenar</label><select id="ord" class="campo" :value="f.ordem" @change="aplicar({ ordem: valor($event) })"><option value="">{{ f.q ? 'Mais relevantes' : 'Chegaram há pouco' }}</option><option value="newest">Mais novas</option><option value="oldest">Mais antigas</option><option value="alpha">De A a Z</option><option value="popular">Mais lidas</option></select></div>
          </div>

          <p v-if="r.entendi.length">Entendi: {{ r.entendi.join(', ') }}. <button type="button" class="ligacao" @click="aplicar({ literal: true })">Buscar só as palavras</button></p>
          <p v-else-if="r.aproximado">Não achei essa grafia. Estas são as mais parecidas.</p>

          <div v-if="ativos.length" class="ativos">
            <button v-for="c in ativos" :key="c.nome" type="button" class="chip" :aria-label="`Tirar filtro ${c.nome}`" @click="aplicar(c.sem)">{{ c.nome }}<UiIcone nome="fecha" :tamanho="14" /></button>
            <button type="button" class="limpar ligacao" @click="limpar">Limpar tudo</button>
          </div>

          <div v-if="!r.total" class="painel">
            <h2 class="titulo t3">{{ f.q ? 'Nenhum título ou autor assim' : 'Nenhuma obra assim no acervo' }}</h2>
            <p>{{ noTexto.length ? 'Mas as palavras aparecem dentro destas obras.' : 'Tire um filtro ou busque só uma palavra.' }}</p>
            <button type="button" class="btn btn-tinta" @click="limpar">Ver todo o acervo</button>
          </div>

          <div v-else class="grade" :class="{ mudando: pending }"><ObraCartao v-for="o in r.obras" :key="o.slug" :obra="o" nivel="h2" /></div>

          <nav v-if="r.paginas > 1" aria-label="Páginas" class="paginas">
            <NuxtLink v-if="r.pagina > 1" class="chip" :to="pagina(r.pagina - 1)" rel="prev">Anterior</NuxtLink>
            <template v-for="(p, i) in numeros" :key="p">
              <span v-if="i && p - numeros[i - 1]! > 1" aria-hidden="true">…</span>
              <NuxtLink class="chip" :to="pagina(p)" :aria-current="p === r.pagina ? 'page' : 'false'" :aria-label="`Página ${p}`">{{ p }}</NuxtLink>
            </template>
            <NuxtLink v-if="r.pagina < r.paginas" class="chip" :to="pagina(r.pagina + 1)" rel="next">Próxima</NuxtLink>
          </nav>

          <section v-if="noTexto.length" class="no-texto">
            <h2 class="titulo t3">“{{ f.q }}” dentro do texto</h2>
            <p>Estas obras não têm as palavras no título, mas falam delas.</p>
            <div class="grade"><ObraCartao v-for="o in noTexto.slice(0, mostrarTexto)" :key="o.slug" :obra="o" /></div>
            <button v-if="noTexto.length > mostrarTexto" type="button" class="btn btn-linha" @click="mostrarTexto += 24">Mostrar mais {{ Math.min(24, noTexto.length - mostrarTexto) }}</button>
          </section>
        </section>
      </div>
    </div>
  </NuxtLayout>
</template>

<script setup lang="ts">
import { watchDebounced } from '@vueuse/core'

const route = useRoute()
const f = computed(() => filtrosDoEndereco(route.query))
const texto = ref(f.value.q)
const filtros = ref(false)
const mostrarTexto = ref(12)
const chave = computed(() => `acervo-${JSON.stringify(enderecoDosFiltros(f.value))}`)

// A primeira página sai pronta do servidor; depois, filtros e busca respondem no próprio navegador
const { data, error, pending } = await useAsyncData(chave, async () => consultar(await carregarIndice(), f.value))
if (error.value) throw falhaDaPagina(error.value, '')
const vazio: PaginaDoAcervo = { obras: [], total: 0, paginas: 1, pagina: 1, porTipo: { '': 0 }, porTema: TEMAS.map(() => 0), entendi: [], aproximado: false }
const ultimo = shallowRef<PaginaDoAcervo>(data.value || vazio)
watch(data, (d) => { if (d) ultimo.value = d })
const r = computed(() => data.value || ultimo.value)

// Palavras que só aparecem dentro dos textos
const { data: dentro } = await useAsyncData(() => `texto-${f.value.q}`, async () => {
  if (f.value.q.length < 3) return []
  const { slugs } = await $fetch('/api/busca-texto', { query: { q: f.value.q } }).catch(() => ({ slugs: [] as string[] }))
  const lista = await carregarIndice()
  const achadas = new Set(buscar(lista, f.value.q, f.value.literal).obras.map((o) => o.slug))
  const tem = new Set(slugs)
  return lista.filter((o) => tem.has(o.slug) && !achadas.has(o.slug)).slice(0, 60)
})
const noTexto = computed(() => (dentro.value || []).filter((o) =>
  (!f.value.tipos.length || f.value.tipos.includes(o.tipo)) && (f.value.tema < 0 || o.tema === f.value.tema) &&
  (!f.value.idioma || o.idioma === f.value.idioma) && (!f.value.seculo || String(seculoDe(o.ano) || 'sem-data') === f.value.seculo) && r.value.pagina === 1))

const aplicar = (muda: Partial<Filtros>) => navigateTo({ path: '/biblioteca', query: enderecoDosFiltros({ ...f.value, literal: false, pagina: 1, ...muda }) }, { replace: true })
const limpar = () => { texto.value = ''; filtros.value = false; return navigateTo('/biblioteca', { replace: true }) }
const pagina = (p: number) => ({ path: '/biblioteca', query: enderecoDosFiltros({ ...f.value, pagina: p }) })
const valor = (e: Event) => (e.target as HTMLSelectElement).value

watchDebounced(texto, (t) => { if (t.trim() !== f.value.q) aplicar({ q: t.trim() }) }, { debounce: 220 })
watch(() => f.value.q, (q) => { mostrarTexto.value = 12; if (q !== texto.value.trim()) texto.value = q })
watch(filtros, (a) => { document.documentElement.style.overflow = a ? 'hidden' : '' })
onUnmounted(() => { if (filtros.value) document.documentElement.style.overflow = '' })

const ativos = computed(() => {
  const v = f.value
  const c: { nome: string, sem: Partial<Filtros> }[] = []
  if (v.q) c.push({ nome: `“${v.q}”`, sem: { q: '' } })
  for (const t of v.tipos) c.push({ nome: tipoNome(t), sem: { tipos: v.tipos.filter((x) => x !== t) } })
  if (v.tema >= 0) c.push({ nome: TEMAS[v.tema]!.nome, sem: { tema: -1 } })
  if (v.categoria) c.push({ nome: v.categoria.replace(/-/g, ' ').replace(/,/g, ', '), sem: { categoria: '' } })
  if (v.seculo) c.push({ nome: SECULOS.find((s) => s.slug === v.seculo)!.nome, sem: { seculo: '' } })
  if (v.idioma) c.push({ nome: v.idioma, sem: { idioma: '' } })
  if (v.texto) c.push({ nome: 'Com texto', sem: { texto: false } })
  return c
})
const quantos = computed(() => ativos.value.length - (f.value.q ? 1 : 0) - f.value.tipos.length)
const numeros = computed(() => Array.from({ length: r.value.paginas }, (_, i) => i + 1).filter((p) => p === 1 || p === r.value.paginas || Math.abs(p - r.value.pagina) < 2))

// Só a lista pura e suas páginas entram nos buscadores; combinações de filtro, não
const filtrada = computed(() => ativos.value.length > 0 || !!f.value.ordem)
useHead({
  link: [{ rel: 'canonical', href: () => `${SITE_URL}/biblioteca${!filtrada.value && r.value.pagina > 1 ? `?pagina=${r.value.pagina}` : ''}` }]
})
useSeoMeta({
  title: () => `${f.value.q ? `“${f.value.q}” no acervo` : 'Acervo'}${r.value.pagina > 1 ? `, página ${r.value.pagina}` : ''} | Projeto Cantuária`,
  ogTitle: 'Acervo | Projeto Cantuária',
  description: () => `${obras(r.value.total)} anglicanas em português para abrir em PDF ou ler na tela, de graça. Busque por título, autor, tema, época ou idioma.`,
  ogDescription: 'Livros, Livros de Oração, artigos, jornais e documentos anglicanos, grátis e sem cadastro.',
  robots: () => (filtrada.value ? 'noindex, follow' : 'index, follow'),
  twitterCard: 'summary_large_image'
})
</script>

<style scoped>
.acervo { padding-block: 24px 88px; display: flex; flex-direction: column; gap: 22px; }
.linha-busca { background: #fff; padding-block: 8px; display: flex; gap: 10px; }
.linha-busca .btn { min-height: 58px; border-radius: 29px; padding: 0 20px; }
.caixa-busca { flex: 1; min-width: 0; position: relative; }
.caixa-busca .campo { border-radius: 28px; height: 58px; padding-left: 54px; font-size: 18px; }
.caixa-busca svg { position: absolute; left: 20px; top: 18px; pointer-events: none; }
.tipos { gap: 8px; padding: 3px; }
.tipos span { font-weight: 500; }
.colunas { display: grid; grid-template-columns: 270px minmax(0, 1fr); gap: 48px; align-items: start; }
.filtros { display: flex; flex-direction: column; gap: 26px; }
.filtros-topo { justify-content: space-between; align-items: center; }
fieldset { min-width: 0; display: flex; flex-direction: column; }
legend, .filtros label:not(.marcar) { font-weight: 700; padding-bottom: 8px; display: block; }
.filtro-tema { display: flex; align-items: center; gap: 12px; min-height: 46px; padding: 4px 12px 4px 5px; border-radius: 23px; font-size: 16px; font-weight: 600; text-align: left; line-height: 1.2; transition: background .2s, color .2s; }
.filtro-tema[aria-pressed=false]:hover { background: var(--nevoa); }
.filtro-tema span:first-child { flex: 0 0 36px; }
.filtro-tema span:nth-child(2) { flex: 1; }
.filtro-tema span:last-child { font-weight: 500; }
.marcar { display: flex; align-items: center; gap: 12px; min-height: 44px; font-weight: 600; cursor: pointer; }
.marcar input { width: 22px; height: 22px; accent-color: var(--azul); }
.resultados { min-width: 0; display: flex; flex-direction: column; gap: 24px; }
.resultados .grade { grid-template-columns: repeat(auto-fill, minmax(150px, 1fr)); transition: opacity .15s; }
.resultados .mudando { opacity: .6; }
.resultados-topo { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 10px 20px; }
.resultados-topo p { font-size: 20px; font-weight: 700; }
.resultados-topo .campo { height: 46px; width: auto; border-radius: 23px; }
.ativos { display: flex; flex-wrap: wrap; gap: 8px; }
.ativos .chip { background: var(--nevoa); }
.limpar { padding: 0 10px; min-height: 44px; font-weight: 600; }
.paginas { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; padding-top: 12px; }
.paginas .chip { min-width: 48px; min-height: 48px; justify-content: center; border-radius: 24px; }
.no-texto { border-top: 1.5px solid var(--linha-forte); padding-top: 32px; display: flex; flex-direction: column; gap: 16px; align-items: flex-start; }
.no-texto .grade { width: 100%; padding-top: 8px; }
@media (max-width: 820px) {
  .colunas { grid-template-columns: minmax(0, 1fr); }
  .resultados .grade { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .linha-busca { position: sticky; top: 0; z-index: 8; margin-block: -8px; }
  .tipos { margin-inline: -20px; padding-inline: 20px; }
  .filtros { display: none; }
  .filtros.aberto { display: flex; position: fixed; inset: 0; z-index: 50; background: #fff; overflow: auto; padding: 20px 20px 32px; animation: aparece .18s; }
}
</style>
