alter table public.products add column if not exists is_demo boolean not null default false;

comment on column public.products.is_demo is 'Internal showcase-catalog marker. Demo rows must not be represented as fulfilled marketplace inventory.';
