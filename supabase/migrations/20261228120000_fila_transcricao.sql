-- Fila de retranscrição em segundo plano (server/utils/transcription-queue.ts).
-- Só cria uma tabela nova: não altera documents nem o que está publicado.
create table if not exists public.transcription_queue (
  document_id uuid primary key references public.documents(id) on delete cascade,
  status text not null default 'queued'
    check (status in ('queued', 'preparing', 'active', 'finishing', 'done', 'review', 'error', 'skipped')),
  priority integer not null default 100,
  reason text,
  page_count integer,
  attempts integer not null default 0,
  -- Cópia do texto anterior, para poder desfazer
  previous_markdown text,
  previous_chars integer,
  new_chars integer,
  input_tokens bigint,
  output_tokens bigint,
  error text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_transcription_queue_status on public.transcription_queue(status, priority, created_at);

alter table public.transcription_queue enable row level security;
drop policy if exists "Admin full access transcription_queue" on public.transcription_queue;
create policy "Admin full access transcription_queue" on public.transcription_queue
  for all using (public.is_admin()) with check (public.is_admin());

comment on table public.transcription_queue is
  'Fila de retranscrição. Desfazer: update documents d set content_markdown = q.previous_markdown from transcription_queue q where q.document_id = d.id and q.status = ''done''';
