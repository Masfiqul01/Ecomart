alter table public.products add column if not exists price_is_estimated boolean not null default false;
alter table public.products add column if not exists price_currency text not null default 'BDT';
alter table public.products add column if not exists price_source_note text;

comment on column public.products.price_is_estimated is 'True when price is a catalog estimate rather than a live supplier quote.';
