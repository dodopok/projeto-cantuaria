<template>
  <Teleport to="body">
    <div class="busca-fundo" @keydown.esc="fechar">
      <button type="button" class="busca-fora" aria-label="Fechar a busca" tabindex="-1" @click="fechar" />
      <div ref="painel" class="busca-painel" role="dialog" aria-modal="true" aria-label="Busca no acervo">
        <form class="busca-topo" role="search" @submit.prevent="enviar">
          <UiIcone nome="lupa" :tamanho="22" />
          <input ref="campo" v-model="texto" type="search" autocomplete="off" autocapitalize="off" enterkeyhint="search" maxlength="120" aria-label="Buscar por título, autor, tema ou ano" placeholder="Título, autor, tema ou ano" @keydown.down.prevent="mover(1)" @keydown.up.prevent="mover(-1)">
          <button type="button" class="redondo" aria-label="Fechar" @click="fechar"><UiIcone nome="fecha" :tamanho="18" /></button>
        </form>

        <div class="busca-corpo" aria-live="polite">
          <div v-if="!tem" class="busca-inicio">
            <div v-if="recentes.length">
              <strong>Você buscou há pouco</strong>
              <div class="fichas"><button v-for="r in recentes" :key="r" type="button" class="chip" @click="usar(r)">{{ r }}</button></div>
            </div>
            <div>
              <strong>Experimente escrever assim</strong>
              <div class="fichas"><button v-for="r in EXEMPLOS" :key="r" type="button" class="chip" @click="usar(r)">{{ r }}</button></div>
            </div>
            <div>
              <strong>Ou vá direto a um tema</strong>
              <div class="busca-temas"><NuxtLink v-for="(t, i) in TEMAS" :key="t.slug" :to="temaUrl(i)"><span><TemaIcone :tema="i" /></span>{{ t.nome }}</NuxtLink></div>
            </div>
          </div>

          <p v-else-if="erro" class="busca-aviso">A busca está fora do ar por um instante. <button type="button" class="ligacao" @click="carregar">Tentar de novo</button></p>
          <p v-else-if="!lista" class="busca-aviso">Abrindo o acervo…</p>

          <div v-else class="busca-resultados">
            <p v-if="r.entendi.length" class="entendi">Entendi: <strong v-for="e in r.entendi" :key="e">{{ e }}</strong><button type="button" class="ligacao" @click="literal = true">Buscar só as palavras</button></p>
            <p v-if="r.aproximado" class="busca-aviso">Não achei essa grafia. Estas são as mais parecidas:</p>

            <NuxtLink v-for="(a, i) in atalhos" :key="a.para" class="resultado" :to="a.para" :style="{ animationDelay: `${i * 25}ms` }" @click="lembrar">
              <span class="resultado-icone"><TemaIcone v-if="a.tema !== undefined" :tema="a.tema" /><span v-else class="iniciais">{{ a.iniciais }}</span></span>
              <span class="resultado-texto"><strong>{{ a.nome }}</strong><span>{{ a.linha }}</span></span>
            </NuxtLink>

            <div v-for="(o, i) in primeiras" :key="o.slug" class="resultado" :class="{ marcado: marcado === i + 1 }" :style="{ animationDelay: `${(i + atalhos.length) * 25}ms` }">
              <NuxtLink class="resultado-obra" :to="`/documento/${o.slug}`" @click="lembrar">
                <span class="resultado-icone"><TemaIcone :tema="o.tema" /></span>
                <span class="resultado-texto"><strong>{{ o.antes }}<mark v-if="o.meio">{{ o.meio }}</mark>{{ o.depois }}</strong><span>{{ o.linha }}</span></span>
              </NuxtLink>
              <a v-if="o.pdf" class="acao" :href="o.pdf" target="_blank" rel="noopener" :aria-label="`Abrir o PDF de ${o.titulo}`" @click="lembrar">PDF</a>
            </div>

            <div v-if="!r.obras.length && !atalhos.length" class="busca-nada">
              <strong>Nenhum título ou autor com essas palavras</strong>
              <span>Elas podem estar dentro do texto de alguma obra.</span>
              <button type="button" class="btn btn-tinta" @click="enviar">Procurar dentro dos textos</button>
            </div>
          </div>
        </div>

        <div v-if="tem && r.obras.length" class="busca-pe"><button type="button" class="btn btn-tinta" @click="enviar">{{ r.obras.length === 1 ? 'Ver a obra no acervo' : `Ver as ${r.obras.length} obras no acervo` }}</button></div>
      </div>
    </div>
  </Teleport>
