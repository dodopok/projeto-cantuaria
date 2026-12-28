<template>
  <NuxtLayout>
    <div class="abre">
      <div class="faixa abre-linha">
        <div class="abre-texto">
          <h1 class="titulo t1">A biblioteca anglicana em português, toda gratuita</h1>
          <p class="abre-frase">Livros de Oração, artigos, jornais antigos e documentos. Abra o PDF ou leia na tela, sem cadastro.</p>
          <div role="search">
            <button type="button" class="abre-busca" @click="abrir()">
              <UiIcone nome="lupa" :tamanho="22" />
              <span class="abre-dica">Busque por <span :key="dica" class="gira">{{ DICAS[dica % DICAS.length] }}</span></span>
              <span class="abre-botao so-mesa">Buscar</span>
            </button>
          </div>
          <div class="abre-tipos">
            <NuxtLink v-for="t in dados?.tipos" :key="t.slug" :to="{ path: '/biblioteca', query: { tipo: t.slug } }">{{ t.varios }} <span>{{ t.n }}</span></NuxtLink>
          </div>
        </div>
        <img src="/rosacea.svg" alt="" width="520" height="520" class="abre-rosa" fetchpriority="high">
      </div>
    </div>

    <template v-if="dados">
      <section class="numeros" aria-label="O acervo em números">
        <ul class="faixa">
          <li><strong class="titulo">{{ dados.total }}</strong><span>obras, com o PDF original para abrir ou baixar</span></li>
          <li><strong class="titulo">{{ dados.comTexto }}</strong><span>têm também o texto para ler e copiar na tela</span></li>
          <li><strong class="titulo">Grátis</strong><span>sem assinatura, sem cadastro e sem limite</span></li>
        </ul>
      </section>

      <section class="faixa secao">
        <h2 class="titulo t2">Escolha um tema</h2>
        <div class="temas">
          <NuxtLink v-for="(t, i) in TEMAS" :key="t.slug" class="tema" :to="temaUrl(i)">
            <span class="tema-figura"><TemaIcone :tema="i" /></span>
            <span><strong>{{ t.nome }}</strong><span>{{ obras(dados.porTema[i]!) }}</span></span>
          </NuxtLink>
          <NuxtLink class="tema tudo" to="/biblioteca">
            <span class="tema-figura"><span><UiIcone nome="seta" :tamanho="28" /></span></span>
            <span><strong>Ver tudo</strong><span>{{ obras(dados.total) }}</span></span>
          </NuxtLink>
        </div>
      </section>

      <section class="fundo-nevoa">
        <div class="faixa secao">
          <div class="cabeca"><h2 class="titulo t2">Acabaram de chegar</h2><NuxtLink class="chip" to="/biblioteca">Ver todas</NuxtLink></div>
          <div class="grade grade-desliza"><ObraCartao v-for="o in dados.novas" :key="o.slug" :obra="o" /></div>
        </div>
      </section>

      <section class="secao livros">
        <div class="faixa cabeca">
          <div class="livros-texto"><h2 class="titulo t2">Livros de Oração, por ano</h2><p>As edições do acervo e a igreja de cada uma.</p></div>
          <NuxtLink class="chip" :to="`${temaUrl(TEMA_LITURGIA)}#edicoes`">Comparar edições</NuxtLink>
        </div>
        <div class="trilho" tabindex="0" role="group" aria-label="Livros de Oração Comum por ano">
          <NuxtLink v-for="o in dados.livros" :key="o.slug" :to="`/documento/${o.slug}`" class="livro">
            <span class="titulo">{{ o.ano || 's.d.' }}</span><strong>{{ o.titulo }}</strong><span class="igreja">{{ edicaoDoLivro(o)?.igreja || autoresTexto(o) }}</span><span class="abrir">Abrir<UiIcone nome="seta" /></span>
          </NuxtLink>
        </div>
      </section>

      <section class="estandarte">
        <div class="faixa secao">
          <div>
            <h2 class="titulo t2">O Estandarte Christão, de 1893 a 1896</h2>
            <p>O jornal dos primeiros missionários episcopais no Rio Grande do Sul. Estão aqui as 48 primeiras edições, uma por mês.</p>
            <NuxtLink class="btn btn-ouro" to="/publicacao/estandarte-cristao">Escolher um mês</NuxtLink>
          </div>
          <div class="anos"><NuxtLink v-for="a in [1893, 1894, 1895, 1896]" :key="a" :to="{ path: '/publicacao/estandarte-cristao', query: { ano: a } }"><span class="titulo">{{ a }}</span><span>12 edições</span></NuxtLink></div>
        </div>
      </section>

      <section class="faixa secao duvidas"><h2 class="titulo t2">Dúvidas comuns</h2><PerguntasFrequentes :itens="perguntas" /></section>
      <div class="faixa ordo"><OrdoPromo variant="section" /></div>
    </template>
  </NuxtLayout>
