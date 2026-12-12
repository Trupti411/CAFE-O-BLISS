import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from 'react';
import { Session, User } from '@supabase/supabase-js';
import {
  clearRecoveryStorage,
  getRecoveryStorageState,
  hasRecoveryAmr,
  markRecoveryActive,
  supabase,
} from '../lib/supabase';
import { AppRole, EmployeeRecord, ProfileRecord } from '../types/cafe';

interface AuthState {
  user: User | null;
  session: Session | null;
  profile: ProfileRecord | null;
  role: AppRole | null;
  isActive: boolean;
  isRecoverySession: boolean;
  employeeRecord: EmployeeRecord | null;
  loading: boolean;
}

interface SignInResult {
  role: AppRole | null;
  isActive: boolean;
  error: string | null;
}

interface AuthContextValue extends AuthState {
  refreshAuth: () => Promise<{ role: AppRole | null; isActive: boolean }>;
  signInWithEmail: (email: string, password: string) => Promise<SignInResult>;
  signUpCustomer: (params: {
    email: string;
    password: string;
    fullName: string;
    phone: string;
  }) => Promise<{ needsVerification: boolean; error: string | null }>;
  signUpEmployee: (params: {
    email: string;
    password: string;
    fullName: string;
    phone: string;
    designation: string;
  }) => Promise<{ error: string | null }>;
  signInWithGoogle: () => Promise<{ error: string | null }>;
  sendPasswordReset: (email: string) => Promise<{ error: string | null }>;
  updatePassword: (newPassword: string) => Promise<{ error: string | null }>;
  activateRecoverySession: () => void;
  clearRecoverySession: () => void;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [state, setState] = useState<AuthState>({
    user: null,
    session: null,
    profile: null,
    role: null,
    isActive: false,
    isRecoverySession: false,
    employeeRecord: null,
    loading: true,
  });

  const loadUserIdentity = useCallback(
    async (
      userId: string
    ): Promise<{
      profile: ProfileRecord | null;
      role: AppRole | null;
      isActive: boolean;
      employeeRecord: EmployeeRecord | null;
    }> => {
      const [profileRes, roleRes] = await Promise.all([
        supabase.from('profiles').select('*').eq('id', userId).maybeSingle(),
        supabase
          .from('user_roles')
          .select('role, is_active')
          .eq('user_id', userId)
          .maybeSingle(),
      ]);

      const dbRole = (roleRes.data?.role as AppRole | undefined) ?? null;
      const isActive = Boolean(roleRes.data?.is_active ?? false);

      let employeeRecord: EmployeeRecord | null = null;
      if (dbRole === 'employee' || dbRole === 'admin') {
        const empRes = await supabase
          .from('employees')
          .select('*')
          .eq('user_id', userId)
          .maybeSingle();
        employeeRecord = (empRes.data as EmployeeRecord | null) ?? null;
      }

      return {
        profile: (profileRes.data as ProfileRecord | null) ?? null,
        role: dbRole,
        isActive,
        employeeRecord,
      };
    },
    []
  );

  const syncFromSession = useCallback(
    async (session: Session | null, authEvent?: string) => {
      if (!session?.user) {
        if (authEvent === 'SIGNED_OUT') {
          clearRecoveryStorage();
        }
        setState({
          user: null,
          session: null,
          profile: null,
          role: null,
          isActive: false,
          isRecoverySession: false,
          employeeRecord: null,
          loading: false,
        });
        return { role: null, isActive: false };
      }

      const storageState = getRecoveryStorageState();
      const recoveryDetected =
        authEvent === 'PASSWORD_RECOVERY' ||
        storageState === 'active' ||
        storageState === 'pending' ||
        hasRecoveryAmr(session.access_token);

      if (recoveryDetected) {
        markRecoveryActive();
      }

      const identity = await loadUserIdentity(session.user.id);
      setState({
        user: session.user,
        session,
        profile: identity.profile,
        role: identity.role,
        isActive: identity.isActive,
        isRecoverySession: recoveryDetected,
        employeeRecord: identity.employeeRecord,
        loading: false,
      });
      return { role: identity.role, isActive: identity.isActive };
    },
    [loadUserIdentity]
  );

  const refreshAuth = useCallback(async () => {
    const { data } = await supabase.auth.getSession();
    return syncFromSession(data.session);
  }, [syncFromSession]);

