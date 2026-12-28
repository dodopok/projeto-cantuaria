# 📖 Projeto Cantuária (Biblioteca Digital Anglicana)

O **Projeto Cantuária** é uma plataforma digital centralizada para a preservação e disseminação da produção intelectual, litúrgica e histórica anglicana em língua portuguesa. Como o braço literário do ecossistema [Caminho Anglicano](https://www.caminhoanglicano.com.br/), o projeto une uma estética acadêmica refinada com tecnologias de ponta para tornar séculos de tradição acessíveis a todos.

## 🛠 Stack Tecnológica

- **Framework:** [Nuxt 3](https://nuxt.com/) (Vue.js) com renderização híbrida (SSR/SWR).
- **Estilização:** [Tailwind CSS](https://tailwindcss.com/) com foco em a identidade do Cantuária (**Baskervville** nos títulos, **Hanken Grotesk** na interface e **Literata** na leitura). Cores e classes em `app/assets/css/main.css`.
- **Backend & Database:** [Supabase](https://supabase.com/) (PostgreSQL) com Full-Text Search e Row Level Security (RLS).
- **Processamento de IA (Claude / Anthropic):**
  - **Transcrição integral:** o PDF é dividido em faixas de páginas (`server/lib/transcription-core.mjs`) e cada faixa é transcrita para Markdown (padrão: Claude Haiku 5.5). As partes ficam em `transcription_chunks`, então dá para retomar e não há limite de tamanho do documento.
  - **Metadados:** título, autores, categoria (reaproveitando as existentes), tags, resumo, ano, idioma e tipo com saída estruturada (padrão: Claude Sonnet 5.5).
  - **Fila em segundo plano:** o que estiver em `transcription_queue` é retranscrito pelo próprio site (cron a cada 2 min, `server/utils/transcription-queue.ts`), com cópia do texto anterior em `previous_markdown`. `supabase/scripts/enfileirar-textos-cortados.sql` seleciona os textos cortados.
  - **Reprocessamento em lote:** `node scripts/retranscrever-acervo.mjs --truncated --out ./retranscricoes` (simulação; `--apply` grava no banco).
- **Ícones:** [Lucide Vue Next](https://lucide.dev/).

## 🏛️ Funcionalidades Principais

- **Acervo por tema:** 11 temas (`shared/utils/temas.ts`) que agrupam as categorias do banco, com filtros de tipo, época, idioma e autor.
- **Busca inteligente:** roda no navegador sobre um índice leve (`/api/acervo`), entende "jornal 1894" ou "livro de oração em inglês", tolera erro de grafia e também procura dentro dos textos. Regras em `shared/utils/busca.ts`.
- **Autores sem repetição:** grafias diferentes do mesmo nome são reunidas em `shared/utils/acervo.ts` (`MESMA_PESSOA`).
- **Para IAs:** `/llms.txt`, `/acervo.json` e `/documento/{slug}/texto.md`.
- **Sistema de Leitura Multi-modal:**
  - **Visualizador de PDF:** Experiência imersiva em tela cheia com suporte a gestos mobile.
  - **Transcrição em Texto:** Leitura fluida de transcrições Markdown para melhor acessibilidade e indexação.
- **Painel Administrativo Robusto:**
  - **Batch Actions:** Análise de metadados e transcrição integral em massa via Claude.
  - **Gestão de Acervo:** Fluxo de revisão de sugestões, edição manual de transcrições e geração de capas institucionais.
  - **Otimização de Performance:** Listagens administrativas ultrarrápidas através de seleção cirúrgica de colunas e colunas virtuais (`has_markdown`).

## 🚀 Performance & SEO

- **Estratégia de Cache:** Implementação agressiva de cache via **Nitro/SWR** com invalidação total e automática sempre que o acervo é atualizado no Admin.
- **Banco fora do ar:** as rotas públicas respondem 503 (`bancoForaDoAr`), nunca "não encontrada".
- **SEO Avançado:** SSR completo para indexação de transcrições, Sitemap XML dinâmico e metadados Open Graph ricos para compartilhamento social (WhatsApp, Twitter, etc.).
- **Economia de Banda:** Uso de **Computed Columns** no PostgreSQL para verificar status de documentos sem baixar conteúdos pesados.

## 🔒 Arquitetura de Segurança

- **Papel de administrador:** definido em `app_metadata.role = 'admin'` no Supabase Auth (só a service role altera). O mesmo critério vale no servidor (`server/utils/auth.ts`) e no RLS (`public.is_admin()`).
- **Server-Side:** as rotas em `server/api` usam a `SERVICE_ROLE_KEY`, por isso `server/middleware/admin-guard.ts` bloqueia por padrão: `/api/admin/**` e qualquer escrita (POST/PUT/PATCH/DELETE) exigem administrador, exceto as rotas públicas listadas no próprio arquivo.
- **Client-Side:** RLS garante que o público só leia obras publicadas e só envie sugestões (`status = 'pending'`) e arquivos em `documents/uploads/`.
- **Migrações:** mudanças de banco ficam em `supabase/migrations/` (os `.sql` da raiz são histórico).

## 🚀 Como Iniciar

1. **Instalação:**
   ```bash
   npm install
   ```

2. **Configuração:**
   Crie um arquivo `.env` baseado no `.env.example` e preencha as credenciais:
   ```env
   SUPABASE_URL=...
   SUPABASE_KEY=...
   SUPABASE_SERVICE_KEY=...
   ANTHROPIC_API_KEY=...
   YOUTUBE_API_KEY=...
   ```

3. **Banco de Dados:**
   Execute os scripts SQL na pasta raiz (seguindo a ordem de schema) no seu painel Supabase para configurar as tabelas, funções virtuais e índices de busca.

4. **Desenvolvimento:**
   ```bash
   npm run dev
   ```

---
*Parte da iniciativa [Caminho Anglicano](https://www.caminhoanglicano.com.br/). Ad Majorem Dei Gloriam.*
