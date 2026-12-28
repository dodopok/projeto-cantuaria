-- Modelo por obra na fila de retranscrição (vazio = padrão do site).
alter table public.transcription_queue add column if not exists model text;
