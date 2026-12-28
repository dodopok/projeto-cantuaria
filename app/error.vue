<template>
  <div>
    <NuxtLayout>
      <div class="faixa falha">
        <TemaIcone :tema="naoExiste ? 5 : 1" class="figura" />
        <h1 class="titulo t2">{{ naoExiste ? 'Não achamos esta página' : 'O acervo está fora do ar por um instante' }}</h1>
        <p>{{ naoExiste ? (props.error.message && !/page not found/i.test(props.error.message) ? `${props.error.message} ` : '') + 'O endereço pode ter mudado. Procure pelo título ou pelo autor.' : 'A obra que você procura continua aqui, é o nosso banco de dados que não respondeu. Tente de novo em alguns minutos.' }}</p>
        <div>
          <button v-if="naoExiste" type="button" class="btn btn-ouro" @click="abrir()"><UiIcone nome="lupa" />Buscar no acervo</button>
          <button v-else type="button" class="btn btn-ouro" @click="recarregar">Tentar de novo</button>
          <button type="button" class="btn btn-linha" @click="clearError({ redirect: naoExiste ? '/biblioteca' : '/' })">{{ naoExiste ? 'Ver o acervo' : 'Ir para o início' }}</button>
        </div>
      </div>
    </NuxtLayout>
  </div>
</template>

<script setup lang="ts">
import type { NuxtError } from '#app'
import { setResponseHeader } from 'h3'

const props = defineProps<{ error: NuxtError }>()
const naoExiste = computed(() => props.error.statusCode === 404)
const { abrir } = useBusca()
const recarregar = () => window.location.reload()
useHead({ title: () => `${naoExiste.value ? 'Página não encontrada' : 'Fora do ar por um instante'} | Projeto Cantuária`, meta: [{ name: 'robots', content: 'noindex' }] })
// Falha passageira: nenhum cache guarda esta resposta e os robôs voltam depois
if (import.meta.server && !naoExiste.value) setResponseHeader(useRequestEvent()!, 'Retry-After', 300)
if (import.meta.server) setResponseHeader(useRequestEvent()!, 'Cache-Control', 'no-store')
</script>

<style scoped>
.falha { padding-block: clamp(48px, 8vw, 110px); display: flex; flex-direction: column; gap: 20px; align-items: flex-start; min-height: 60vh; }
.figura { width: 110px; height: 110px; }
.falha p { max-width: 52ch; font-size: 19px; }
.falha div { display: flex; flex-wrap: wrap; gap: 10px; }
</style>