  useEffect(() => {
    let mounted = true;

    supabase.auth.getSession().then(({ data }) => {
      if (mounted) {
        syncFromSession(data.session);
      }
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, nextSession) => {
      if (mounted) {
        syncFromSession(nextSession, event);
      }
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, [syncFromSession]);

  const signInWithEmail = async (
    email: string,
    password: string
  ): Promise<SignInResult> => {
    clearRecoveryStorage();
    const { data, error } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });

    if (error || !data.user) {
      return {
        role: null,
        isActive: false,
        error: error?.message ?? 'Unable to sign in.',
      };
    }

    const identity = await loadUserIdentity(data.user.id);
    setState({
      user: data.user,
      session: data.session,
      profile: identity.profile,
      role: identity.role,
      isActive: identity.isActive,
      isRecoverySession: false,
      employeeRecord: identity.employeeRecord,
      loading: false,
    });

    return {
      role: identity.role,
      isActive: identity.isActive,
      error: null,
    };
  };

  const invokeRegister = async (body: Record<string, unknown>): Promise<string | null> => {
    const { data, error } = await supabase.functions.invoke('auth-register', {
      body,
    });

    if (error) {
      try {
        const ctx = (error as { context?: Response }).context;
        if (ctx) {
          const parsed = await ctx.json();
          if (parsed?.error) return String(parsed.error);
        }
      } catch {
        // Fallback to error.message
      }
      return error.message || 'Unable to create account.';
    }

    if (data?.error) {
      return String(data.error);
    }
    return null;
  };

  const signUpCustomer = async ({
    email,
    password,
    fullName,
    phone,
  }: {
    email: string;
    password: string;
    fullName: string;
    phone: string;
  }) => {
    const regError = await invokeRegister({
      accountType: 'customer',
      email: email.trim(),
      password,
      fullName: fullName.trim(),
      phone: phone.trim(),
    });

    if (regError) {
      return { needsVerification: false, error: regError };
    }

    const signInRes = await signInWithEmail(email.trim(), password);
    if (signInRes.error) {
      return { needsVerification: false, error: signInRes.error };
    }

    return { needsVerification: false, error: null };
  };

  const signUpEmployee = async ({
    email,
    password,
    fullName,
    phone,
    designation,
  }: {
    email: string;
    password: string;
    fullName: string;
    phone: string;
    designation: string;
  }) => {
    const regError = await invokeRegister({
      accountType: 'employee',
      email: email.trim(),
      password,
      fullName: fullName.trim(),
      phone: phone.trim(),
      designation: designation.trim(),
    });

    if (regError) {
      return { error: regError };
    }

    const signInRes = await signInWithEmail(email.trim(), password);
    return { error: signInRes.error };
  };

  const signInWithGoogle = async () => {
    clearRecoveryStorage();
    const supabaseUrl = import.meta.env.VITE_SUPABASE_URL as string;
    const supabaseKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY as string;
    try {
      const resp = await fetch(`${supabaseUrl}/auth/v1/settings`, {
        headers: { apikey: supabaseKey },
      });
      if (resp.ok) {
        const settingsJson = await resp.json();
        if (settingsJson?.external?.google === false) {
          return {
            error:
              'Google Sign-In is currently disabled in Supabase Authentication settings. Enable the Google provider in Supabase Dashboard → Authentication → Providers with your Google Cloud OAuth Client ID and Secret.',
          };
        }
      }
    } catch {
      // Proceed to OAuth attempt if preflight check fails
    }

    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: `${window.location.origin}/auth/callback`,
        queryParams: {
          prompt: 'select_account',
        },
      },
    });
    return { error: error?.message ?? null };
  };

  const sendPasswordReset = async (email: string) => {
    const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), {
      redirectTo: `${window.location.origin}/reset-password`,
    });
    return { error: error?.message ?? null };
  };

  const updatePassword = async (newPassword: string) => {
    const { error } = await supabase.auth.updateUser({ password: newPassword });
    return { error: error?.message ?? null };
  };

  const activateRecoverySession = useCallback(() => {
    markRecoveryActive();
    setState((prev) => ({ ...prev, isRecoverySession: true }));
  }, []);

  const clearRecoverySession = useCallback(() => {
    clearRecoveryStorage();
    setState((prev) => ({ ...prev, isRecoverySession: false }));
  }, []);

  const signOut = async () => {
    clearRecoveryStorage();
    await supabase.auth.signOut();
    setState({
      user: null,
      session: null,
      profile: null,
      role: null,
      isActive: false,
      isRecoverySession: false,
      employeeRecord: null,
      loading: false,
    });
  };

  return (
    <AuthContext.Provider
      value={{
        ...state,
        refreshAuth,
        signInWithEmail,
        signUpCustomer,
        signUpEmployee,
        signInWithGoogle,
        sendPasswordReset,
        updatePassword,
        activateRecoverySession,
        clearRecoverySession,
        signOut,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return ctx;
}
