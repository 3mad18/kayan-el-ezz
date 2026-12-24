'use client';

import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { SITE_CONTENT, type ContactSettings } from '@/data/site-content';
import {
  createContactSettingsRepository,
  getDefaultSiteContent,
  type ContactSettingsRepository,
  type EditableSiteContent
} from '@/data/contact-settings-repository';
import { getSupabaseBrowserClient, getSupabaseConfigurationError } from '@/lib/supabase';

type SettingsStatus = 'loading' | 'ready' | 'error' | 'unconfigured';

interface ContactSettingsContextValue {
  settings: ContactSettings;
  siteContent: EditableSiteContent;
  siteContentReady: boolean;
  siteContentError: string | null;
  status: SettingsStatus;
  error: string | null;
  refreshSettings: () => Promise<boolean>;
}

interface ContactSettingsProviderProps {
  children: React.ReactNode;
  repository?: ContactSettingsRepository;
}

const defaultRepository = createContactSettingsRepository({
  getClient: getSupabaseBrowserClient,
  getConfigurationError: getSupabaseConfigurationError
});

const ContactSettingsContext = createContext<ContactSettingsContextValue | null>(null);

export function ContactSettingsProvider({ children, repository = defaultRepository }: ContactSettingsProviderProps) {
  const [settings, setSettings] = useState<ContactSettings>(SITE_CONTENT.contact);
  const [siteContent, setSiteContent] = useState<EditableSiteContent>(getDefaultSiteContent);
  const [siteContentReady, setSiteContentReady] = useState(false);
  const [siteContentError, setSiteContentError] = useState<string | null>(null);
  const [status, setStatus] = useState<SettingsStatus>('loading');
  const [error, setError] = useState<string | null>(null);

  const refreshSettings = useCallback(async () => {
    setStatus('loading');
    setError(null);
    setSiteContentReady(false);
    setSiteContentError(null);
    try {
      const snapshot = await repository.load();
      setSettings(snapshot.settings);
      setSiteContent(snapshot.siteContent);
      setSiteContentReady(snapshot.siteContentReady);
      setSiteContentError(snapshot.siteContentError);
      setStatus(snapshot.status);
      setError(snapshot.error);
      return snapshot.status === 'ready';
    } catch (loadError) {
      const message = loadError instanceof Error ? loadError.message : 'Unable to load public contact settings.';
      console.error('Failed to load public contact settings.', loadError);
      setError(message);
      setSiteContent(getDefaultSiteContent());
      setSiteContentError(message);
      setStatus('error');
      return false;
    }
  }, [repository]);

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
