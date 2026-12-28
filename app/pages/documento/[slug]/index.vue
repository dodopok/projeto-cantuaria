<template>
  <NuxtLayout :barra="false">
    <div v-if="obra" class="faixa obra">
      <div class="lateral so-mesa">
        <a v-if="obra.pdf" :href="obra.pdf" target="_blank" rel="noopener" class="folha" :class="{ 'so-capa': !imagem && !comeco }" :aria-label="`Abrir o PDF de ${obra.titulo}`">
          <img v-if="imagem" ref="folhaImg" :src="imagem" :alt="`Primeira página de ${obra.titulo}`" loading="lazy" @error="semImagem = true">
          <span v-else-if="comeco" class="folha-texto"><strong>{{ obra.titulo }}</strong><span>{{ comeco }}</span></span>
          <ObraCapa v-else :obra="obra" />
          <span class="folha-botao"><span class="btn btn-tinta"><UiIcone nome="pdf" />Abrir PDF</span></span>
        </a>
        <ObraCapa v-else :obra="obra" />
      </div>

      <div class="principal">
        <nav aria-label="Você está em" class="trilha"><NuxtLink to="/biblioteca" class="ligacao">Acervo</NuxtLink><span aria-hidden="true">/</span><NuxtLink :to="temaUrl(obra.tema)"><span><TemaIcone :tema="obra.tema" /></span><span class="ligacao">{{ tema.nome }}</span></NuxtLink></nav>
        <h1 class="titulo">{{ obra.titulo }}</h1>
        <p class="autoria"><template v-for="(a, i) in obra.autores" :key="a.slug">{{ i === 0 ? '' : i === obra.autores.length - 1 ? ' e ' : ', ' }}<NuxtLink :to="`/autores/${enderecoDoAutor(a.slug)}`" class="ligacao">{{ a.nome }}</NuxtLink></template>{{ obra.autores.length ? ', ' : '' }}{{ obra.ano || 'sem data' }}</p>

        <div ref="acoes" class="acoes">
          <a v-if="obra.pdf" class="btn btn-ouro grande" :href="obra.pdf" target="_blank" rel="noopener"><UiIcone nome="pdf" />Abrir PDF</a>
          <NuxtLink v-if="obra.texto" class="btn btn-linha" :to="`/documento/${obra.slug}/texto`">Ler o texto</NuxtLink>
          <BotaoGuardar :slug="obra.slug" :titulo="obra.titulo" grande />
        </div>
        <p class="miudo">Grátis e sem cadastro. O PDF abre em outra aba.
          <template v-if="obra.pdf"><button type="button" class="ligacao" :disabled="baixando" @click="baixar">{{ baixando ? 'Baixando…' : 'Baixar o arquivo' }}</button></template><template v-if="podeEnviar"> · <button type="button" class="ligacao" @click="enviar">Compartilhar</button></template>
        </p>

        <section class="bloco">
          <h2 class="titulo t3">Do que trata</h2>
          <p v-for="(p, i) in resumo" :key="i" :class="{ fora: i > 0 && !tudo }">{{ p }}</p>
          <button v-if="resumo.length > 1 && !tudo" type="button" class="chip" @click="tudo = true">Ler o resumo inteiro</button>
        </section>

        <dl class="ficha"><div v-for="l in ficha" :key="l[0]"><dt>{{ l[0] }}</dt><dd>{{ l[1] }}</dd></div></dl>

        <section v-if="comeco" class="bloco">
          <h2 class="titulo t3">Como começa</h2>
          <p class="trecho">{{ comeco }}</p>
          <NuxtLink class="chip" :to="`/documento/${obra.slug}/texto`">Continuar lendo<UiIcone nome="seta" :tamanho="18" /></NuxtLink>
        </section>

        <section class="painel">
          <h2 class="titulo t3">Citar</h2>
          <div role="group" aria-label="Formato" class="opcoes"><button v-for="x in FORMATOS" :key="x" type="button" class="chip" :aria-pressed="formato === x" @click="formato = x">{{ x }}</button></div>
          <p class="citacao">{{ citacao }}</p>
          <button type="button" class="btn btn-tinta" aria-live="polite" @click="copiar(citacao, 'citacao')">{{ copiado === 'citacao' ? 'Copiado ✓' : 'Copiar citação' }}</button>
        </section>

        <section class="painel contorno">
          <h2 class="titulo t3">Perguntar a uma IA</h2>
          <p>A pergunta já vai com o endereço desta obra, para a resposta citar a fonte.</p>
          <div class="opcoes">
            <a class="chip" :href="`https://claude.ai/new?q=${encodeURIComponent(pergunta)}`" target="_blank" rel="noopener">Claude</a>
            <a class="chip" :href="`https://chatgpt.com/?q=${encodeURIComponent(pergunta)}`" target="_blank" rel="noopener">ChatGPT</a>
            <button type="button" class="chip" aria-live="polite" @click="copiar(pergunta, 'pergunta')">{{ copiado === 'pergunta' ? 'Copiada ✓' : 'Copiar pergunta' }}</button>
            <a v-if="obra.texto" class="chip" :href="`/documento/${obra.slug}/texto.md`">Texto em Markdown</a>
          </div>
        </section>

        <OrdoPromo v-if="isLiturgicalWork(doc as any)" variant="card" :slug="obra.slug" />
        <div class="miudo"><PedidoRemocao :id="(doc as any).id" /></div>
      </div>
    </div>

    <section v-if="extra?.obras.length" class="fundo-nevoa"><div class="faixa secao"><h2 class="titulo t2">Continue por aqui</h2><div class="grade grade-desliza"><ObraCartao v-for="o in extra.obras" :key="o.slug" :obra="o" /></div></div></section>

    <div v-if="obra && rolou" class="acoes-fixas so-celular">
      <a v-if="obra.pdf" class="btn btn-ouro" :href="obra.pdf" target="_blank" rel="noopener"><UiIcone nome="pdf" />Abrir PDF</a>
      <NuxtLink v-if="obra.texto" class="btn btn-linha" :to="`/documento/${obra.slug}/texto`">Ler o texto</NuxtLink>
    </div>
  </NuxtLayout>
