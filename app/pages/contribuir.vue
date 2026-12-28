<template>
  <NuxtLayout>
    <div ref="topRef" class="faixa secao envio">
      <h1 class="titulo t1">Enviar uma obra</h1>
      <p class="intro">Tem um livro, jornal ou documento anglicano digitalizado? Mande o arquivo. A curadoria revisa e cataloga antes de publicar.</p>

      <div v-if="allFinished && successCount > 0" class="painel" role="status">
        <h2 class="titulo t2">{{ plural(successCount, 'arquivo enviado', 'arquivos enviados') }}. Obrigado!</h2>
        <p v-if="errorCount > 0"><strong>{{ plural(errorCount, 'arquivo não foi enviado', 'arquivos não foram enviados') }}.</strong> Veja o motivo na lista abaixo.</p>
        <button type="button" class="btn btn-tinta" @click="resetFlow">Enviar mais arquivos</button>
      </div>
      <label v-else-if="!isUploading" class="alvo" :class="{ sobre: isDragging }" @dragover.prevent="isDragging = true" @dragleave.prevent="isDragging = false" @drop.prevent="handleDrop">
        <input type="file" class="escondido" multiple accept=".pdf,.epub,.docx,.txt" @change="handleFileSelect">
        <span class="btn btn-ouro"><UiIcone nome="mais" />Escolher arquivos</span>
        <span class="so-mesa">ou arraste para cá</span>
        <span>PDF, EPUB, DOCX ou TXT de até 50 MB cada</span>
      </label>

      <section v-if="filesStatus.length" id="file-list" aria-live="polite">
        <div class="cabeca"><h2 class="titulo t3">{{ plural(filesStatus.length, 'arquivo', 'arquivos') }}</h2><button v-if="!isUploading && !allFinished" type="button" class="ligacao" @click="clearList">Limpar a lista</button></div>
        <ul>
          <li v-for="(f, i) in filesStatus" :key="i" :class="f.status"><div><strong>{{ f.name }}</strong><span>{{ (f.size / 1024 / 1024).toFixed(1).replace('.', ',') }} MB, {{ f.error || ESTADO[f.status] }}</span></div><button v-if="f.status !== 'success' && !isUploading && !allFinished" type="button" :aria-label="`Tirar ${f.name} da lista`" @click="removeFile(i)"><UiIcone nome="fecha" /></button></li>
        </ul>
        <button v-if="!isUploading && idleFilesCount" type="button" class="btn btn-tinta" @click="startUploadFlow">Enviar {{ plural(idleFilesCount, 'arquivo', 'arquivos') }}</button>
      </section>
    </div>
  </NuxtLayout>
</template>

<script setup lang="ts">
interface FileEntry {
  file: File;
  name: string;
  size: number;
  status: 'idle' | 'processing' | 'success' | 'error';
  error?: string;
}

useSeoMeta({
  title: 'Enviar uma obra | Projeto Cantuária',
  description: 'Tem um livro, jornal ou documento anglicano em PDF? Envie para o acervo gratuito do Projeto Cantuária. A curadoria revisa antes de publicar.'
})

const ESTADO = { idle: 'Pronto para enviar', processing: 'Enviando…', success: 'Enviado ✓', error: 'Não enviado' }
const supabase = useSupabaseClient()
const isDragging = ref(false)
const isUploading = ref(false)
const allFinished = ref(false)
const filesStatus = ref<FileEntry[]>([])
const topRef = ref<HTMLElement | null>(null)

const successCount = computed(() => filesStatus.value.filter(f => f.status === 'success').length)
const errorCount = computed(() => filesStatus.value.filter(f => f.status === 'error').length)
const idleFilesCount = computed(() => filesStatus.value.filter(f => f.status === 'idle').length)

const calculateHash = async (file: File) => {
  const buffer = await file.arrayBuffer()
  const hashBuffer = await crypto.subtle.digest('SHA-256', buffer)
  const hashArray = Array.from(new Uint8Array(hashBuffer))
  return hashArray.map(b => b.toString(16).padStart(2, '0')).join('')
}

const slugify = (text: string) => text.toString().toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').replace(/-+/g, '-')

