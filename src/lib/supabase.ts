import { createClient, type SupabaseClient } from '@supabase/supabase-js';

export const STORAGE_BUCKET = 'portfolio-media';

const rawUrl = import.meta.env.VITE_SUPABASE_URL?.trim() ?? '';
const rawAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY?.trim() ?? '';

function decodeJwtRole(token: string): string | null {
  try {
    const parts = token.split('.');
    if (parts.length !== 3) return null;
    const base64 = parts[1].replace(/-/g, '+').replace(/_/g, '/');
    const padded = base64.padEnd(base64.length + ((4 - (base64.length % 4)) % 4), '=');
    const payload = JSON.parse(atob(padded)) as { role?: unknown };
    return typeof payload.role === 'string' ? payload.role : null;
  } catch {
    return null;
  }
}

function validateConfig(): {
  configured: boolean;
  error: string | null;
  url: string | null;
  anonKey: string | null;
} {
  if (!rawUrl && !rawAnonKey) {
    return {
      configured: false,
      error: null,
      url: null,
      anonKey: null,
    };
  }

  const hasPlaceholderUrl =
    !rawUrl || rawUrl.includes('your-project-id') || rawUrl.includes('your-supabase-url');
  const hasPlaceholderKey =
    !rawAnonKey ||
    rawAnonKey.includes('your-public-anon-key') ||
    rawAnonKey.includes('your-anon-key');

  if (hasPlaceholderUrl || hasPlaceholderKey) {
    return {
      configured: false,
      error:
        'Supabase environment variables still contain placeholder values. Update VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in .env.',
      url: null,
      anonKey: null,
    };
  }

  try {
    const parsed = new URL(rawUrl);
    if (parsed.protocol !== 'https:' && parsed.hostname !== 'localhost' && parsed.hostname !== '127.0.0.1') {
      return {
        configured: false,
        error: 'VITE_SUPABASE_URL must use https:// (or http://localhost for local Supabase).',
        url: null,
        anonKey: null,
      };
    }
  } catch {
    return {
      configured: false,
      error: 'VITE_SUPABASE_URL is not a valid URL. Expected format: https://<project-ref>.supabase.co',
      url: null,
      anonKey: null,
    };
  }

  // Security guard: refuse to initialize if a secret or service_role key was placed in frontend env
  const jwtRole = decodeJwtRole(rawAnonKey);
  if (jwtRole === 'service_role' || rawAnonKey.startsWith('sb_secret_')) {
    return {
      configured: false,
      error:
        'SECURITY BLOCK: A Supabase secret/service_role key was detected in VITE_SUPABASE_ANON_KEY. Replace it immediately with the public Publishable / anon key.',
      url: null,
      anonKey: null,
    };
  }

  return {
    configured: true,
    error: null,
    url: rawUrl.replace(/\/$/, ''),
    anonKey: rawAnonKey,
  };
}

const config = validateConfig();

export const isSupabaseConfigured = config.configured;
export const supabaseConfigError = config.error;
export const supabaseUrl = config.url;
export const supabaseAnonKey = config.anonKey;

const noStoreFetch: typeof fetch = (input, init) =>
  fetch(input, {
    ...init,
    cache: 'no-store',
  });

export const supabase: SupabaseClient | null =
  config.configured && config.url && config.anonKey
    ? createClient(config.url, config.anonKey, {
        auth: {
          persistSession: true,
          autoRefreshToken: true,
          detectSessionInUrl: true,
          storageKey: 'ebuka-portfolio-auth',
        },
        global: {
          fetch: noStoreFetch,
        },
      })
    : null;
