-- Situação dos direitos da obra, informada pelo responsável pelo acervo (vai no pedido ao modelo).
alter table public.transcription_queue add column if not exists rights_note text;
