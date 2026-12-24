-- Vendor registration documents: make sure the private storage bucket, its
-- RLS policies and the vendor_documents record table exist.
--
-- The original definitions live in:
--   20260725150531_core_identity.sql        (vendor_documents table + RLS)
--   20260725151223_storage_buckets_identity.sql (vendor-documents bucket + RLS)
-- This migration is idempotent, so it is safe to run on a project where those
-- already applied, and it repairs a project where the bucket/table is missing
-- (registration uploads then fail gracefully in the app until this is applied).
--
-- Documents are KYC (ID front/back, payout verification): the bucket stays
-- PRIVATE. vendor_documents.file_path stores the object path
-- ({vendor_id}/{doc_type}-{timestamp}.{ext}); admins/vendors view files via
-- short-lived signed URLs, never a public URL on the vendor profile.

-- Record table (no-op if core_identity already created it).
create table if not exists public.vendor_documents (
  id uuid primary key default gen_random_uuid(),
  vendor_id uuid not null references public.vendor_profiles (id) on delete cascade,
  doc_type vendor_doc_type not null,
  file_path text not null,
  status document_status not null default 'pending',
  uploaded_at timestamptz not null default now()
);

create index if not exists vendor_documents_vendor_id_idx
  on public.vendor_documents (vendor_id);

alter table public.vendor_documents enable row level security;

drop policy if exists "vendor_documents_all_own_or_admin" on public.vendor_documents;
create policy "vendor_documents_all_own_or_admin" on public.vendor_documents
  for all using (vendor_id = auth.uid() or public.is_admin())
  with check (vendor_id = auth.uid() or public.is_admin());

-- Private bucket: JPG/PNG/PDF, 10MB — matches lib/vendor-documents.ts.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'vendor-documents',
  'vendor-documents',
  false,
  10485760,
  array['image/jpeg', 'image/png', 'application/pdf']
)
on conflict (id) do update
  set public = excluded.public,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

-- Storage RLS: owning vendor (first path segment = vendor id) + admin only.
drop policy if exists "vendor_documents_select_own_or_admin" on storage.objects;
create policy "vendor_documents_select_own_or_admin" on storage.objects
  for select using (
    bucket_id = 'vendor-documents'
    and ((storage.foldername(name))[1] = auth.uid()::text or public.is_admin())
  );

drop policy if exists "vendor_documents_write_own" on storage.objects;
create policy "vendor_documents_write_own" on storage.objects
  for insert with check (
    bucket_id = 'vendor-documents' and (storage.foldername(name))[1] = auth.uid()::text
  );

drop policy if exists "vendor_documents_update_own_or_admin" on storage.objects;
create policy "vendor_documents_update_own_or_admin" on storage.objects
  for update using (
    bucket_id = 'vendor-documents'
    and ((storage.foldername(name))[1] = auth.uid()::text or public.is_admin())
  );

drop policy if exists "vendor_documents_delete_own_or_admin" on storage.objects;
create policy "vendor_documents_delete_own_or_admin" on storage.objects
  for delete using (
    bucket_id = 'vendor-documents'
    and ((storage.foldername(name))[1] = auth.uid()::text or public.is_admin())
  );
