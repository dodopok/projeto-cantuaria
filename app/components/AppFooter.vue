<template>
  <footer class="rodape">
    <div class="faixa rodape-linha">
      <div class="rodape-marca">
        <SimboloCantuaria :tamanho="76" class="simbolo" />
        <p class="titulo t3">Projeto Cantuária</p>
        <p>Biblioteca anglicana em português, gratuita e sem cadastro. Uma iniciativa do <a href="https://www.caminhoanglicano.com.br/" class="sublinhado">Caminho Anglicano</a>.</p>
        <p>Contato: <a href="mailto:dodopokcamilo@gmail.com" class="sublinhado">dodopokcamilo@gmail.com</a></p>
      </div>
      <nav v-for="c in COLUNAS" :key="c.nome" :aria-label="c.nome">
        <strong>{{ c.nome }}</strong>
        <template v-for="l in c.links" :key="l.para">
          <a v-if="/^http|\.(txt|json)$/.test(l.para)" :href="l.para">{{ l.nome }}</a>
          <NuxtLink v-else :to="l.para">{{ l.nome }}</NuxtLink>
        </template>
      </nav>
    </div>
  </footer>
</template>

<script setup lang="ts">
const COLUNAS = [
  { nome: 'Acervo', links: [{ nome: 'Todas as obras', para: '/biblioteca' }, { nome: 'Livros de Oração', para: temaUrl(TEMA_LITURGIA) }, { nome: 'Publicações', para: '/publicacoes' }, { nome: 'Vídeos', para: '/videos' }] },
  { nome: 'Navegar', links: [{ nome: 'Temas', para: '/temas' }, { nome: 'Autores', para: '/autores' }, { nome: 'O Estandarte Christão', para: '/publicacao/estandarte-cristao' }, { nome: 'Obras guardadas', para: '/guardadas' }] },
  { nome: 'Participar', links: [{ nome: 'Enviar uma obra', para: '/contribuir' }, { nome: 'Orar no Ordo', para: ORDO.site }, { nome: 'Guia do Livro de Oração', para: ORDO.guiaLoc }] },
  { nome: 'Para IAs', links: [{ nome: 'llms.txt', para: '/llms.txt' }, { nome: 'acervo.json', para: '/acervo.json' }, { nome: 'Curadoria', para: '/login' }] }
]
</script>

<style scoped>
.rodape { background: var(--tinta); color: #fff; }
.rodape-linha { padding-block: 64px 48px; display: flex; flex-wrap: wrap; gap: 40px 48px; }
.rodape-marca { flex: 2 1 300px; display: flex; flex-direction: column; gap: 16px; align-items: flex-start; }
.rodape-marca p:not(.titulo) { max-width: 36ch; }
.simbolo { color: var(--ouro); }
.sublinhado { text-decoration: underline; text-underline-offset: 3px; }
nav { flex: 1 1 150px; display: flex; flex-direction: column; }
nav strong { padding-bottom: 6px; color: var(--ceu); }
nav a { min-height: 42px; display: flex; align-items: center; }
nav a:hover, .sublinhado:hover { color: var(--ouro); }
@media (max-width: 820px) { nav { flex: 1 1 40%; } }
</style>
