-- Schema opcional para integração do CRM e CMS da Resets no Supabase.
-- Execute no SQL Editor do projeto Supabase.
-- Segurança: utiliza RLS para permitir inserção pública apenas em `quotes`,
-- leitura pública apenas de projetos/depoimentos publicados e gestão completa
-- somente para usuários autenticados no Supabase Auth.

create table if not exists public.quotes (
  id text primary key,
  created_at timestamptz not null default now(),
  service_key text not null,
  service_name text not null,
  answers jsonb not null default '[]'::jsonb,
  contact_name text not null,
  company text not null default '',
  phone text not null,
  city text not null,
  description text not null,
  timeline text not null,
  budget_range text,
  reference_url text,
  attachment_name text,
  status text not null default 'Novo contato'
    check (status in (
      'Novo contato',
      'Em atendimento',
      'Em negociação',
      'Proposta enviada',
      'Contrato fechado',
      'Oportunidade perdida'
    )),
  notes text
);

create table if not exists public.projects (
  id text primary key,
  slug text not null unique,
  name text not null,
  category text not null,
  description text not null,
  problem text not null default '',
  solution text not null default '',
  technologies text[] not null default '{}',
  image_url text,
  demo_url text,
  interactive_demo text,
  logo_key text,
  published boolean not null default true,
  featured boolean not null default false,
  display_order integer not null default 10,
  updated_at timestamptz not null default now()
);

create table if not exists public.testimonials (
  id text primary key,
  created_at timestamptz not null default now(),
  client_name text not null,
  company text not null,
  quote text not null,
  photo_url text,
  external_rating_label text,
  external_rating_url text,
  published boolean not null default false
);

alter table public.quotes enable row level security;
alter table public.projects enable row level security;
alter table public.testimonials enable row level security;

-- Visitantes podem enviar solicitações de orçamento
create policy "public_insert_quotes" on public.quotes
  for insert to anon, authenticated
  with check (true);

-- Somente usuários autenticados (admins) podem consultar e gerenciar orçamentos
create policy "auth_manage_quotes" on public.quotes
  for all to authenticated
  using (true)
  with check (true);

-- Visitantes podem ler apenas projetos publicados
create policy "public_read_published_projects" on public.projects
  for select to anon, authenticated
  using (published = true);

-- Admins autenticados gerenciam todos os projetos
create policy "auth_manage_projects" on public.projects
  for all to authenticated
  using (true)
  with check (true);

-- Visitantes podem ler apenas depoimentos publicados
create policy "public_read_published_testimonials" on public.testimonials
  for select to anon, authenticated
  using (published = true);

-- Admins autenticados gerenciam todos os depoimentos
create policy "auth_manage_testimonials" on public.testimonials
  for all to authenticated
  using (true)
  with check (true);
