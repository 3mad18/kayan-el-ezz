'use client';

import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { SITE_CONTENT, type ContactSettings } from '@/data/site-content';
import { getSupabaseBrowserClient, getSupabaseConfigurationError } from '@/lib/supabase';

type SettingsStatus = 'loading' | 'ready' | 'error' | 'unconfigured';

interface ContactSettingsContextValue {
  settings: ContactSettings;
  status: SettingsStatus;
  error: string | null;
  refreshSettings: () => Promise<boolean>;
}

interface ContactSettingsRow {
  country_name: string;
  country_code: string;
  phone_display: string;
  phone_number: string;
  whatsapp_number: string;
}

const ContactSettingsContext = createContext<ContactSettingsContextValue | null>(null);

export function ContactSettingsProvider({ children }: { children: React.ReactNode }) {
  const [settings, setSettings] = useState<ContactSettings>(SITE_CONTENT.contact);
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
      return true;
    } catch (loadError) {
      const message = loadError instanceof Error ? loadError.message : 'Unable to load public contact settings.';
      console.error('Failed to load public contact settings.', loadError);
      setError(message);
      setStatus('error');
      return false;
    }
  }, []);

  useEffect(() => {
    void refreshSettings();
  }, [refreshSettings]);

  const value = useMemo(
    () => ({ settings, status, error, refreshSettings }),
    [settings, status, error, refreshSettings]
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
