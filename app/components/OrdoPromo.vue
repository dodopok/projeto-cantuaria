<template>
  <!-- Início -->
  <section v-if="variant === 'section'" class="ordo" aria-labelledby="ordo-titulo">
    <div>
      <h2 id="ordo-titulo" class="titulo t2">Do acervo para a oração de cada dia</h2>
      <p>O <strong>Ordo</strong> é o app de <a :href="links.oficioDiario" class="ligacao">Ofício Diário</a> do Caminho Anglicano. Ele monta os salmos, as leituras e as orações de hoje segundo o <a :href="links.appLoc" class="ligacao">Livro de Oração Comum</a> da sua igreja. É grátis e sem anúncios.</p>
    </div>
    <div class="ordo-botoes">
      <a :href="links.appStore" target="_blank" rel="noopener" class="btn btn-tinta">App Store</a>
      <a :href="links.googlePlay" target="_blank" rel="noopener" class="btn btn-tinta">Google Play</a>
      <a :href="links.web" target="_blank" rel="noopener" class="btn btn-linha">Usar na web</a>
    </div>
  </section>

  <!-- Página de obra litúrgica -->
  <aside v-else-if="variant === 'card'" class="ordo cartao-ordo" aria-label="Orar com o Ordo">
    <div>
      <h2 class="titulo t3">{{ book ? `O ${book.label} está no Ordo` : 'Ore o Ofício Diário com o Ordo' }}</h2>
      <p>Salmos, leituras e orações de hoje, montados segundo o calendário litúrgico. Grátis no iPhone, Android e web.</p>
    </div>
    <div class="ordo-botoes">
      <a :href="book?.url || links.web" target="_blank" rel="noopener" class="btn btn-tinta">{{ book ? 'Abrir no Ordo' : 'Abrir o Ordo na web' }}</a>
      <a :href="links.site" target="_blank" rel="noopener" class="btn btn-linha">Baixar o app</a>
    </div>
  </aside>

  <p v-else>Para orar o Ofício Diário com os Livros de Oração Comum, use o <a :href="links.site" target="_blank" rel="noopener" class="ligacao">Ordo, app de Ofício Diário</a>.</p>
</template>

<script setup lang="ts">
const props = withDefaults(defineProps<{
  variant?: 'section' | 'card' | 'inline'
  slug?: string | null
}>(), { variant: 'inline', slug: null })

const book = computed(() => ordoBookFor(props.slug))
// Constantes de app/utils/site.ts passam pelo script para ficarem visíveis no template
const links = ORDO
</script>

<style scoped>
.ordo { background: #F6EFEC; color: var(--tinta); border-radius: 24px; padding: clamp(24px, 4vw, 44px); display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 24px 48px; }
.ordo > div:first-child { flex: 1 1 380px; display: flex; flex-direction: column; gap: 12px; }
.ordo p { max-width: 60ch; }
.ordo-botoes { display: flex; flex-wrap: wrap; gap: 10px; }
.cartao-ordo { border-radius: 20px; padding: 24px; }
.cartao-ordo > div:first-child { flex-basis: 260px; }
</style>
