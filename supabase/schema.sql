-- Ejecutar una vez en Supabase → SQL Editor → New query → Run

create table if not exists public.confirmaciones (
  id          bigint generated always as identity primary key,
  created_at  timestamptz not null default now(),
  nombre      text not null check (char_length(nombre) between 1 and 100),
  asiste      boolean not null default true,
  mensaje     text check (char_length(mensaje) <= 1000)
);

create table if not exists public.sugerencias_musica (
  id          bigint generated always as identity primary key,
  created_at  timestamptz not null default now(),
  cancion     text not null check (char_length(cancion) between 1 and 150),
  artista     text check (char_length(artista) <= 150),
  nombre      text check (char_length(nombre) <= 100)
);

-- Seguridad: nadie puede LEER los datos desde afuera.
-- Las funciones de /api usan la service_role key (que saltea RLS).
-- Si en cambio usás la anon key, estas políticas permiten solo INSERTAR.
alter table public.confirmaciones     enable row level security;
alter table public.sugerencias_musica enable row level security;

drop policy if exists "insertar confirmaciones" on public.confirmaciones;
create policy "insertar confirmaciones" on public.confirmaciones
  for insert to anon with check (true);

drop policy if exists "insertar sugerencias" on public.sugerencias_musica;
create policy "insertar sugerencias" on public.sugerencias_musica
  for insert to anon with check (true);

-- Vista práctica para los novios (Table Editor → resumen)
create or replace view public.resumen_confirmaciones
with (security_invoker = true) as
select
  count(*) filter (where asiste)     as van,
  count(*) filter (where not asiste) as no_van,
  count(*)                           as total
from public.confirmaciones;
