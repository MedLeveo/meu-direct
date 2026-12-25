-- Rode depois que o app estiver no ar. Troque os DOIS valores marcados.
-- O plano grátis da Vercel só agenda tarefa uma vez por dia; por isso quem chama o app a cada 5 minutos é o Supabase.

create extension if not exists pg_cron;
create extension if not exists pg_net;

select cron.schedule(
  'meu-direct',
  '*/5 * * * *',
  $$
  select net.http_post(
    url := 'https://SEU-APP.vercel.app/api/cron',
    headers := jsonb_build_object('Authorization', 'Bearer SEU_CRON_SECRET'),
    timeout_milliseconds := 30000
  );
  $$
);

-- Para conferir:  select status, return_message, start_time from cron.job_run_details order by start_time desc limit 5;
--                 select status_code, content from net._http_response order by created desc limit 5;
-- Para desligar:  select cron.unschedule('meu-direct');
