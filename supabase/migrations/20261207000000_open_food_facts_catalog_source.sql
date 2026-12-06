-- Licensed catalog provenance for imported Open Food Facts products.
-- The source database is ODbL and product images are CC BY-SA 3.0.
alter table public.products add column if not exists source_name text;
alter table public.products add column if not exists source_url text;
alter table public.products add column if not exists source_license text;
alter table public.products add column if not exists external_id text;

create unique index if not exists products_source_external_idx
  on public.products (source_name, external_id)
  where external_id is not null;