</template>

<script setup lang="ts">
import { useIntersectionObserver } from '@vueuse/core'

const route = useRoute()
const slug = String(route.params.slug)

const [{ data: doc, error }, { data: extra }] = await Promise.all([
  useAsyncData(`document-${slug}`, () => $fetch<any>(`/api/documents/${slug}`)),
  useAsyncData(`relacionadas-${slug}`, () => $fetch('/api/relacionadas', { query: { slug } }).catch(() => ({ obras: [] as Obra[], autores: {} as Record<string, string> })))
])
// "Não existe" (404) e "banco fora do ar" (503) são coisas diferentes
if (error.value) throw falhaDaPagina(error.value, 'Esta obra não está no acervo.')

const obra = computed(() => (doc.value ? paraObra(doc.value) : null))
const tema = computed(() => TEMAS[obra.value?.tema ?? TEMA_TEOLOGIA]!)
const enderecoDoAutor = (s: string) => extra.value?.autores?.[s] || s
const url = `${SITE_URL}/documento/${obra.value?.slug || slug}`

const semImagem = ref(false)
const folhaImg = ref<HTMLImageElement | null>(null)
const imagem = computed(() => (!semImagem.value && doc.value?.thumbnail_url?.startsWith('http') ? doc.value.thumbnail_url as string : null))
const comeco = computed(() => cortar((doc.value?.excerpt || '').replace(/([.…_-]\s*){5,}/g, '… '), 700))
const resumo = computed(() => {
  const p = (doc.value?.summary || '').split(/\n\s*\n/).map((x: string) => x.replace(/\s+/g, ' ').trim()).filter(Boolean)
  return p.length ? p : ['Esta obra ainda não tem resumo. Abra o PDF para conhecer.']
})
const tudo = ref(false)
const ficha = computed(() => obra.value
  ? [['Tipo', tipoNome(obra.value.tipo)], ['Idioma', obra.value.idioma], ['Formatos', [obra.value.pdf && 'PDF', obra.value.texto && 'texto'].filter(Boolean).join(' e ')], ['Ano', String(obra.value.ano || 'sem data')], ['Assuntos', obra.value.assuntos]].filter((l) => l[1])
  : [])

// Citação e pergunta para IA
const formato = ref<FormatoDaCitacao>('ABNT')
const hoje = useState('hoje', () => new Date().toISOString())
onMounted(() => { hoje.value = new Date().toISOString() })
const citacao = computed(() => (obra.value ? citar(obra.value, formato.value, url, new Date(hoje.value)) : ''))
const pergunta = computed(() => `Leia ${obra.value?.texto ? `${url}/texto.md` : url} e me explique os pontos principais. Cite a obra e o link do Projeto Cantuária.`)
const copiado = ref('')
let apagar: ReturnType<typeof setTimeout> | undefined
const copiar = async (t: string, qual: string) => {
  try { await navigator.clipboard.writeText(t) } catch { return }
  copiado.value = qual
  clearTimeout(apagar)
  apagar = setTimeout(() => { copiado.value = '' }, 2500)
}
watch(formato, () => { copiado.value = '' })

