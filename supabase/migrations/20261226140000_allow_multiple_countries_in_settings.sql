-- Allow storing two countries (name and code) in public.site_settings.
alter table public.site_settings
  drop constraint if exists site_settings_country_name_check,
  drop constraint if exists site_settings_country_code_check;

alter table public.site_settings
  add constraint site_settings_country_name_check
    check (char_length(country_name) between 2 and 150),
  add constraint site_settings_country_code_check
    check (char_length(country_code) between 2 and 24);

notify pgrst, 'reload schema';
