-- Gastos Du Duu Loop — esquema inicial.
-- Pegar completo en Supabase → SQL Editor → Run.
-- Es idempotente: se puede volver a correr sin romper nada.

create table if not exists public.expenses (
  id            uuid primary key default gen_random_uuid(),
  user_id       uuid not null default auth.uid()
                references auth.users (id) on delete cascade,
  spent_on      date not null,
  category      text not null
                check (category in ('merc', 'insumos', 'nomina', 'renta', 'eventos', 'otros')),
  note          text not null default '',
  -- El monto va en CENTAVOS (entero). Sumar enteros no acumula error de
  -- redondeo; numeric/float si. La app convierte al mostrar.
  amount_cents  integer not null check (amount_cents > 0),
  created_at    timestamptz not null default now()
);

-- Sin esto, la anon key que viaja en el front podria leer todo.
alter table public.expenses enable row level security;

drop policy if exists expenses_select on public.expenses;
create policy expenses_select on public.expenses
  for select using (auth.uid() = user_id);

drop policy if exists expenses_insert on public.expenses;
create policy expenses_insert on public.expenses
  for insert with check (auth.uid() = user_id);

drop policy if exists expenses_update on public.expenses;
create policy expenses_update on public.expenses
  for update using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists expenses_delete on public.expenses;
create policy expenses_delete on public.expenses
  for delete using (auth.uid() = user_id);

create index if not exists expenses_user_date_idx
  on public.expenses (user_id, spent_on desc);
