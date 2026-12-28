-- Coloca na fila as obras cujo texto ainda é da extração antiga (limite de 8.192 tokens
-- de saída) e parou antes do fim, entrou em repetição ou ficou vazio. Pode rodar de novo:
-- obras já na fila ou já retranscritas são ignoradas.
insert into public.transcription_queue (document_id, reason)
select id, reason from (
  select d.id,
    case
      when coalesce(trim(d.content_markdown), '') = '' then 'vazio'
      when d.content_markdown ~ '(\.\s?){200,}' then 'pontos repetidos'
      when length(d.content_markdown) >= 20000 then 'no limite de tamanho'
      when length(d.content_markdown) < 20000 and (o.metadata->>'size')::bigint > 2000000 then 'curto para o tamanho do PDF'
    end as reason
  from public.documents d
  left join storage.objects o on o.bucket_id = 'documents' and d.file_url like '%/documents/' || o.name
  where d.status = 'published'
    and lower(split_part(d.file_url, '?', 1)) like '%.pdf'
    and d.transcribed_at is null
    and d.transcription_status is distinct from 'complete'
) s
where reason is not null
on conflict (document_id) do nothing;
