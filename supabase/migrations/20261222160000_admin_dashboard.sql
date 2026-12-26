create table if not exists public.site_settings (
  id smallint primary key default 1 check (id = 1),
  country_name text not null check (char_length(country_name) between 2 and 100),
  country_code text not null check (char_length(country_code) between 2 and 10),
  phone_display text not null check (char_length(phone_display) between 7 and 40),
  phone_number text not null check (phone_number ~ '^[+]?[0-9]{7,16}$'),
  whatsapp_number text not null default ''
    check (whatsapp_number = '' or whatsapp_number ~ '^[0-9]{7,16}$'),
  updated_at timestamptz not null default now()
);

insert into public.site_settings (
  id,
  country_name,
  country_code,
  phone_display,
  phone_number,
  whatsapp_number
) values (
  1,
  'الولايات المتحدة الأمريكية',
  'USA',
  '+1 808 481 4483',
  '+18084814483',
  '18084814483'
) ON CONFLICT (id) DO NOTHING;

create table if not exists public.admin_users (
  user_id uuid primary key references auth.users (id) on delete cascade,
  created_at timestamptz not null default now()
);

create table if not exists public.contact_requests (
  id uuid primary key default gen_random_uuid(),
  full_name text not null,
  phone text not null,
  email text not null,
  service_type text not null,
  message text not null,
  status text not null default 'new'
    check (status in ('new', 'contacted', 'completed')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (char_length(btrim(full_name)) between 2 and 120),
  check (char_length(btrim(phone)) between 7 and 32),
  check (char_length(btrim(email)) between 5 and 254),
  check (char_length(btrim(service_type)) between 2 and 160),
  check (char_length(btrim(message)) between 10 and 5000)
);

create or replace function public.is_site_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.admin_users
    where user_id = (select auth.uid())
  );
$$;

create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists site_settings_set_updated_at on public.site_settings;
create trigger site_settings_set_updated_at
before update on public.site_settings
for each row execute function public.set_updated_at();

drop trigger if exists contact_requests_set_updated_at on public.contact_requests;
create trigger contact_requests_set_updated_at
before update on public.contact_requests
for each row execute function public.set_updated_at();

alter table public.site_settings enable row level security;
alter table public.admin_users enable row level security;
alter table public.contact_requests enable row level security;

revoke all on public.site_settings, public.admin_users, public.contact_requests
  from anon, authenticated;
revoke all on function public.is_site_admin() from public, anon, authenticated;
revoke all on function public.set_updated_at() from public, anon, authenticated;
grant execute on function public.is_site_admin() to authenticated;

grant select on public.site_settings to anon, authenticated;
grant update (country_name, country_code, phone_display, phone_number, whatsapp_number)
  on public.site_settings to authenticated;

grant select on public.admin_users to authenticated;

grant insert (full_name, phone, email, service_type, message)
  on public.contact_requests to anon, authenticated;
grant select on public.contact_requests to authenticated;
grant update (status) on public.contact_requests to authenticated;
grant delete on public.contact_requests to authenticated;

drop policy if exists "Anyone can read public contact settings" on public.site_settings;
create policy "Anyone can read public contact settings"
  on public.site_settings for select
  to anon, authenticated
  using (true);

drop policy if exists "Only the site admin can update contact settings" on public.site_settings;
create policy "Only the site admin can update contact settings"
  on public.site_settings for update
  to authenticated
  using (public.is_site_admin())
  with check (public.is_site_admin());

drop policy if exists "Authenticated users can read their own admin membership" on public.admin_users;
create policy "Authenticated users can read their own admin membership"
  on public.admin_users for select
  to authenticated
  using (user_id = (select auth.uid()));

drop policy if exists "Visitors can submit contact requests" on public.contact_requests;
create policy "Visitors can submit contact requests"
  on public.contact_requests for insert
  to anon, authenticated
  with check (
    char_length(btrim(full_name)) between 2 and 120
    and char_length(btrim(phone)) between 7 and 32
    and char_length(btrim(email)) between 5 and 254
    and char_length(btrim(service_type)) between 2 and 160
    and char_length(btrim(message)) between 10 and 5000
  );

drop policy if exists "Only the site admin can read contact requests" on public.contact_requests;
create policy "Only the site admin can read contact requests"
  on public.contact_requests for select
  to authenticated
  using (public.is_site_admin());

drop policy if exists "Only the site admin can update request status" on public.contact_requests;
create policy "Only the site admin can update request status"
  on public.contact_requests for update
  to authenticated
  using (public.is_site_admin())
  with check (public.is_site_admin());
