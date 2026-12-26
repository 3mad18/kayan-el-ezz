grant delete on public.contact_requests to authenticated;

drop policy if exists "Only the site admin can delete contact requests" on public.contact_requests;
create policy "Only the site admin can delete contact requests"
  on public.contact_requests for delete
  to authenticated
  using (public.is_site_admin());

notify pgrst, 'reload schema';
