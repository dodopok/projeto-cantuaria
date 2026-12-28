<template>
  <nav aria-label="Atalhos" class="barra so-celular">
    <template v-for="i in ITENS" :key="i.nome">
      <button v-if="!i.para" type="button" class="barra-item buscar" @click="abrir()"><span><UiIcone :nome="i.icone" :tamanho="23" /></span>{{ i.nome }}</button>
      <NuxtLink v-else :to="i.para" class="barra-item" :class="{ aqui: i.para === '/' ? route.path === '/' : route.path.startsWith(i.para) }"><span><UiIcone :nome="i.icone" :tamanho="23" /></span>{{ i.nome }}</NuxtLink>
    </template>
  </nav>
</template>

<script setup lang="ts">
const ITENS = [
  { nome: 'Início', para: '/', icone: 'casa' },
  { nome: 'Temas', para: '/temas', icone: 'temas' },
  { nome: 'Buscar', para: '', icone: 'lupa' },
  { nome: 'Autores', para: '/autores', icone: 'pessoa' },
  { nome: 'Guardadas', para: '/guardadas', icone: 'marcador' }
] as const
const route = useRoute()
const { abrir } = useBusca()
</script>

<style>
.barra { position: sticky; bottom: 0; z-index: 40; background: #fff; border-top: 1px solid #C9CFDB; justify-content: space-around; align-items: end; padding: 4px 6px max(6px, env(safe-area-inset-bottom)); }
.barra-item { flex: 1; min-width: 0; min-height: 56px; display: flex; flex-direction: column; align-items: center; justify-content: end; gap: 2px; font-size: 13px; line-height: 1.4; font-weight: 600; color: var(--cinza); }
.barra-item > span { width: 56px; height: 34px; border-radius: 17px; display: grid; place-items: center; transition: transform .15s, background .2s; }
.barra-item:active > span { transform: scale(.88); }
.barra-item.aqui { color: var(--azul); }
.barra-item.aqui > span { background: #E3E8F1; }
.barra-item.buscar > span { background: var(--ouro); color: var(--tinta); }
</style>
