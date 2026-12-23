'use client';

import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  SITE_CONTENT,
  type ContactSettings,
  type EditableServiceContent,
  type HeroContent,
  type SocialLinks
} from '@/data/site-content';
import { getSupabaseBrowserClient, getSupabaseConfigurationError } from '@/lib/supabase';

type SettingsStatus = 'loading' | 'ready' | 'error' | 'unconfigured';

interface ContactSettingsContextValue {
  settings: ContactSettings;
  siteContent: SiteContentSettings;
  siteContentReady: boolean;
  siteContentError: string | null;
  status: SettingsStatus;
  error: string | null;
  refreshSettings: () => Promise<boolean>;
}

interface SiteContentSettings {
  hero: HeroContent;
  services: EditableServiceContent[];
  socialLinks: SocialLinks;
}

interface ContactSettingsRow {
  country_name: string;
  country_code: string;
  phone_display: string;
  phone_number: string;
  whatsapp_number: string;
}

interface SiteContentRow {
  whatsapp_default_message: string | null;
  hero_content: unknown;
  service_content: unknown;
  social_links: unknown;
}

function getRecord(value: unknown): Record<string, unknown> | null {
  return value !== null && typeof value === 'object' && !Array.isArray(value)
    ? value as Record<string, unknown>
    : null;
}

function getText(record: Record<string, unknown> | null, key: string, fallback: string, maxLength: number) {
  const value = record?.[key];
  return typeof value === 'string' && value.trim().length > 0 && value.length <= maxLength
    ? value
    : fallback;
}

function getSafeSocialUrl(value: unknown) {
  if (typeof value !== 'string' || value.trim() === '') return '';
  try {
    const url = new URL(value);
    return url.protocol === 'https:' ? url.toString() : '';
  } catch {
    return '';
  }
}

function parseSocialLinks(value: unknown): SocialLinks {
  const social = getRecord(value);
  return {
    instagram: getSafeSocialUrl(social?.instagram),
    linkedin: getSafeSocialUrl(social?.linkedin),
    facebook: getSafeSocialUrl(social?.facebook)
  };
}

function getDefaultSiteContent(): SiteContentSettings {
  return {
    hero: SITE_CONTENT.hero,
    services: SITE_CONTENT.services.map((service) => ({
      ...service,
      visible: true,
    })),
    socialLinks: { instagram: '', linkedin: '', facebook: '' }
  };
}

function parseSiteContent(row: SiteContentRow): SiteContentSettings {
  const hero = getRecord(row.hero_content);
  const social = getRecord(row.social_links);
  const savedServices = Array.isArray(row.service_content) && row.service_content.length > 0
    ? row.service_content
    : null;
  const services = savedServices
    ? savedServices.flatMap((item, index) => {
        const saved = getRecord(item);
      if (!saved) return [];
      const id = saved.id;
      if (typeof id !== 'string' || id.length > 80) return [];

        const original = SITE_CONTENT.services.find((service) => service.id === id);
        const fallbackNumber = String(index + 1).padStart(2, '0');
        const base = original ?? {
          id,
          number: typeof saved.number === 'string' && saved.number.length <= 4 ? saved.number : fallbackNumber,
          icon: 'layers' as const,
          title: '',
          shortDesc: '',
          subServices: [],
          fullOverview: '',
          impact: ''
        };
        return [{
          ...base,
          number: typeof saved.number === 'string' && saved.number.length <= 4
            ? saved.number
            : base.number,
          visible: typeof saved.visible === 'boolean' ? saved.visible : true,
          title: getText(saved, 'title', base.title, 120),
          shortDesc: getText(saved, 'shortDesc', base.shortDesc, 240),
          fullOverview: getText(saved, 'fullOverview', base.fullOverview, 1200),
          impact: getText(saved, 'impact', base.impact, 600)
        }];
      })
    : getDefaultSiteContent().services;

  return {
    hero: {
      eyebrow: getText(hero, 'eyebrow', SITE_CONTENT.hero.eyebrow, 120),
      titleLine1: getText(hero, 'titleLine1', SITE_CONTENT.hero.titleLine1, 120),
      titleLine2: getText(hero, 'titleLine2', SITE_CONTENT.hero.titleLine2, 120),
      description: getText(hero, 'description', SITE_CONTENT.hero.description, 600),
      servicesButtonLabel: getText(hero, 'servicesButtonLabel', SITE_CONTENT.hero.servicesButtonLabel, 60),
      consultButtonLabel: getText(hero, 'consultButtonLabel', SITE_CONTENT.hero.consultButtonLabel, 60)
    },
    services,
    socialLinks: {
      instagram: getSafeSocialUrl(social?.instagram),
      linkedin: getSafeSocialUrl(social?.linkedin),
      facebook: getSafeSocialUrl(social?.facebook)
    }
  };
}

