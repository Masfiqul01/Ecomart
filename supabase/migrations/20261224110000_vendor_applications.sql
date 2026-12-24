-- Vendor applications: prerequisite record for a vendor registration
-- application, captured for admin review alongside vendor_profiles and
-- vendor_documents.
--
-- This migration is idempotent (create if not exists / drop policy if
-- exists), so it is safe to run on the production project where the table
-- may already exist, and it makes the table reproducible from the repo on
-- a fresh project. Columns mirror the registration flow
-- (app/types/vendor.ts: personal + business details); payout and document
-- details live in vendor_payout_methods / vendor_documents, never here.

create extension if not exists pgcrypto;

create table if not exists public.vendor_applications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  full_legal_name text not null,
  business_name text not null,
  shop_name text not null,
  email text not null,
  phone text not null,
  phone_verified boolean not null default false,
  email_verified boolean not null default false,
  business_type text,
  business_category text,
  address text,
  postal_code text,
  status text not null default 'pending'
    check (status in ('pending', 'approved', 'rejected')),
  reviewed_by uuid references public.profiles (id) on delete set null,
  reviewed_at timestamptz,
  rejection_reason text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists vendor_applications_user_id_idx
  on public.vendor_applications (user_id);

create index if not exists vendor_applications_status_idx
  on public.vendor_applications (status);

-- Keep updated_at current (function defined in core_identity; recreate
-- idempotently so this file also works standalone).
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists set_vendor_applications_updated_at
  on public.vendor_applications;
create trigger set_vendor_applications_updated_at
  before update on public.vendor_applications
  for each row execute function public.set_updated_at();

alter table public.vendor_applications enable row level security;

-- Applicant can see/manage their own application; admins see/manage all.
drop policy if exists "vendor_applications_all_own_or_admin"
  on public.vendor_applications;
create policy "vendor_applications_all_own_or_admin"
  on public.vendor_applications
  for all using (user_id = auth.uid() or public.is_admin())
  with check (user_id = auth.uid() or public.is_admin());