</template>

<script setup lang="ts">
const EXEMPLOS = ['jornal 1894', 'livro de oração em português', 'Takatsu', 'artigo século XXI']
const RECENTES = 'cantuaria-buscas'

const { aberta, inicio } = useBusca()
const campo = ref<HTMLInputElement | null>(null)
const painel = ref<HTMLElement | null>(null)
const texto = ref(inicio.value)
const literal = ref(false)
const marcado = ref(0)
const recentes = ref<string[]>([])
const lista = shallowRef<Obra[] | null>(null)
const erro = ref(false)

const carregar = async () => {
  erro.value = false
  try { lista.value = await carregarIndice() } catch { erro.value = true }
}

const frase = computed(() => texto.value.trim())
const tem = computed(() => frase.value.length > 1)
const r = computed(() => tem.value && lista.value ? buscar(lista.value, frase.value, literal.value) : { obras: [], entendi: [], aproximado: false, palavras: [] })
watch(texto, () => { literal.value = false; marcado.value = 0 })

const autores = computed(() => autoresDoAcervo(lista.value || []))
const porTema = computed(() => TEMAS.map((_t, i) => (lista.value || []).filter((o) => o.tema === i).length))

// Tema e autor que batem com o que foi escrito aparecem antes das obras
const atalhos = computed(() => {
  const n = semAcento(frase.value)
  if (n.length < 3 || literal.value) return []
  const temas = TEMAS.map((t, i) => ({ t, i })).filter(({ t }) => semAcento(t.nome).split(' ').some((p) => p.startsWith(n))).slice(0, 1)
    .map(({ t, i }) => ({ nome: t.nome, linha: `Tema com ${obras(porTema.value[i]!)}`, para: temaUrl(i), tema: i as number | undefined, iniciais: '' }))
  const nomes = autores.value.filter((a) => a.obras > 1 && ` ${semAcento(a.nome)}`.includes(` ${n}`)).sort((a, b) => b.obras - a.obras).slice(0, 2)
    .map((a) => ({ nome: a.nome, linha: `Autor de ${obras(a.obras)} no acervo`, para: `/autores/${a.slug}`, tema: undefined, iniciais: iniciaisDe(a.nome) }))
  return [...temas, ...nomes]
})

const primeiras = computed(() => r.value.obras.slice(0, 7).map((o) => {
  const t = semAcento(o.titulo)
  const palavra = t.length === o.titulo.length ? r.value.palavras.find((p) => t.includes(p)) : undefined
  const i = palavra ? t.indexOf(palavra) : -1
  return {
    ...o,
    antes: i < 0 ? o.titulo : o.titulo.slice(0, i),
    meio: i < 0 ? '' : o.titulo.slice(i, i + palavra!.length),
    depois: i < 0 ? '' : o.titulo.slice(i + palavra!.length),
    linha: [tipoNome(o.tipo), linhaDaObra(o)].join(', ')
  }
}))

const mover = (passo: number) => { marcado.value = Math.max(0, Math.min(primeiras.value.length, marcado.value + passo)) }
const usar = (t: string) => { texto.value = t; campo.value?.focus() }

const lembrar = () => {
  if (!tem.value) return
  recentes.value = [frase.value, ...recentes.value.filter((x) => x !== frase.value)].slice(0, 4)
  try { localStorage.setItem(RECENTES, JSON.stringify(recentes.value)) } catch { /* navegação privada */ }
}

const enviar = () => {
  if (!tem.value) return
  lembrar()
  const obra = marcado.value ? primeiras.value[marcado.value - 1] : null
  aberta.value = false
  navigateTo(obra ? `/documento/${obra.slug}` : { path: '/biblioteca', query: { q: frase.value, ...(literal.value ? { literal: '1' } : {}) } })
}

const fechar = () => { aberta.value = false }

