<template>
  <div class="leitor">
    <iframe v-if="url && modo === 'nativo'" :src="url" title="Visualizador de PDF" />
    <div v-else-if="url && modo === 'folhas'" ref="rolo" class="rolo">
      <div v-if="estado === 'abrindo'" class="aviso"><LucideLoader2 class="gira" /><p>Abrindo o PDF…</p></div>
      <div v-else-if="estado === 'falhou'" class="aviso"><p>Não deu para mostrar o PDF aqui.</p><a :href="url" target="_blank" rel="noopener" class="btn btn-ouro">Abrir o arquivo</a></div>
      <div v-else class="folhas" :style="{ width: `${escala * 100}%` }">
        <div v-for="p in total" :key="p" :data-pagina="p" class="folha-pdf" :style="{ aspectRatio: proporcao }"><canvas :aria-label="`Página ${p} de ${total}`" role="img" /></div>
      </div>
    </div>
    <div v-else-if="!url" class="aviso"><p>Esta obra ainda não tem PDF.</p></div>

    <div v-if="modo === 'folhas' && estado === 'pronto'" class="zoom">
      <button type="button" aria-label="Aumentar" @click="ajustar(.5)"><LucidePlus /></button>
      <button type="button" aria-label="Diminuir" :disabled="escala <= 1" @click="ajustar(-.5)"><LucideMinus /></button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { Loader2 as LucideLoader2, Plus as LucidePlus, Minus as LucideMinus } from 'lucide-vue-next'

const props = defineProps<{ url?: string | null }>()

// No computador, o visualizador do navegador; no celular, que não mostra PDF em iframe, as páginas são desenhadas aqui
const modo = ref<'' | 'nativo' | 'folhas'>('')
const estado = ref<'abrindo' | 'pronto' | 'falhou'>('abrindo')
const total = ref(0)
const proporcao = ref('1 / 1.414')
const escala = ref(1)
const rolo = ref<HTMLElement | null>(null)

let pdf: any = null
let vigia: IntersectionObserver | null = null
const desenhadas = new Map<number, number>()

const desenhar = async (caixa: HTMLElement) => {
  const n = Number(caixa.dataset.pagina)
  if (!pdf || desenhadas.get(n) === escala.value) return
  desenhadas.set(n, escala.value)
  try {
    const pagina = await pdf.getPage(n)
    const base = pagina.getViewport({ scale: 1 })
    caixa.style.aspectRatio = `${base.width} / ${base.height}`
    const largura = Math.min(2400, caixa.clientWidth * Math.min(2, window.devicePixelRatio || 1))
    const viewport = pagina.getViewport({ scale: largura / base.width })
    const canvas = caixa.querySelector('canvas')!
    canvas.width = viewport.width
    canvas.height = viewport.height
    await pagina.render({ canvas, canvasContext: canvas.getContext('2d', { alpha: false })!, viewport }).promise
  } catch (err) {
    desenhadas.delete(n)
    console.warn(`[Leitor] Página ${n}:`, err)
  }
}

// Longe da tela, a página é apagada para não estourar a memória do celular
const apagar = (caixa: HTMLElement) => {
  const n = Number(caixa.dataset.pagina)
  if (!desenhadas.delete(n)) return
  const canvas = caixa.querySelector('canvas')!
  canvas.width = canvas.height = 0
}

const vigiar = () => {
  vigia?.disconnect()
  vigia = new IntersectionObserver((es) => { for (const e of es) (e.isIntersecting ? desenhar : apagar)(e.target as HTMLElement) }, { root: rolo.value, rootMargin: '150% 0px' })
  rolo.value?.querySelectorAll('.folha-pdf').forEach((x) => vigia!.observe(x))
}

const abrir = async () => {
  if (!props.url) return
  estado.value = 'abrindo'
  try {
    const pdfjs = await import('pdfjs-dist')
    const cdn = `https://cdn.jsdelivr.net/npm/pdfjs-dist@${pdfjs.version}`
    pdfjs.GlobalWorkerOptions.workerSrc = `${cdn}/build/pdf.worker.min.mjs`
    pdf = markRaw(await pdfjs.getDocument({ url: props.url, cMapUrl: `${cdn}/cmaps/`, cMapPacked: true, standardFontDataUrl: `${cdn}/standard_fonts/`, wasmUrl: `${cdn}/wasm/` }).promise)
    const v = (await pdf.getPage(1)).getViewport({ scale: 1 })
    proporcao.value = `${v.width} / ${v.height}`
    total.value = pdf.numPages
    estado.value = 'pronto'
    await nextTick()
    vigiar()
  } catch (err) {
    console.error('[Leitor] Erro ao abrir o PDF:', err)
    estado.value = 'falhou'
  }
}

const ajustar = async (d: number) => {
  escala.value = Math.min(3, Math.max(1, escala.value + d))
  await nextTick()
  desenhadas.clear()
  vigiar()
}

onMounted(() => {
  modo.value = window.innerWidth < 1024 || matchMedia('(pointer: coarse)').matches ? 'folhas' : 'nativo'
  if (modo.value === 'folhas') abrir()
})
onUnmounted(() => { vigia?.disconnect(); pdf?.destroy() })
</script>

<style scoped>
.leitor { position: relative; width: 100%; height: 100%; background: #30344F; color: #fff; }
iframe { width: 100%; height: 100%; border: 0; background: #fff; display: block; }
.rolo { height: 100%; overflow: auto; overscroll-behavior: contain; }
.folhas { display: flex; flex-direction: column; gap: 12px; padding: 10px; min-width: 100%; }
.folha-pdf { background: #fff; width: 100%; }
canvas { width: 100%; height: 100%; display: block; }
.aviso { height: 100%; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 16px; padding: 24px; text-align: center; }
.gira { width: 32px; height: 32px; animation: girar 1s linear infinite; }
@keyframes girar { to { transform: rotate(360deg); } }
.zoom { position: absolute; right: 14px; bottom: max(18px, env(safe-area-inset-bottom)); display: flex; flex-direction: column; gap: 8px; }
.zoom button { width: 50px; height: 50px; border-radius: 25px; background: var(--ouro); color: var(--tinta); display: grid; place-items: center; box-shadow: 0 6px 18px -6px rgba(0, 0, 0, .6); transition: transform .15s; }
.zoom button:active { transform: scale(.9); }
.zoom button:disabled { opacity: .5; }
</style>
