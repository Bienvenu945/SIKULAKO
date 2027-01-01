import {createClient, type SupabaseClient} from '@supabase/supabase-js';

function isValidSupabaseUrl(raw: string | undefined): raw is string {
  if (!raw || typeof raw !== 'string') return false;
  try {
    const parsed = new URL(raw.trim());
    if (parsed.protocol === 'https:') return true;
    if (
      parsed.protocol === 'http:' &&
      (parsed.hostname === 'localhost' || parsed.hostname === '127.0.0.1')
    ) {
      return true;
    }
    return false;
  } catch {
    return false;
  }
}

const rawUrl = import.meta.env.VITE_SUPABASE_URL?.trim();
const rawPublishableKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY?.trim();

export const isSupabaseConfigured = Boolean(
  isValidSupabaseUrl(rawUrl) && rawPublishableKey && rawPublishableKey.length >= 20,
);

let clientInstance: SupabaseClient | null = null;

/**
 * Returns the browser-safe Supabase client singleton when public VITE_SUPABASE_*
 * environment variables are configured, or null to keep SIKU LAKO in 100% local-first guest mode.
 */
export function getSupabaseClient(): SupabaseClient | null {
  if (!isSupabaseConfigured || !rawUrl || !rawPublishableKey) {
    return null;
  }
  if (!clientInstance) {
    clientInstance = createClient(rawUrl, rawPublishableKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
        flowType: 'pkce',
      },
    });
  }
  return clientInstance;
}
