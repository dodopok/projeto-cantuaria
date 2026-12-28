<template>
  <main class="entrada">
    <form class="cartao" @submit.prevent="handleLogin">
      <NuxtLink to="/" aria-label="Projeto Cantuária, início"><SimboloCantuaria :tamanho="56" /></NuxtLink>
      <h1 class="titulo t2">Área da curadoria</h1>
      <label>E-mail<input v-model="email" class="campo" type="email" autocomplete="username" required></label>
      <label>Senha<input v-model="password" class="campo" type="password" autocomplete="current-password" required></label>
      <p v-if="error" role="alert" class="erro">{{ error }}</p>
      <button type="submit" class="btn btn-tinta" :disabled="loading">{{ loading ? 'Entrando…' : 'Entrar' }}</button>
    </form>
  </main>
</template>

<script setup>
const supabase = useSupabaseClient()
const user = useSupabaseUser()
const email = ref('')
const password = ref('')
const error = ref(null)
const loading = ref(false)

useSeoMeta({
  title: 'Entrar | Projeto Cantuária',
  robots: 'noindex, nofollow'
})

// Se já estiver logado, manda pro admin
onMounted(() => {
  watchEffect(() => {
    if (user.value) {
      navigateTo('/admin')
    }
  })
})

const handleLogin = async () => {
  loading.value = true
  error.value = null
  
  try {
    const { data, error: authError } = await supabase.auth.signInWithPassword({
      email: email.value,
      password: password.value
    })

    if (authError) {
      error.value = 'E-mail ou senha incorretos.'
      return
    }
    
    // Se chegou aqui com data.user, o login foi um sucesso total
    if (data?.user) {
      await navigateTo('/admin', { replace: true })
    }
  } catch (err) {
    error.value = 'Não deu para entrar agora. Tente de novo.'
  } finally {
    loading.value = false
  }
}
</script>

<style scoped>
.entrada { min-height: 100dvh; display: grid; place-items: center; align-content: center; padding: 24px; background: var(--azul); }
.cartao { width: min(420px, 100%); background: #fff; border-radius: 24px; padding: 32px; display: flex; flex-direction: column; gap: 18px; }
label { font-weight: 700; display: flex; flex-direction: column; gap: 6px; }
label .campo { font-weight: 400; }
.erro { color: var(--rubi); font-weight: 600; }
</style>
