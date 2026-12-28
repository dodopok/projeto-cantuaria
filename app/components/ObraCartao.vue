<template>
  <article class="cartao">
    <NuxtLink class="cartao-ligacao" :to="`/documento/${obra.slug}`">
      <ObraCapa :obra="obra" />
      <span class="cartao-texto">
        <component :is="nivel" class="cartao-titulo">{{ obra.titulo }}</component>
        <span class="cartao-linha">{{ linhaDaObra(obra) }}</span>
      </span>
    </NuxtLink>
    <div class="cartao-acoes">
      <a v-if="obra.pdf" class="acao" :href="obra.pdf" target="_blank" rel="noopener" :aria-label="`Abrir o PDF de ${obra.titulo}`"><UiIcone nome="pdf" :tamanho="18" />PDF</a>
      <BotaoGuardar :slug="obra.slug" :titulo="obra.titulo" />
    </div>
  </article>
</template>

<script setup lang="ts">
withDefaults(defineProps<{ obra: Obra, nivel?: string }>(), { nivel: 'h3' })
</script>

<style>
.cartao { display: flex; flex-direction: column; gap: 12px; min-width: 0; height: 100%; }
.cartao-ligacao { display: flex; flex-direction: column; gap: 14px; min-width: 0; flex: 1; }
.cartao-ligacao .capa { transition: transform .28s var(--mola); }
.cartao-ligacao:hover .capa { transform: translateY(-6px); }
.cartao-ligacao:active .capa { transform: scale(.97); }
.cartao-ligacao:hover .cartao-titulo { text-decoration: underline; text-underline-offset: 3px; }
.cartao-texto { display: flex; flex-direction: column; gap: 4px; }
.cartao-titulo { font-family: inherit; font-weight: 700; line-height: 1.28; overflow-wrap: anywhere; display: -webkit-box; -webkit-line-clamp: 3; -webkit-box-orient: vertical; overflow: hidden; }
.cartao-linha { font-size: 15px; line-height: 1.35; color: var(--cinza); }
.cartao-acoes { display: flex; gap: 8px; }
.cartao-acoes > .acao:first-child:not(:last-child) { flex: 1; min-width: 0; }
</style>
