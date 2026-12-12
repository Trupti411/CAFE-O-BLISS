import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL as string;
const supabasePublishableKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY as string;

if (!supabaseUrl || !supabasePublishableKey) {
  throw new Error(
    'Missing VITE_SUPABASE_URL or VITE_SUPABASE_PUBLISHABLE_KEY environment variables.'
  );
}

const RECOVERY_STORAGE_KEY = 'obliss_recovery_active';

export interface InitialAuthSnapshot {
  pathname: string;
  searchType: string | null;
  hashType: string | null;
  code: string | null;
  tokenHash: string | null;
  error: string | null;
  errorCode: string | null;
  isRecoveryUrl: boolean;
  isRecoveryErrorUrl: boolean;
}

function decodeAuthParam(value: string | null): string | null {
  if (!value) return null;
  try {
    return decodeURIComponent(value.replace(/\+/g, ' '));
  } catch {
    return value;
  }
}

function captureInitialAuthSnapshot(): InitialAuthSnapshot {
  if (typeof window === 'undefined') {
    return {
      pathname: '/',
      searchType: null,
      hashType: null,
      code: null,
      tokenHash: null,
      error: null,
      errorCode: null,
      isRecoveryUrl: false,
      isRecoveryErrorUrl: false,
    };
  }

  const searchParams = new URLSearchParams(window.location.search);
  const hashParams = new URLSearchParams(window.location.hash.replace(/^#/, ''));

  const searchType = searchParams.get('type');
  const hashType = hashParams.get('type');
  const code = searchParams.get('code');
  const tokenHash = searchParams.get('token_hash');
  const error = decodeAuthParam(
    searchParams.get('error_description') ||
      hashParams.get('error_description') ||
      searchParams.get('error') ||
      hashParams.get('error')
  );
  const errorCode =
    searchParams.get('error_code') || hashParams.get('error_code');

  const isRecoveryUrl =
    hashType === 'recovery' ||
    searchType === 'recovery' ||
    (window.location.pathname === '/reset-password' &&
      Boolean(code || tokenHash));

  const isRecoveryErrorUrl =
    Boolean(error || errorCode) &&
    (window.location.pathname === '/reset-password' ||
      errorCode === 'otp_expired' ||
      Boolean(error && /email link|one-time|recovery/i.test(error)));

  try {
    if (isRecoveryUrl) {
      window.sessionStorage.setItem(RECOVERY_STORAGE_KEY, 'pending');
    } else if (isRecoveryErrorUrl) {
      window.sessionStorage.removeItem(RECOVERY_STORAGE_KEY);
    }
  } catch {
    // Ignore sessionStorage restrictions
  }

  return {
    pathname: window.location.pathname,
    searchType,
    hashType,
    code,
    tokenHash,
    error,
    errorCode,
    isRecoveryUrl,
    isRecoveryErrorUrl,
  };
}

export const initialAuthSnapshot = captureInitialAuthSnapshot();

export function markRecoveryActive(): void {
  try {
    window.sessionStorage.setItem(RECOVERY_STORAGE_KEY, 'active');
  } catch {
    // Ignore sessionStorage restrictions
  }
}

export function clearRecoveryStorage(): void {
  try {
    window.sessionStorage.removeItem(RECOVERY_STORAGE_KEY);
  } catch {
    // Ignore sessionStorage restrictions
  }
}

export function getRecoveryStorageState(): 'pending' | 'active' | null {
  try {
    const val = window.sessionStorage.getItem(RECOVERY_STORAGE_KEY);
    return val === 'active' || val === 'pending' ? val : null;
  } catch {
    return null;
  }
}

export function hasRecoveryAmr(accessToken?: string | null): boolean {
  if (!accessToken) return false;
  try {
    const parts = accessToken.split('.');
    if (parts.length !== 3) return false;
    const base64 = parts[1].replace(/-/g, '+').replace(/_/g, '/');
    const padded = base64 + '='.repeat((4 - (base64.length % 4)) % 4);
    const payload = JSON.parse(atob(padded)) as {
      amr?: Array<{ method?: string } | string>;
    };
    if (!Array.isArray(payload.amr)) return false;
    return payload.amr.some((entry) =>
      typeof entry === 'string'
        ? entry === 'recovery'
        : entry?.method === 'recovery'
    );
  } catch {
    return false;
  }
}

export const supabase = createClient(supabaseUrl, supabasePublishableKey, {
  auth: {
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: true,
  },
});
