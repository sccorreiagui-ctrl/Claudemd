-- Esquema PROPOSTO (não aplicado). Requer autorização para criar o projeto Supabase.
-- Leitura pública somente dos produtos publicados; escrita apenas via service_role (fora do site).
create table if not exists public.catalog_products (
  id text primary key,
  published boolean not null default false,
  payload jsonb not null,
  updated_at timestamptz not null default now()
);
alter table public.catalog_products enable row level security;
create policy "leitura publica de publicados" on public.catalog_products
  for select to anon using (published = true);
-- Nenhuma policy de insert/update/delete para anon/authenticated.
