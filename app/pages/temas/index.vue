<template>
  <NuxtLayout>
    <div class="faixa pagina">
      <div class="entrada"><h1 class="titulo t1">Temas</h1><p>Toque em um tema para ver as obras. O mesmo ícone aparece na capa de cada uma.</p></div>
      <div class="lista">
        <NuxtLink v-for="(t, i) in TEMAS" :key="t.slug" class="cartaz" :to="temaUrl(i)" :style="{ background: t.fundo, color: t.tinta }">
          <span class="figura"><TemaIcone :tema="i" /></span>
          <span class="dizer"><h2 class="titulo t3">{{ t.nome }}</h2><span>{{ t.resumo }}</span><strong v-if="n">{{ obras(n[i]!) }}</strong></span>
        </NuxtLink>
      </div>
    </div>
  </NuxtLayout>
</template>

<script setup lang="ts">
const { data: n, error } = await useAsyncData('temas', async () => {
  const l = await carregarIndice()
  return TEMAS.map((_t, i) => l.filter((o) => o.tema === i).length)
})
if (error.value) throw falhaDaPagina(error.value, '')
useSeoMeta({
  title: 'Temas do acervo anglicano | Projeto Cantuária',
  ogTitle: 'Temas do acervo anglicano | Projeto Cantuária',
  description: 'Liturgia, história da Igreja, anglicanismo no Brasil, teologia, periódicos e mais: os 11 temas da biblioteca anglicana em português, com todas as obras grátis.',
  ogDescription: 'Os 11 temas da biblioteca anglicana em português, com todas as obras grátis.',
  twitterCard: 'summary_large_image'
})
</script>

<style scoped>
.pagina { padding-block: 32px 88px; display: flex; flex-direction: column; gap: 32px; }
.entrada { display: flex; flex-direction: column; gap: 14px; }
.entrada p { font-size: 20px; max-width: 48ch; }
.lista { display: grid; grid-template-columns: repeat(auto-fill, minmax(min(270px, 100%), 1fr)); gap: 16px; }
.cartaz { position: relative; overflow: hidden; border-radius: 24px; display: flex; flex-direction: column; justify-content: flex-end; min-height: 350px; padding: 24px; transition: transform .25s; }
.cartaz:hover { transform: translateY(-4px); }
.cartaz:active { transform: scale(.98); }
.figura { position: absolute; width: 150px; left: 22px; top: 22px; }
.dizer { display: flex; flex-direction: column; gap: 10px; line-height: 1.35; }
@media (max-width: 820px) {
  .cartaz { min-height: 128px; padding: 16px 16px 16px 126px; justify-content: center; }
  .figura { width: 94px; left: 16px; top: calc(50% - 47px); }
  .dizer { gap: 6px; }
}
</style>
