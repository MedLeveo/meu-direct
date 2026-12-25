-- Rode inteiro no SQL Editor do Supabase. Pode rodar de novo sem apagar nada.

create table if not exists public.automacoes (
  id uuid primary key default gen_random_uuid(),
  nome text not null,
  palavras text[] not null check (cardinality(palavras) > 0),
  media_id text,                       -- vazio = vale para todos os posts
  resposta_publica text,               -- resposta embaixo do comentário (opcional)
  abertura text not null,              -- primeira mensagem do direct
  botao text not null default 'Quero receber',
  entrega text not null,               -- mensagem que leva o link
  link_titulo text not null default 'Abrir material',
  link_url text not null check (link_url ~ '^https://'),
  lembrete text,                       -- vazio = sem lembrete
  lembrete_minutos int not null default 60 check (lembrete_minutos between 15 and 1320),
  ativa boolean not null default true,
  criado_em timestamptz not null default now()
);

create table if not exists public.entregas (
  id uuid primary key default gen_random_uuid(),
  automacao_id uuid not null references public.automacoes(id) on delete cascade,
  comentario_id text not null unique,  -- a Meta pode avisar duas vezes do mesmo comentário
  pessoa_id text not null,
  username text,
  texto text not null default '',
  status text not null default 'recebido'
    check (status in ('recebido', 'enviando', 'abertura', 'entregando', 'entregue', 'repetido', 'falhou')),
  erro text,
  respondeu_em timestamptz,
  entregue_em timestamptz,
  aberto_em timestamptz,
  lembrete_em timestamptz,
  criado_em timestamptz not null default now()
);

create index if not exists entregas_pessoa on public.entregas (pessoa_id, criado_em desc);
create index if not exists entregas_automacao on public.entregas (automacao_id, criado_em desc);
create index if not exists entregas_fila on public.entregas (status, criado_em);

-- Números do painel, prontos por automação.
create or replace view public.resumo with (security_invoker = true) as
select
  a.id as automacao_id,
  count(e.id) filter (where e.status <> 'repetido')::int as comentarios,
  count(e.id) filter (where e.status = 'entregue')::int as entregues,
  count(e.id) filter (where e.aberto_em is not null)::int as abriram,
  count(e.id) filter (where e.status = 'falhou')::int as falhas
from public.automacoes a
left join public.entregas e on e.automacao_id = a.id
group by a.id;

-- Só o servidor acessa. Sem política, a chave pública não lê nem grava nada.
alter table public.automacoes enable row level security;
alter table public.entregas enable row level security;
revoke all on public.automacoes, public.entregas, public.resumo from anon, authenticated;
grant usage on schema public to service_role;
grant select, insert, update, delete on public.automacoes, public.entregas to service_role;
grant select on public.resumo to service_role;
