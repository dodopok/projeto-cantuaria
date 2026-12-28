<template>
  <header class="topo">
    <div class="faixa topo-linha">
      <NuxtLink to="/" class="marca" aria-label="Projeto Cantuária, início">
        <SimboloCantuaria :tamanho="38" /><span>Cantuária</span>
      </NuxtLink>
      <nav aria-label="Principal" class="navegacao">
        <NuxtLink v-for="i in ITENS" :key="i.para" :to="i.para">{{ i.nome }}</NuxtLink>
      </nav>
      <div class="topo-botoes">
        <button type="button" class="botao-busca" aria-label="Buscar no acervo" @click="abrir()"><UiIcone nome="lupa" :tamanho="22" /><span>Buscar</span><kbd>/</kbd></button>
        <button type="button" class="redondo botao-menu" :aria-expanded="menu" aria-label="Menu" @click="menu = true"><UiIcone nome="menu" :tamanho="22" /></button>
      </div>
    </div>
  </header>
  <Teleport to="body">
    <div v-if="menu" class="menu" role="dialog" aria-modal="true" aria-label="Menu" @keydown.esc="menu = false">
      <div class="menu-topo"><strong class="titulo t3">Menu</strong><button ref="fechar" type="button" class="redondo" aria-label="Fechar o menu" @click="menu = false"><UiIcone nome="fecha" /></button></div>
      <nav aria-label="Menu">
        <NuxtLink v-for="i in MENU" :key="i.para" :to="i.para" @click="menu = false">{{ i.nome }}<UiIcone nome="seta" /></NuxtLink>
      </nav>
      <p>Tudo aqui é gratuito e sem cadastro.</p>
    </div>
  </Teleport>
</template>

<script setup lang="ts">
const ITENS = [
  { nome: 'Acervo', para: '/biblioteca' },
  { nome: 'Temas', para: '/temas' },
  { nome: 'Livros de Oração', para: temaUrl(TEMA_LITURGIA) },
  { nome: 'O Estandarte', para: '/publicacao/estandarte-cristao' },
  { nome: 'Autores', para: '/autores' }
]
const MENU = [{ nome: 'Início', para: '/' }, ...ITENS, { nome: 'Vídeos', para: '/videos' }, { nome: 'Obras guardadas', para: '/guardadas' }, { nome: 'Enviar uma obra', para: '/contribuir' }]

const { abrir } = useBusca()
const menu = ref(false)
const fechar = ref<HTMLButtonElement | null>(null)
const route = useRoute()
watch(() => route.fullPath, () => { menu.value = false })
watch(menu, async (m) => {
  document.documentElement.style.overflow = m ? 'hidden' : ''
  if (m) { await nextTick(); fechar.value?.focus() }
})
onUnmounted(() => { if (menu.value) document.documentElement.style.overflow = '' })
</script>

<style>
.topo { background: #fff; border-bottom: 1px solid var(--linha); color: var(--tinta); }
.topo-linha { display: flex; align-items: center; justify-content: space-between; gap: 20px; min-height: 72px; }
.marca { display: inline-flex; flex: none; align-items: center; gap: 11px; min-height: 48px; color: var(--azul); }
.marca span { font-family: Baskervville, Georgia, serif; font-size: 27px; font-weight: 600; letter-spacing: -.01em; line-height: 1.1; padding-top: 3px; white-space: nowrap; }
.marca svg { transition: transform .7s cubic-bezier(.2, .7, .2, 1); }
.marca:hover svg { transform: rotate(90deg); }
.navegacao { display: flex; align-items: center; gap: clamp(16px, 2vw, 30px); }
.navegacao a { position: relative; font-weight: 600; min-height: 44px; display: inline-flex; align-items: center; white-space: nowrap; }
.navegacao a::after { content: ""; position: absolute; left: 0; right: 0; bottom: 7px; height: 2px; background: var(--ouro-escuro); transform: scaleX(0); transform-origin: left; transition: transform .25s; }
.navegacao a:hover::after, .navegacao a[aria-current=page]::after { transform: scaleX(1); }
.navegacao a:hover { color: var(--azul); }
.topo-botoes { display: flex; gap: 8px; flex: none; }
.botao-busca { display: inline-flex; align-items: center; gap: 9px; min-height: 46px; padding: 0 14px 0 16px; border-radius: 23px; border: 1.5px solid var(--tinta); font-weight: 600; white-space: nowrap; transition: background .2s, transform .15s; }
.botao-busca:hover { background: var(--nevoa); }
.botao-busca:active { transform: scale(.96); }
.botao-busca kbd { font: 600 13px/1 'Hanken Grotesk', sans-serif; border: 1px solid #A9AFC0; border-radius: 5px; padding: 4px 7px; }
.redondo { display: inline-flex; flex: none; width: 46px; height: 46px; border-radius: 23px; background: var(--nevoa); color: var(--tinta); align-items: center; justify-content: center; transition: transform .15s; }
.redondo:active { transform: scale(.92); }
.botao-menu { display: none; }
.menu { position: fixed; inset: 0; z-index: 60; background: #fff; color: var(--tinta); padding: 8px 20px 32px; overflow: auto; animation: aparece .18s; }
.menu-topo { display: flex; justify-content: space-between; align-items: center; min-height: 56px; }
.menu nav a { display: flex; justify-content: space-between; align-items: center; min-height: 60px; border-bottom: 1px solid var(--linha); font-size: 21px; font-weight: 600; }
.menu p { padding-top: 20px; color: var(--cinza); }
@media (max-width: 1060px) { .navegacao { display: none; } .botao-menu { display: inline-flex; } }
@media (max-width: 820px) {
  .topo-linha { min-height: 64px; }
  .botao-busca { width: 46px; padding: 0; justify-content: center; border: 0; background: var(--nevoa); }
  .botao-busca span, .botao-busca kbd { display: none; }
}
</style>