</template>

<script setup lang="ts">
const DICAS = ['título, autor ou tema', '“jornal 1894”', '“Salomão Ferraz”', '“hinário”', '“livro de oração em português”']

const { abrir } = useBusca()
const dica = ref(0)
let relogio: ReturnType<typeof setInterval> | undefined
onMounted(() => { if (!matchMedia('(prefers-reduced-motion: reduce)').matches) relogio = setInterval(() => dica.value++, 2600) })
onUnmounted(() => clearInterval(relogio))

const { data: dados, error } = await useAsyncData('inicio', async () => {
  const l = await carregarIndice()
  return {
    total: l.length,
    comTexto: l.filter((o) => o.texto).length,
    tipos: TIPOS.map((t) => ({ slug: t.slug, varios: t.varios, n: l.filter((o) => o.tipo === t.slug).length })).filter((t) => t.n),
    porTema: TEMAS.map((_t, i) => l.filter((o) => o.tema === i).length),
    novas: l.slice(0, 6),
    livros: l.filter((o) => o.tipo === 'livro-de-oracao').sort((a, b) => (a.ano || 0) - (b.ano || 0))
  }
})
if (error.value) throw falhaDaPagina(error.value, '')

const perguntas = computed(() => [
  { p: 'Preciso pagar ou criar uma conta?', r: `Não. As ${dados.value?.total} obras são gratuitas e abrem sem cadastro.` },
  { p: 'O que é o Projeto Cantuária?', r: 'É uma biblioteca digital pública da tradição anglicana em língua portuguesa, mantida pelo Caminho Anglicano. Reúne livros, Livros de Oração Comum, artigos, jornais e documentos históricos.' },
  { p: 'Posso confiar no texto da tela?', r: 'O texto é transcrito por IA a partir dos PDFs e pode ter erros. Confira nomes, datas e trechos importantes no PDF original antes de citar.' },
  { p: 'Como cito uma obra?', r: 'Na página da obra, toque em Copiar citação. A referência sai pronta em ABNT, APA ou BibTeX.' }
])

useSeoMeta({
  title: 'Projeto Cantuária: biblioteca anglicana gratuita em português',
  ogTitle: 'Projeto Cantuária: biblioteca anglicana gratuita em português',
  description: () => `${dados.value?.total} obras anglicanas em português: Livros de Oração, livros, artigos, jornais de 1893 em diante e documentos. PDF e texto grátis, sem cadastro.`,
  ogDescription: 'Livros de Oração, artigos, jornais antigos e documentos. Abra o PDF ou leia na tela, sem cadastro.',
  twitterCard: 'summary_large_image'
})
</script>

