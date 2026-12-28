// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  compatibilityDate: '2024-11-01',
  devtools: { enabled: true },
  future: {
    compatibilityVersion: 4,
  },
  modules: [
    '@nuxtjs/tailwindcss',
    '@nuxtjs/supabase',
    '@vueuse/nuxt'
  ],
  app: {
    head: {
      htmlAttrs: {
        lang: 'pt-BR'
      },
      title: 'Projeto Cantuária: biblioteca anglicana gratuita em português',
      meta: [
        { charset: 'utf-8' },
        { name: 'viewport', content: 'width=device-width, initial-scale=1' },
        { name: 'description', content: 'Livros de Oração, livros, artigos, jornais antigos e documentos anglicanos em português. Abra o PDF ou leia na tela, grátis e sem cadastro.' },
        { name: 'theme-color', content: '#1E2C5C' },
        { name: 'format-detection', content: 'telephone=no' },
        // SEO Open Graph
        { property: 'og:type', content: 'website' },
        { property: 'og:title', content: 'Projeto Cantuária: biblioteca anglicana gratuita em português' },
        { property: 'og:description', content: 'Livros de Oração, artigos, jornais antigos e documentos. Grátis e sem cadastro.' },
        { property: 'og:image', content: 'https://cantuaria.caminhoanglicano.com.br/og-image.jpg' },
        { property: 'og:site_name', content: 'Projeto Cantuária' },
        { property: 'og:locale', content: 'pt_BR' },
        // Twitter
        { name: 'twitter:card', content: 'summary_large_image' },
        { name: 'twitter:title', content: 'Projeto Cantuária' },
        { name: 'twitter:description', content: 'Biblioteca anglicana em português, grátis e sem cadastro.' }
      ],
      link: [
        { rel: 'icon', type: 'image/x-icon', href: '/favicon.ico' },
        { rel: 'icon', type: 'image/svg+xml', href: '/favicon.svg' },
        { rel: 'apple-touch-icon', href: '/apple-touch-icon.png' },
        { rel: 'preconnect', href: 'https://fonts.googleapis.com' },
        { rel: 'preconnect', href: 'https://fonts.gstatic.com', crossorigin: '' },
        { rel: 'stylesheet', href: 'https://fonts.googleapis.com/css2?family=Baskervville:ital,wght@0,400..700;1,400..700&family=Hanken+Grotesk:wght@400;500;600;700&family=Literata:ital,opsz,wght@0,7..72,400;0,7..72,600;1,7..72,400&display=swap' }
      ]
    }
  },

  // Cache & Performance Rules
  routeRules: {
    // Static pages with SWR (Stale-While-Revalidate)
    '/': { swr: 3600 }, // 1 hour cache
    // Sem cache de página: na Vercel ele ignora ?q=, ?tema= etc. e todo filtro receberia a mesma lista.
    // Os dados já ficam 1 minuto em memória (server/utils/acervo.ts).
    '/biblioteca': { isr: false },
    '/autores': { swr: 600 },
    '/temas': { swr: 600 },
    '/temas/**': { swr: 600 },
    '/publicacoes': { swr: 600 },
    // Endereços antigos
    '/categorias': { redirect: { to: '/temas', statusCode: 301 } },
    '/pesquisa': { redirect: { to: '/biblioteca', statusCode: 301 } },
    '/contribuir': { static: true },
    '/sitemap.xml': { swr: 3600 },
    '/llms.txt': { swr: 3600 },
    '/acervo.json': { swr: 3600 },
    '/api/acervo': { swr: 300 },
    '/documento/*/texto.md': { swr: 600 },
    '/api/stats': { cache: { maxAge: 600 } },
    
    // API Caching (Short lived for faster updates)
    '/api/categories': { cache: { maxAge: 60 } },
    '/api/authors': { cache: { maxAge: 60 } },
    '/api/documents': { cache: { maxAge: 60 } },
    
    // API Detalhes: Desativamos cache no navegador para evitar dados antigos (304) 
    // após limpeza do cache do servidor via Admin
    '/api/documents/publish': { cache: false },
    '/api/documents/batch-delete': { cache: false },
    '/api/documents/request-removal': { cache: false },
    '/api/documents/view': { cache: false },
    '/api/documents/**': { cache: false }, 
    '/api/authors/**': { cache: false },
    '/api/publications/**': { cache: false },
    
    // Videos (cache apenas via defineCachedEventHandler no handler GET)
    '/api/videos': { cache: false },
    '/api/videos/**': { cache: false },
    '/api/playlists': { cache: false },
    '/api/playlists/**': { cache: false },
    '/videos': { isr: false }, // usa ?playlist= e ?q=
    '/videos/**': { swr: 600 },

    // Document & Author Pages (SWR for better SEO)
    '/documento/**': { swr: 600 },
    '/autores/**': { swr: 600 },
    '/publicacao/**': { swr: 600 }
  },

  runtimeConfig: {
    // Private keys are only available on the server
    supabaseServiceKey: process.env.SUPABASE_SERVICE_KEY,
    anthropicApiKey: process.env.ANTHROPIC_API_KEY,
    // Modelos opcionais (padrão: Haiku 5.5 na transcrição, Sonnet 5.5 nos metadados)
    anthropicOcrModel: process.env.ANTHROPIC_OCR_MODEL,
    anthropicMetadataModel: process.env.ANTHROPIC_METADATA_MODEL,
    youtubeApiKey: process.env.YOUTUBE_API_KEY,

    // Public keys are exposed to the client
    public: {
      supabaseUrl: process.env.SUPABASE_URL,
      supabaseKey: process.env.SUPABASE_KEY,
    }
  },
  supabase: {
    redirect: false
  },
  nitro: {
    // Cada parte da transcrição leva de 20 s a ~2 min no Claude
    vercel: {
      functions: {
        maxDuration: 300
      },
      // Fila de retranscrição (server/utils/transcription-queue.ts). Sem itens na fila, só faz uma consulta.
      config: {
        version: 3,
        crons: [{ path: '/api/cron/transcription', schedule: '*/2 * * * *' }]
      }
    }
  },
  css: ['~/assets/css/main.css'],
  build: {
    transpile: ['pdfjs-dist']
  },
  vite: {
    optimizeDeps: {
      include: ['pdfjs-dist']
    }
  },
  postcss: {
    plugins: {
      tailwindcss: {},
      autoprefixer: {},
    },
  },
})
