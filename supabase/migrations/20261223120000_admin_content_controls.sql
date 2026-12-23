alter table public.site_settings
  add column if not exists whatsapp_default_message text,
  add column if not exists hero_content jsonb,
  add column if not exists service_content jsonb,
  add column if not exists social_links jsonb;

grant update (
  whatsapp_default_message,
  hero_content,
  service_content,
  social_links
) on public.site_settings to authenticated;

notify pgrst, 'reload schema';
