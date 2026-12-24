import type { SupabaseClient } from '@supabase/supabase-js';
import {
  SITE_CONTENT,
  type ContactSettings,
  type EditableServiceContent,
  type HeroContent,
  type SocialLinks
} from './site-content';

export interface EditableSiteContent {
  hero: HeroContent;
  services: EditableServiceContent[];
  socialLinks: SocialLinks;
}

export interface ContactSettingsSnapshot {
  settings: ContactSettings;
  siteContent: EditableSiteContent;
  siteContentReady: boolean;
  siteContentError: string | null;
  status: 'ready' | 'unconfigured';
  error: string | null;
}

export interface ContactSettingsRepository {
  load(): Promise<ContactSettingsSnapshot>;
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

export function getDefaultSiteContent(): EditableSiteContent {
  return {
    hero: SITE_CONTENT.hero,
    services: SITE_CONTENT.services.map((service) => ({ ...service, visible: true })),
    socialLinks: { instagram: '', linkedin: '', facebook: '' }
  };
}

function parseSiteContent(row: SiteContentRow): EditableSiteContent {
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
          number: typeof saved.number === 'string' && saved.number.length <= 4 ? saved.number : base.number,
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
    socialLinks: parseSocialLinks(social)
  };
}

interface RepositoryDependencies {
  getClient: () => SupabaseClient | null;
  getConfigurationError: () => string | null;
}

export function createContactSettingsRepository({
  getClient,
  getConfigurationError
}: RepositoryDependencies): ContactSettingsRepository {
  return {
    async load() {
      const supabase = getClient();
      if (!supabase) {
        return {
          settings: SITE_CONTENT.contact,
          siteContent: getDefaultSiteContent(),
          siteContentReady: false,
          siteContentError: null,
          status: 'unconfigured',
          error: getConfigurationError()
        };
      }

      const { data, error } = await supabase
        .from('site_settings')
        .select('country_name, country_code, phone_display, phone_number, whatsapp_number')
        .eq('id', 1)
        .maybeSingle();

      if (error) throw error;
      if (!data) throw new Error('The public contact settings row is missing from Supabase.');

      const row = data as ContactSettingsRow;
      const settings: ContactSettings = {
        ...SITE_CONTENT.contact,
        countryAr: row.country_name,
        countryCode: row.country_code,
        phoneDisplay: row.phone_display,
        phoneHref: `tel:${row.phone_number}`,
        whatsappNumber: row.whatsapp_number
      };

      try {
        const { data: contentData, error: contentError } = await supabase
          .from('site_settings')
          .select('whatsapp_default_message, hero_content, service_content, social_links')
          .eq('id', 1)
          .maybeSingle();

        if (contentError) throw contentError;
        if (!contentData) throw new Error('The public site content row is missing from Supabase.');

        const contentRow = contentData as SiteContentRow;
        return {
          settings: {
            ...settings,
            whatsappDefaultMsg: contentRow.whatsapp_default_message || SITE_CONTENT.contact.whatsappDefaultMsg,
            socialLinks: parseSocialLinks(contentRow.social_links)
          },
          siteContent: parseSiteContent(contentRow),
          siteContentReady: true,
          siteContentError: null,
          status: 'ready',
          error: null
        };
      } catch (contentLoadError) {
        const message = contentLoadError instanceof Error
          ? contentLoadError.message
          : 'Unable to load editable site content.';
        console.warn('Editable site content is unavailable; using built-in defaults.', contentLoadError);
        return {
          settings,
          siteContent: getDefaultSiteContent(),
          siteContentReady: false,
          siteContentError: message,
          status: 'ready',
          error: null
        };
      }
    }
  };
}