const baixando = ref(false)
const baixar = async () => {
  if (!obra.value?.pdf) return
  baixando.value = true
  try {
    const resposta = await fetch(obra.value.pdf)
    if (!resposta.ok) throw new Error(String(resposta.status))
    const endereco = URL.createObjectURL(await resposta.blob())
    const a = document.createElement('a')
    a.href = endereco
    a.download = `${obra.value.titulo.replace(/[\\/:*?"<>|]+/g, ' ')}.pdf`
    a.click()
    URL.revokeObjectURL(endereco)
  } catch { window.open(obra.value.pdf, '_blank', 'noopener') } finally { baixando.value = false }
}
const podeEnviar = ref(false)
const enviar = () => navigator.share({ title: obra.value?.titulo, url }).catch(() => {})

// No celular, os botões principais acompanham a leitura quando saem da tela
const acoes = ref<HTMLElement | null>(null)
const rolou = ref(false)
useIntersectionObserver(acoes, ([e]) => { if (e) rolou.value = !e.isIntersecting && e.boundingClientRect.top < 0 })

onMounted(() => {
  podeEnviar.value = !!navigator.share
  // A imagem pode ter falhado antes de a página ficar interativa
  if (folhaImg.value?.complete && !folhaImg.value.naturalWidth) semImagem.value = true
  if (doc.value?.id) $fetch('/api/documents/view', { method: 'POST', body: { id: doc.value.id } }).catch(() => {})
})
onUnmounted(() => clearTimeout(apagar))

const descricao = computed(() => cortar(doc.value?.summary, 160) || `${obra.value?.titulo}: leia em PDF ou texto, grátis, na biblioteca anglicana em português.`)
useSeoMeta({
  title: () => `${obra.value?.titulo}${obra.value?.ano && !obra.value.titulo.includes(String(obra.value.ano)) ? ` (${obra.value.ano})` : ''} | Projeto Cantuária`,
  ogTitle: () => obra.value?.titulo,
  description: descricao,
  ogDescription: descricao,
  ogImage: () => imagem.value || `${SITE_URL}/og-image.jpg`,
  ogType: 'article',
  twitterCard: 'summary_large_image',
  twitterTitle: () => obra.value?.titulo,
  twitterDescription: descricao
})

// Dados estruturados: obra, trilha e etiquetas do Google Acadêmico
useHead(() => {
  const o = obra.value
  if (!o) return {}
  const tipos: Record<TipoSlug, string> = { 'livro-de-oracao': 'Book', livro: 'Book', artigo: 'ScholarlyArticle', jornal: 'PublicationIssue', documento: 'ArchiveComponent' }
  const work = {
    '@type': tipos[o.tipo],
    '@id': `${url}#obra`,
    name: o.titulo,
    headline: o.titulo,
    url,
    author: o.autores.map((a) => ({ '@type': 'Person', name: autorBase(a.nome), url: `${SITE_URL}/autores/${enderecoDoAutor(a.slug)}` })),
    datePublished: o.ano ? String(o.ano) : undefined,
    inLanguage: codigoDoIdioma(o.idioma),
    description: doc.value?.summary || undefined,
    genre: tema.value.nome,
    keywords: o.assuntos || undefined,
    image: imagem.value || undefined,
    isAccessibleForFree: true,
    encoding: o.pdf ? { '@type': 'MediaObject', contentUrl: o.pdf, encodingFormat: 'application/pdf' } : undefined,
    subjectOf: o.texto ? { '@type': 'WebPage', url: `${url}/texto`, name: `${o.titulo} (texto integral)` } : undefined,
    isPartOf: o.tipo === 'jornal' && /estandarte/i.test(o.titulo) ? { '@type': 'Periodical', name: 'O Estandarte Christão', url: `${SITE_URL}/publicacao/estandarte-cristao` } : undefined,
    holdingArchive: tipos[o.tipo] === 'ArchiveComponent' ? { '@id': `${SITE_URL}/#organizacao` } : undefined,
    provider: { '@id': `${SITE_URL}/#organizacao` },
    mainEntityOfPage: url
  }
  return {
    meta: [
      { name: 'citation_title', content: o.titulo },
      ...o.autores.map((a) => ({ name: 'citation_author', content: autorBase(a.nome), key: `autor-${a.slug}` })),
      ...(o.ano ? [{ name: 'citation_publication_date', content: String(o.ano) }] : []),
      ...(o.pdf ? [{ name: 'citation_pdf_url', content: o.pdf }] : []),
      { name: 'citation_language', content: codigoDoIdioma(o.idioma) }
    ],
    link: o.texto ? [{ rel: 'alternate', type: 'text/markdown', href: `${url}/texto.md`, title: 'Texto integral em Markdown' }] : [],
    script: [{
      type: 'application/ld+json',
      key: 'ld-obra',
      innerHTML: JSON.stringify({
        '@context': 'https://schema.org',
        '@graph': [work, {
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'Acervo', item: `${SITE_URL}/biblioteca` },
            { '@type': 'ListItem', position: 2, name: tema.value.nome, item: `${SITE_URL}${temaUrl(o.tema)}` },
            { '@type': 'ListItem', position: 3, name: o.titulo, item: url }
          ]
        }]
      }).replace(/</g, '\\u003c')
    }]
  }
})
</script>

