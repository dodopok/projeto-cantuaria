<template>
  <button type="button" class="ligacao" @click="aberto = true">Pedir a remoção desta obra</button>
  <dialog ref="janela" class="janela" aria-labelledby="remocao-titulo" @close="aberto = false">
    <form v-if="!enviado" @submit.prevent="enviar">
      <h2 id="remocao-titulo" class="titulo t3">Pedir a remoção</h2>
      <p>Se você tem os direitos desta obra ou achou algo inadequado, conte para nós. A curadoria responde por e-mail.</p>
      <label>Seu nome<input v-model="dados.name" class="campo" type="text" autocomplete="name" required></label>
      <label>E-mail<input v-model="dados.email" class="campo" type="email" autocomplete="email" required></label>
      <label>Motivo<textarea v-model="dados.reason" class="campo" rows="4" required /></label>
      <p v-if="erro" role="alert" class="erro">Não deu para enviar. Tente de novo em alguns minutos.</p>
      <div><button type="submit" class="btn btn-tinta" :disabled="enviando">{{ enviando ? 'Enviando…' : 'Enviar pedido' }}</button><button type="button" class="btn btn-linha" @click="aberto = false">Cancelar</button></div>
    </form>
    <div v-else class="pronto"><h2 class="titulo t3">Pedido enviado</h2><p>A curadoria vai analisar e responder no e-mail informado.</p><button type="button" class="btn btn-tinta" @click="aberto = false">Fechar</button></div>
  </dialog>
</template>

<script setup lang="ts">
const props = defineProps<{ id: string }>()
const janela = ref<HTMLDialogElement | null>(null)
const aberto = ref(false)
const enviando = ref(false)
const enviado = ref(false)
const erro = ref(false)
const dados = ref({ name: '', email: '', reason: '' })
watch(aberto, (a) => { if (a) { enviado.value = false; janela.value?.showModal() } else janela.value?.close() })

const enviar = async () => {
  enviando.value = true
  erro.value = false
  try {
    await $fetch('/api/documents/request-removal', { method: 'POST', body: { documentId: props.id, ...dados.value } })
    enviado.value = true
    dados.value = { name: '', email: '', reason: '' }
  } catch { erro.value = true } finally { enviando.value = false }
}
</script>

<style scoped>
.janela { width: min(520px, calc(100vw - 32px)); max-height: calc(100dvh - 32px); overflow: auto; margin: auto; border: 0; border-radius: 22px; padding: 26px; color: var(--tinta); background: #fff; }
.janela::backdrop { background: rgba(23, 26, 46, .55); }
.janela[open] { animation: sobe .24s var(--mola); }
form, .pronto { display: flex; flex-direction: column; gap: 14px; align-items: stretch; }
form > div { display: flex; flex-wrap: wrap; gap: 10px; }
label { font-weight: 700; display: flex; flex-direction: column; gap: 6px; }
label .campo { font-weight: 400; }
.erro { color: var(--rubi); font-weight: 600; }
</style>