<style scoped>
.abre { background: var(--azul); color: #fff; overflow: hidden; }
.abre-linha { position: relative; min-height: 500px; display: flex; align-items: center; padding-block: 52px; }
.abre-texto { position: relative; z-index: 2; width: min(690px, 64%); display: flex; flex-direction: column; gap: 22px; }
.abre-frase { font-size: clamp(18px, 1.5vw, 20px); max-width: 44ch; color: #DDE4EE; }
.abre-rosa { position: absolute; width: 520px; max-width: none; right: -90px; top: calc(50% - 260px); animation: chega 1.4s var(--mola); }
@keyframes chega { from { opacity: 0; transform: rotate(-24deg) scale(.94); } }
.abre-busca { display: flex; align-items: center; gap: 14px; width: 100%; max-width: 600px; min-height: 66px; border-radius: 33px; background: #fff; color: var(--tinta); font-size: 18px; padding: 7px 7px 7px 22px; transition: transform .2s, box-shadow .2s; }
.abre-busca:hover { transform: translateY(-2px); box-shadow: 0 16px 34px -14px rgba(0, 0, 0, .55); }
.abre-busca:active { transform: scale(.985); }
.abre-busca svg { flex: none; }
.abre-dica { flex: 1; text-align: left; min-width: 0; overflow: hidden; white-space: nowrap; text-overflow: ellipsis; }
.gira { display: inline-block; animation: sobe .35s; color: var(--cinza); }
.abre-botao { background: var(--ouro); font-weight: 700; border-radius: 26px; min-height: 52px; display: inline-flex; align-items: center; padding: 0 24px; }
.abre-tipos { display: flex; flex-wrap: wrap; gap: 8px; }
.abre-tipos a { display: inline-flex; gap: 7px; align-items: center; min-height: 44px; padding: 0 15px; border-radius: 22px; border: 1.5px solid rgba(255, 255, 255, .45); font-weight: 600; font-size: 16px; white-space: nowrap; transition: background .2s, color .2s, transform .15s; }
.abre-tipos a span { opacity: .75; font-weight: 500; }
.abre-tipos a:hover { background: #fff; color: var(--azul); }
.abre-tipos a:active { transform: scale(.95); }

.numeros { border-bottom: 1px solid var(--linha); }
.numeros ul { display: grid; grid-template-columns: repeat(3, 1fr); gap: 20px 48px; padding-block: 28px; }
.numeros li { display: flex; align-items: center; gap: 16px; line-height: 1.35; }
.numeros strong { font-size: 40px; color: var(--azul); white-space: nowrap; }

.temas { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 14px; }
.tema { display: flex; align-items: center; gap: 16px; padding: 14px; border-radius: 18px; border: 1.5px solid var(--linha-forte); line-height: 1.25; transition: border-color .2s, transform .2s, box-shadow .2s; }
.tema:hover { border-color: var(--tinta); transform: translateY(-3px); box-shadow: 0 12px 24px -16px rgba(23, 26, 46, .6); }
.tema:active { transform: scale(.97); }
.tema-figura { flex: 0 0 76px; }
.tema > span:last-child { min-width: 0; }
.tema strong { display: block; font-size: 17.5px; }
.tema strong + span { display: block; color: var(--cinza); font-size: 15px; padding-top: 3px; }
.tudo { background: var(--nevoa); }
.tudo .tema-figura > span { display: grid; place-items: center; background: var(--azul); color: #fff; border-radius: 50%; aspect-ratio: 1; }

.fundo-nevoa { background: var(--nevoa); }
.livros { overflow: hidden; }
.livros .cabeca { width: 100%; }
.livros-texto { display: flex; flex-direction: column; gap: 10px; }
.livros .trilho { gap: 20px; padding: 6px max(20px, calc((100vw - 1240px) / 2 + 48px)) 16px; scroll-padding-left: max(20px, calc((100vw - 1240px) / 2 + 48px)); }
.livro { width: 216px; min-height: 236px; border: 1.5px solid var(--linha-forte); border-top: 6px solid var(--rubi); border-radius: 6px 6px 16px 16px; padding: 18px; display: flex; flex-direction: column; gap: 8px; line-height: 1.3; transition: transform .2s, border-color .2s; }
.livro:hover { transform: translateY(-4px); border-color: var(--rubi); }
.livro .titulo { font-size: 38px; color: var(--rubi); }
.igreja { color: var(--cinza); }
.abrir { margin-top: auto; font-weight: 700; display: inline-flex; gap: 8px; align-items: center; }
.abrir svg { transition: transform .2s; }
.livro:hover .abrir svg { transform: translateX(5px); }

.estandarte { background: var(--azul); color: #fff; }
.estandarte .secao { display: grid; grid-template-columns: 1.2fr 1fr; gap: 36px 72px; align-items: center; }
.estandarte .secao > div:first-child { display: flex; flex-direction: column; gap: 18px; align-items: flex-start; }
.estandarte p { max-width: 46ch; color: #DDE4EE; }
.anos { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
.anos a { display: flex; flex-direction: column; gap: 4px; padding: 18px 20px; border-radius: 16px; border: 1.5px solid rgba(255, 255, 255, .4); transition: background .2s, color .2s, transform .15s; }
.anos a:hover { background: #fff; color: var(--azul); }
.anos a:active { transform: scale(.97); }
.anos .titulo { font-size: 32px; }

.duvidas { flex-flow: row wrap; gap: 28px 72px; }
.duvidas .titulo { flex: 1 1 280px; }
.ordo { padding-bottom: clamp(48px, 5.5vw, 76px); }

@media (max-width: 1240px) { .abre-rosa { right: -250px; } }
@media (max-width: 1100px) { .temas { grid-template-columns: repeat(3, minmax(0, 1fr)); } }
@media (max-width: 820px) {
  .abre-linha { min-height: 0; padding-block: 34px; }
  .abre-texto { width: 100%; gap: 18px; }
  .abre-rosa { width: 300px; right: -150px; top: -130px; opacity: .35; }
  .abre-busca { min-height: 62px; font-size: 17px; padding-right: 18px; }
  .abre-tipos { flex-wrap: nowrap; overflow-x: auto; margin-inline: -20px; padding-inline: 20px; scrollbar-width: none; }
  .abre-tipos a { flex: none; }
  .numeros ul { grid-template-columns: 1fr; gap: 14px; padding-block: 22px; }
  .numeros strong { font-size: 28px; flex: 0 0 92px; }
  .temas { grid-template-columns: 1fr 1fr; gap: 10px; }
  .tema { flex-direction: column; align-items: flex-start; gap: 10px; }
  .tema-figura { flex: none; width: 68px; }
  .tema strong { font-size: 16.5px; }
  .estandarte .secao { grid-template-columns: 1fr; }
}
</style>
