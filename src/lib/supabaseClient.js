import { createClient } from '@supabase/supabase-js';

const rawUrl = (import.meta.env.VITE_SUPABASE_URL || '').trim();
const rawAnonKey = (import.meta.env.VITE_SUPABASE_ANON_KEY || '').trim();

const isPlaceholder =
  !rawUrl ||
  !rawAnonKey ||
  rawUrl.includes('your-project-id') ||
  rawAnonKey.includes('your-anon-public-key');

export const isSupabaseConfigured = !isPlaceholder;

export const supabase = isSupabaseConfigured
  ? createClient(rawUrl, rawAnonKey, {
      auth: {
        flowType: 'pkce',
        storageKey: 'cie-supabase-auth-v1',
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
      },
    })
  : null;

// Keep mobile PWA sessions fresh when app wakes up from background
if (supabase && typeof document !== 'undefined') {
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') {
      supabase.auth.startAutoRefresh();
    } else {
      supabase.auth.stopAutoRefresh();
    }
  });
}
