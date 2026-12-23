-- Make contact request email optional and country required.

alter table public.contact_requests
  alter column email drop not null;

alter table public.contact_requests
  add column if not exists country text;

update public.contact_requests
  set country = 'Unknown'
  where country is null;

alter table public.contact_requests
  alter column country set not null;

alter table public.contact_requests
  drop constraint if exists contact_requests_country_check;

alter table public.contact_requests
  add constraint contact_requests_country_check
  check (char_length(btrim(country)) between 2 and 100);

revoke all on public.contact_requests from anon, authenticated;
grant insert (full_name, phone, email, country, service_type, message)
  on public.contact_requests to anon, authenticated;
grant select on public.contact_requests to authenticated;
grant update (status) on public.contact_requests to authenticated;

drop policy if exists "Visitors can submit contact requests" on public.contact_requests;
create policy "Visitors can submit contact requests"
  on public.contact_requests for insert
  to anon, authenticated
  with check (
    char_length(btrim(full_name)) between 2 and 120
    and char_length(btrim(phone)) between 7 and 32
    and (email is null or char_length(btrim(email)) between 5 and 254)
    and char_length(btrim(country)) between 2 and 100
    and char_length(btrim(service_type)) between 2 and 160
    and char_length(btrim(message)) between 10 and 5000
  );