<style scoped>
.obra { display: grid; grid-template-columns: minmax(260px, 400px) minmax(0, 1fr); gap: clamp(32px, 5vw, 72px); padding-block: 36px 64px; align-items: start; }
.lateral { position: sticky; top: 24px; }
.folha { display: block; position: relative; aspect-ratio: 210 / 290; overflow: hidden; background: #fff; border: 1px solid #C9CFDB; box-shadow: 0 22px 44px -26px rgba(23, 26, 46, .6); transition: transform .3s var(--mola); }
.folha:hover { transform: translateY(-4px); }
.folha:active { transform: scale(.985); }
.folha.so-capa { aspect-ratio: auto; overflow: visible; border: 0; box-shadow: none; }
.folha > img { width: 100%; height: 100%; object-fit: cover; object-position: top; }
.folha-texto { position: absolute; inset: 0; padding: 11% 11% 0; font-family: Literata, Georgia, serif; font-size: 13.5px; line-height: 1.55; display: flex; flex-direction: column; gap: .9em; }
.folha-texto strong { font-size: 1.25em; line-height: 1.25; }
.folha-botao { position: absolute; left: 0; right: 0; bottom: 0; padding: 90px 0 26px; display: flex; justify-content: center; background: linear-gradient(rgba(255, 255, 255, 0), #fff 62%); }
.so-capa .folha-botao { background: none; position: static; padding: 20px 0 0; }
.principal { min-width: 0; display: flex; flex-direction: column; gap: 18px; }
.trilha { display: flex; flex-wrap: wrap; align-items: center; gap: 4px 10px; }
.trilha a { display: inline-flex; align-items: center; gap: 8px; min-height: 44px; }
.trilha a:last-child > span:first-child { width: 34px; }
h1.titulo { font-size: clamp(30px, 3.8vw, 50px); overflow-wrap: break-word; }
.autoria { font-size: 19px; }
.acoes { display: flex; flex-wrap: wrap; gap: 10px; }
.acoes :deep(.btn) { min-height: 58px; border-radius: 29px; }
.acoes .grande { padding: 0 32px; font-size: 19px; }
.miudo { color: var(--cinza); }
.bloco { display: flex; flex-direction: column; gap: 10px; padding-top: 14px; align-items: flex-start; }
.bloco .fora { display: none; }
.bloco p { max-width: 64ch; }
.trecho { font-family: Literata, Georgia, serif; white-space: pre-line; }
.ficha { display: grid; grid-template-columns: 1fr 1fr; gap: 0 32px; border-bottom: 1.5px solid var(--linha-forte); }
.ficha div { border-top: 1.5px solid var(--linha-forte); padding: 12px 0; display: flex; gap: 12px; }
.ficha div:last-child { grid-column: 1 / -1; }
.ficha dt { font-weight: 700; flex: 0 0 84px; }
.ficha dd { min-width: 0; }
.opcoes { display: flex; flex-wrap: wrap; gap: 8px; }
.citacao { overflow-wrap: anywhere; white-space: pre-line; }
.contorno { background: none; border: 1.5px solid var(--linha-forte); }
.fundo-nevoa { background: var(--nevoa); }
.acoes-fixas { animation: sobe .22s; position: sticky; bottom: 0; z-index: 40; background: #fff; border-top: 1px solid #C9CFDB; padding: 10px 14px max(10px, env(safe-area-inset-bottom)); gap: 8px; }
.acoes-fixas .btn { flex: 1; padding: 0 12px; }
@media (max-width: 820px) {
  .obra { grid-template-columns: minmax(0, 1fr); padding-block: 12px 44px; }
  .acoes .grande { flex: 1 1 100%; }
  .acoes :deep(.btn-linha) { flex: 1; padding: 0 14px; }
  .ficha { grid-template-columns: 1fr; }
}
</style>
