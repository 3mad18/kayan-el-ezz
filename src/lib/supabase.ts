import { createClient, type SupabaseClient } from '@supabase/supabase-js';

let browserClient: SupabaseClient | null = null;
let initializationAttempted = false;
let initializationError: string | null = null;

export function getSupabaseBrowserClient(): SupabaseClient | null {
  if (initializationAttempted) return browserClient;
  initializationAttempted = true;

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !anonKey) {
    initializationError = 'لم يتم إعداد Supabase. أضف رابط المشروع ومفتاح anon.';
    return null;
  }

  try {
    browserClient = createClient(url, anonKey);
  } catch (error) {
    initializationError = error instanceof Error ? error.message : 'Supabase configuration is invalid.';
  }

  return browserClient;
}

export function getSupabaseConfigurationError(): string | null {
  getSupabaseBrowserClient();
  return initializationError;
}