const ContactSettingsContext = createContext<ContactSettingsContextValue | null>(null);

export function ContactSettingsProvider({ children }: { children: React.ReactNode }) {
  const [settings, setSettings] = useState<ContactSettings>(SITE_CONTENT.contact);
  const [siteContent, setSiteContent] = useState<SiteContentSettings>(getDefaultSiteContent);
  const [siteContentReady, setSiteContentReady] = useState(false);
  const [siteContentError, setSiteContentError] = useState<string | null>(null);
  const [status, setStatus] = useState<SettingsStatus>('loading');
  const [error, setError] = useState<string | null>(null);

  const refreshSettings = useCallback(async () => {
    const supabase = getSupabaseBrowserClient();
    if (!supabase) {
      setStatus('unconfigured');
      setError(getSupabaseConfigurationError());
      return false;
    }

    setStatus('loading');
    setError(null);
    setSiteContentReady(false);
    setSiteContentError(null);
    try {
      const { data, error: queryError } = await supabase
        .from('site_settings')
        .select('country_name, country_code, phone_display, phone_number, whatsapp_number')
        .eq('id', 1)
        .maybeSingle();

      if (queryError) throw queryError;
      if (!data) throw new Error('The public contact settings row is missing from Supabase.');

      const row = data as ContactSettingsRow;
      setSettings({
        ...SITE_CONTENT.contact,
        countryAr: row.country_name,
        countryCode: row.country_code,
        phoneDisplay: row.phone_display,
        phoneHref: `tel:${row.phone_number}`,
        whatsappNumber: row.whatsapp_number
      });
      setStatus('ready');

      try {
        const { data: contentData, error: contentQueryError } = await supabase
          .from('site_settings')
          .select('whatsapp_default_message, hero_content, service_content, social_links')
          .eq('id', 1)
          .maybeSingle();

        if (contentQueryError) throw contentQueryError;
        if (!contentData) throw new Error('The public site content row is missing from Supabase.');

        const contentRow = contentData as SiteContentRow;
        setSettings((current) => ({
          ...current,
          whatsappDefaultMsg: contentRow.whatsapp_default_message || SITE_CONTENT.contact.whatsappDefaultMsg,
          socialLinks: parseSocialLinks(contentRow.social_links)
        }));
        setSiteContent(parseSiteContent(contentRow));
        setSiteContentReady(true);
      } catch (contentLoadError) {
        const message = contentLoadError instanceof Error
          ? contentLoadError.message
          : 'Unable to load editable site content.';
        console.warn('Editable site content is unavailable; using built-in defaults.', contentLoadError);
        setSiteContent(getDefaultSiteContent());
        setSiteContentError(message);
      }

      return true;
    } catch (loadError) {
      const message = loadError instanceof Error ? loadError.message : 'Unable to load public contact settings.';
      console.error('Failed to load public contact settings.', loadError);
      setError(message);
      setSiteContent(getDefaultSiteContent());
      setSiteContentError(message);
      setStatus('error');
      return false;
    }
  }, []);

  useEffect(() => {
    void refreshSettings();
  }, [refreshSettings]);

  const value = useMemo(
    () => ({
      settings,
      siteContent,
      siteContentReady,
      siteContentError,
      status,
      error,
      refreshSettings
    }),
    [settings, siteContent, siteContentReady, siteContentError, status, error, refreshSettings]
  );

  return (
    <ContactSettingsContext.Provider value={value}>
      {children}
    </ContactSettingsContext.Provider>
  );
}

export function useContactSettings() {
  const context = useContext(ContactSettingsContext);
  if (!context) throw new Error('useContactSettings must be used within ContactSettingsProvider.');
  return context;
}
