import type { EditableServiceContent, HeroContent, SocialLinks } from '@/data/site-content';

export type RequestStatus = 'new' | 'contacted' | 'completed';
export type RequestFilter = 'all' | RequestStatus;
export type DashboardTab = 'requests' | 'settings' | 'content';
export type AdminAccess = 'checking' | 'allowed' | 'denied';

export interface ContactRequest {
  id: string;
  full_name: string;
  phone: string;
  email: string | null;
  country: string | null;
  service_type: string;
  message: string;
  status: RequestStatus;
  created_at: string;
}

export interface SettingsForm {
  primaryCountryName: string;
  primaryCountryCode: string;
  secondaryCountryName: string;
  secondaryCountryCode: string;
  phoneDisplay: string;
  phoneNumber: string;
  whatsappNumber: string;
  whatsappDefaultMessage: string;
  socialLinks: SocialLinks;
}

export interface ContentForm {
  hero: HeroContent;
  services: EditableServiceContent[];
}

export interface NewServiceForm {
  title: string;
  shortDesc: string;
  fullOverview: string;
  impact: string;
}

export type EditableServiceField = 'title' | 'shortDesc' | 'fullOverview' | 'impact';

export interface ContactSettingsUpdate {
  countryName: string;
  countryCode: string;
  phoneDisplay: string;
  phoneNumber: string;
  whatsappNumber: string;
  whatsappDefaultMessage: string;
  socialLinks: SocialLinks;
}

export interface SiteContentUpdate {
  hero: HeroContent;
  services: EditableServiceContent[];
}
