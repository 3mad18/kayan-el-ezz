import type { Session, SupabaseClient } from '@supabase/supabase-js';
import type { ContactRequest, ContactSettingsUpdate, RequestStatus, SiteContentUpdate } from './types';

export interface AdminAuthRepository {
  getSession(): Promise<Session | null>;
  onSessionChange(onChange: (session: Session | null) => void): () => void;
  signIn(username: string, password: string): Promise<Session | null>;
  signOut(): Promise<void>;
  hasAdminAccess(userId: string): Promise<boolean>;
}

export interface ContactRequestsRepository {
  loadRequests(): Promise<ContactRequest[]>;
  updateRequestStatus(id: string, status: RequestStatus): Promise<void>;
  deleteRequest(id: string): Promise<void>;
}

export interface ContactSettingsAdminRepository {
  saveContactSettings(settings: ContactSettingsUpdate): Promise<void>;
}

export interface SiteContentAdminRepository {
  saveSiteContent(content: SiteContentUpdate): Promise<void>;
}

export interface AdminRepository extends
  AdminAuthRepository,
  ContactRequestsRepository,
  ContactSettingsAdminRepository,
  SiteContentAdminRepository {}

function getAdminAuthEmail(username: string) {
  return `${username.trim().toLowerCase()}@kayan-el-ezz.local`;
}

export function createAdminRepository(client: SupabaseClient): AdminRepository {
  return {
    async getSession() {
      const { data, error } = await client.auth.getSession();
      if (error) throw error;
      return data.session;
    },

    onSessionChange(onChange) {
      const { data: { subscription } } = client.auth.onAuthStateChange((_event, session) => onChange(session));
      return () => subscription.unsubscribe();
    },

    async signIn(username, password) {
      const { data, error } = await client.auth.signInWithPassword({
        email: getAdminAuthEmail(username),
        password
      });
      if (error) throw error;
      return data.session;
    },

    async signOut() {
      const { error } = await client.auth.signOut();
      if (error) throw error;
    },

    async hasAdminAccess(userId) {
      const { data, error } = await client
        .from('admin_users')
        .select('user_id')
        .eq('user_id', userId)
        .maybeSingle();
      if (error) throw error;
      return Boolean(data);
    },

    async loadRequests() {
      const { data, error } = await client
        .from('contact_requests')
        .select('id, full_name, phone, email, country, service_type, message, status, created_at')
        .order('created_at', { ascending: false })
        .limit(100);
      if (error) throw error;
      return (data ?? []) as ContactRequest[];
    },

    async updateRequestStatus(id, status) {
      const { error } = await client
        .from('contact_requests')
        .update({ status })
        .eq('id', id);
      if (error) throw error;
    },

    async deleteRequest(id) {
      const { data, error } = await client
        .from('contact_requests')
        .delete()
        .eq('id', id)
        .select('id');
      if (error) throw error;
      if (!data || data.length === 0) {
        throw new Error('لم يتم حذف الطلب. تأكد من تطبيق سياسة الحذف (DELETE RLS) في Supabase.');
      }
    },

    async saveContactSettings(settings) {
      const { data, error } = await client
        .from('site_settings')
        .update({
          country_name: settings.countryName,
          country_code: settings.countryCode,
          phone_display: settings.phoneDisplay,
          phone_number: settings.phoneNumber,
          whatsapp_number: settings.whatsappNumber,
          whatsapp_default_message: settings.whatsappDefaultMessage,
          social_links: Object.fromEntries(
            Object.entries(settings.socialLinks).map(([platform, link]) => [platform, link.trim()])
          )
        })
        .eq('id', 1)
        .select('id')
        .maybeSingle();
      if (error) throw error;
      if (!data) throw new Error('No settings row was updated.');
    },

    async saveSiteContent(content) {
      const serviceContent = content.services.map(({ id, number, visible, title, shortDesc, fullOverview, impact }) => ({
        id,
        number,
        visible,
        title: title.trim(),
        shortDesc: shortDesc.trim(),
        fullOverview: fullOverview.trim(),
        impact: impact.trim()
      }));
      const { data, error } = await client
        .from('site_settings')
        .update({ hero_content: content.hero, service_content: serviceContent })
        .eq('id', 1)
        .select('id')
        .maybeSingle();
      if (error) throw error;
      if (!data) throw new Error('No site content row was updated.');
    }
  };
}