let antes: HTMLElement | null = null
const prender = (e: FocusEvent) => { if (painel.value && !painel.value.contains(e.target as Node)) campo.value?.focus() }
onMounted(() => {
  antes = document.activeElement as HTMLElement | null
  document.documentElement.style.overflow = 'hidden'
  document.addEventListener('focusin', prender)
  try { recentes.value = JSON.parse(localStorage.getItem(RECENTES) || '[]') } catch { recentes.value = [] }
  carregar()
  nextTick(() => campo.value?.focus())
})
onUnmounted(() => {
  document.documentElement.style.overflow = ''
  document.removeEventListener('focusin', prender)
  antes?.focus?.()
})
</script>

<style>
.busca-fundo { position: fixed; inset: 0; z-index: 70; display: flex; justify-content: center; align-items: flex-start; padding: 64px 20px 20px; background: rgba(23, 26, 46, .55); color: var(--tinta); animation: aparece .16s; }
.busca-fora { position: absolute; inset: 0; cursor: default; }
.busca-painel { position: relative; width: min(720px, 100%); max-height: min(720px, calc(100dvh - 100px)); background: #fff; border-radius: 22px; overflow: hidden; display: flex; flex-direction: column; animation: sobe .24s var(--mola); }
.busca-topo { display: flex; align-items: center; gap: 10px; padding: 12px 12px 12px 20px; border-bottom: 1px solid var(--linha); color: var(--azul); }
.busca-topo > svg { flex: none; }
.busca-topo input { flex: 1; min-width: 0; font-size: 20px; color: var(--tinta); height: 48px; background: none; }
.busca-topo input:focus-visible { outline: 0; box-shadow: none; }
.busca-topo input::placeholder { color: #5D6076; opacity: 1; }
.busca-topo input::-webkit-search-cancel-button { display: none; }
.busca-corpo { overflow: auto; flex: 1; min-height: 0; overscroll-behavior: contain; }
.busca-inicio { display: flex; flex-direction: column; gap: 22px; padding: 18px 20px 24px; }
.fichas { display: flex; flex-wrap: wrap; gap: 8px; padding-top: 10px; }
.busca-temas { display: grid; grid-template-columns: repeat(auto-fill, minmax(210px, 1fr)); gap: 4px 12px; padding-top: 8px; }
.busca-temas a { display: flex; align-items: center; gap: 12px; min-height: 54px; font-weight: 600; line-height: 1.2; }
.busca-temas a > span { flex: 0 0 40px; }
.busca-resultados { padding: 10px 10px 12px; }
.busca-aviso { padding: 12px 20px; }
.busca-resultados .busca-aviso { padding: 4px 10px 10px; font-size: 15px; }
.entendi { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; padding: 4px 10px 10px; font-size: 15px; }
.entendi strong { background: var(--nevoa); border-radius: 14px; padding: 4px 12px; }
.entendi button { min-height: 36px; }
.resultado { display: flex; align-items: center; gap: 14px; padding: 6px 10px; border-radius: 14px; animation: sobe .26s both; }
.resultado:hover, .resultado.marcado { background: var(--nevoa); }
.resultado-obra { flex: 1; min-width: 0; display: flex; align-items: center; gap: 14px; min-height: 56px; }
.resultado > a.resultado-obra + .acao { padding: 0 14px; flex: none; }
.resultado-icone { flex: 0 0 44px; }
.resultado-texto { min-width: 0; display: flex; flex-direction: column; line-height: 1.28; }
.resultado-texto strong { font-weight: 600; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
.resultado-texto > span { font-size: 15px; color: var(--cinza); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.resultado mark { background: #F1DDB3; color: inherit; border-radius: 3px; }
.iniciais { width: 44px; height: 44px; border-radius: 22px; background: var(--azul); color: #fff; display: grid; place-items: center; font-weight: 700; font-size: 15px; }
.busca-nada { padding: 22px 12px; display: flex; flex-direction: column; gap: 10px; align-items: flex-start; }
.busca-pe { border-top: 1px solid var(--linha); padding: 12px 12px max(12px, env(safe-area-inset-bottom)); }
.busca-pe .btn { width: 100%; }
@media (max-width: 820px) {
  .busca-fundo { padding: 0; background: #fff; }
  .busca-painel { border-radius: 0; max-height: none; height: 100%; }
  .busca-temas { grid-template-columns: 1fr 1fr; }
  .busca-temas a { font-size: 15px; gap: 9px; }
}
</style>
