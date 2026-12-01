create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, role, full_name, phone, email_verified, phone_verified)
  values (
    new.id,
    'customer',
    new.raw_user_meta_data ->> 'full_name',
    new.raw_user_meta_data ->> 'phone',
    new.email_confirmed_at is not null,
    new.phone_confirmed_at is not null
  );
  return new;
end;
$$;

create or replace function public.guard_profile_role_changes()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  if new.role is distinct from old.role
    and coalesce(auth.role(), '') <> 'service_role'
    and current_user not in ('postgres', 'supabase_admin')
    and not public.is_admin()
  then
    raise exception 'Profile role changes require server authorization'
      using errcode = '42501';
  end if;

  return new;
end;
$$;

drop trigger if exists guard_profile_role_changes on public.profiles;

create trigger guard_profile_role_changes
  before update of role on public.profiles
  for each row execute function public.guard_profile_role_changes();