const handleFileSelect = (e: any) => { addFiles(Array.from(e.target.files) as File[]); e.target.value = '' }
const handleDrop = (e: DragEvent) => {
  isDragging.value = false
  if (e.dataTransfer?.files) addFiles(Array.from(e.dataTransfer.files) as File[])
}

const addFiles = (newFiles: File[]) => {
  const allowedExts = ['pdf', 'epub', 'docx', 'txt']
  const maxSizeBytes = 50 * 1024 * 1024 // 50MB

  newFiles.forEach(f => {
    const ext = f.name.split('.').pop()?.toLowerCase()
    let initialStatus: any = 'idle'
    let initialError = ''

    if (!ext || !allowedExts.includes(ext)) {
      initialStatus = 'error'
      initialError = 'Formato não suportado'
    } else if (f.size > maxSizeBytes) {
      initialStatus = 'error'
      initialError = 'Arquivo muito grande (máximo de 50 MB)'
    }

    filesStatus.value.push({
      file: f,
      name: f.name,
      size: f.size,
      status: initialStatus,
      error: initialError
    })
  })

  nextTick(() => {
    document.getElementById('file-list')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  })
}

const removeFile = (idx: number) => filesStatus.value.splice(idx, 1)
const clearList = () => filesStatus.value = []
const resetFlow = () => {
  allFinished.value = false
  filesStatus.value = []
  isUploading.value = false
  topRef.value?.scrollIntoView({ behavior: 'smooth' })
}

const startUploadFlow = async () => {
  isUploading.value = true
  
  for (let i = 0; i < filesStatus.value.length; i++) {
    const entry = filesStatus.value[i]!
    if (entry.status !== 'idle') continue

    entry.status = 'processing'
    
    try {
      // 1. Verificar Duplicidade
      const hash = await calculateHash(entry.file)
      const { data: duplicate } = await supabase.from('documents').select('id').eq('file_hash', hash).maybeSingle()
      
      if (duplicate) {
        entry.status = 'error'
        entry.error = 'Arquivo já existe no acervo'
        continue
      }

      // 2. Upload para Storage
      const fileExt = entry.name.split('.').pop()
      const fileName = `${Date.now()}-${Math.random().toString(36).substring(7)}.${fileExt}`
      const filePath = `uploads/${fileName}`

      const { error: uploadError } = await supabase.storage.from('documents').upload(filePath, entry.file)
      if (uploadError) throw new Error('Falha no upload do arquivo')

      const { data: { publicUrl } } = supabase.storage.from('documents').getPublicUrl(filePath)

      // 3. Inserir no Banco
      const provTitle = entry.name.replace(/\.[^/.]+$/, "")
      const { error: dbError } = await supabase.from('documents').insert({
        title: provTitle,
        type: 'Documento', 
        file_url: publicUrl,
        file_hash: hash,
        slug: `${slugify(provTitle)}-${Date.now().toString().slice(-4)}`,
        status: 'pending'
      })

      if (dbError) throw new Error('Falha ao registrar no banco')

      entry.status = 'success'
    } catch (err: any) {
      console.error(`Erro no arquivo ${entry.name}:`, err)
      entry.status = 'error'
      entry.error = err.message || 'Erro desconhecido'
    }
  }

  isUploading.value = false
  allFinished.value = true
}
</script>

<style scoped>
.envio { max-width: 860px; }
.intro { font-size: 19px; }
.painel { align-items: flex-start; }
.alvo { border: 2px dashed var(--azul); border-radius: 24px; padding: 48px 24px; display: flex; flex-direction: column; align-items: center; gap: 14px; text-align: center; cursor: pointer; transition: background .2s, transform .2s; }
.alvo:hover, .alvo.sobre { background: var(--nevoa); }
.alvo.sobre { transform: scale(1.01); }
.alvo:focus-within { outline: 3px solid var(--ouro); outline-offset: 3px; }
section { display: flex; flex-direction: column; gap: 14px; }
li { display: flex; align-items: center; justify-content: space-between; gap: 14px; min-height: 68px; border-top: 1.5px solid var(--linha-forte); }
li div { display: flex; flex-direction: column; min-width: 0; padding: 10px 0; }
li strong { overflow-wrap: anywhere; line-height: 1.3; }
li span { color: var(--cinza); }
li.error span { color: var(--rubi); font-weight: 600; }
li button { width: 46px; height: 46px; display: grid; place-items: center; flex: none; }
</style>
