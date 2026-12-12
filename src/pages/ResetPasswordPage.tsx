import React, { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  Lock,
  Coffee,
  CheckCircle2,
  AlertCircle,
  Eye,
  EyeOff,
  Loader2,
  ArrowLeft,
  ShieldCheck,
} from 'lucide-react';
import { initialAuthSnapshot, supabase } from '../lib/supabase';
import { useAuth } from '../context/AuthContext';

function formatRecoveryError(raw: string | null, code?: string | null): string {
  if (
    code === 'otp_expired' ||
    (raw && /expired|one-time|invalid|not found|pkce/i.test(raw))
  ) {
    return 'This password reset link is invalid, has already been used, or has expired. Please request a new password reset link.';
  }
  return raw || 'Your password reset link is invalid or has expired.';
}

export const ResetPasswordPage: React.FC = () => {
  const {
    user,
    session,
    loading: authLoading,
    isRecoverySession,
    refreshAuth,
    updatePassword,
    activateRecoverySession,
    clearRecoverySession,
    signOut,
  } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [saving, setSaving] = useState(false);
  const [verifying, setVerifying] = useState(true);
  const [tokenReady, setTokenReady] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  const handledExchangeRef = useRef<string | null>(null);
  const consumedSnapshotErrorRef = useRef(false);

  useEffect(() => {
    let active = true;

    const searchParams = new URLSearchParams(location.search);
    const hashParams = new URLSearchParams(location.hash.replace(/^#/, ''));

    const urlError =
      searchParams.get('error_description') ||
      hashParams.get('error_description') ||
      searchParams.get('error') ||
      hashParams.get('error');
    const urlErrorCode =
      searchParams.get('error_code') || hashParams.get('error_code');

    const snapshotError = !consumedSnapshotErrorRef.current
      ? initialAuthSnapshot.error
      : null;
    const snapshotErrorCode = !consumedSnapshotErrorRef.current
      ? initialAuthSnapshot.errorCode
      : null;

    if (urlError || urlErrorCode || (snapshotError && initialAuthSnapshot.isRecoveryErrorUrl)) {
      consumedSnapshotErrorRef.current = true;
      clearRecoverySession();
      setTokenReady(false);
      setErrorMsg(
        formatRecoveryError(
          urlError
            ? decodeURIComponent(urlError.replace(/\+/g, ' '))
            : snapshotError,
          urlErrorCode || snapshotErrorCode
        )
      );
      setVerifying(false);
      return;
    }

    const tokenHash = searchParams.get('token_hash');
    const urlType = searchParams.get('type') || hashParams.get('type');
    const code = searchParams.get('code');

    if (tokenHash && urlType === 'recovery') {
      const tokenKey = `otp:${tokenHash}`;
      if (handledExchangeRef.current !== tokenKey) {
        handledExchangeRef.current = tokenKey;
        supabase.auth
          .verifyOtp({ token_hash: tokenHash, type: 'recovery' })
          .then(async ({ data, error }) => {
            if (!active) return;
            window.history.replaceState({}, '', '/reset-password');
            if (error || !data.session) {
              clearRecoverySession();
              setTokenReady(false);
              setErrorMsg(
                formatRecoveryError(error?.message ?? null, error?.code)
              );
              setVerifying(false);
              return;
            }
            activateRecoverySession();
            await refreshAuth();
            if (active) {
              setTokenReady(true);
              setErrorMsg(null);
              setVerifying(false);
            }
          });
      }
      return;
    }

    if (authLoading) {
      return;
    }

    if (session && isRecoverySession) {
      if (code) {
        window.history.replaceState({}, '', '/reset-password');
      }
      setTokenReady(true);
      setErrorMsg(null);
      setVerifying(false);
      return;
    }

    if (code && handledExchangeRef.current !== `code:${code}`) {
      handledExchangeRef.current = `code:${code}`;
      supabase.auth.exchangeCodeForSession(code).then(async ({ data, error }) => {
        if (!active) return;
        window.history.replaceState({}, '', '/reset-password');
        if (error || !data.session) {
          clearRecoverySession();
          setTokenReady(false);
          setErrorMsg(
            formatRecoveryError(error?.message ?? null, error?.code)
          );
          setVerifying(false);
          return;
        }
        activateRecoverySession();
        await refreshAuth();
        if (active) {
          setTokenReady(true);
          setErrorMsg(null);
          setVerifying(false);
        }
      });
      return;
    }

    // Implicit flow emits PASSWORD_RECOVERY slightly after initial mount
    if (
      (initialAuthSnapshot.isRecoveryUrl || hashParams.get('type') === 'recovery') &&
      !session
    ) {
      const timer = setTimeout(() => {
        if (!active) return;
        setTokenReady(false);
        setVerifying(false);
      }, 1500);
      return () => {
        active = false;
        clearTimeout(timer);
      };
    }

    setTokenReady(false);
    setVerifying(false);

    return () => {
      active = false;
    };
  }, [
    authLoading,
    session,
    isRecoverySession,
    location.search,
    location.hash,
    activateRecoverySession,
    clearRecoverySession,
    refreshAuth,
  ]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (!session || !isRecoverySession) {
      setTokenReady(false);
      setErrorMsg(
        'Your recovery session is no longer valid. Please request a new password reset link.'
      );
      return;
    }

    if (password.length < 6) {
      setErrorMsg('Password must be at least 6 characters long.');
      return;
    }

    if (password !== confirm) {
      setErrorMsg('New Password and Confirm New Password do not match.');
      return;
    }

    setSaving(true);
    const { error } = await updatePassword(password);
    if (error) {
      setSaving(false);
      if (/session|expired|jwt|auth/i.test(error)) {
        clearRecoverySession();
        setTokenReady(false);
      }
      setErrorMsg(error);
      return;
    }

    clearRecoverySession();
    await signOut();
    setSaving(false);
    setPassword('');
    setConfirm('');
    setDone(true);
  };

  const handleRequestNewReset = async () => {
    clearRecoverySession();
    navigate('/login?mode=forgot');
  };

  const handleGoToLogin = async () => {
    clearRecoverySession();
    navigate('/login', { replace: true });
  };

  const minLengthMet = password.length >= 6;
  const passwordsMatch = password.length > 0 && password === confirm;

  return (
    <div className="min-h-screen bg-[#FFF7EB] flex flex-col justify-center py-10 px-4 sm:px-6">
      <div className="max-w-md w-full mx-auto">
        <Link
          to="/"
          onClick={() => clearRecoverySession()}
          className="inline-flex items-center gap-2 text-sm font-medium text-[#5C3A2E] hover:text-[#302019] mb-6"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to CAFE O’BLISS</span>
        </Link>

        <div className="bg-white rounded-[2rem] border border-[#EADCC8] p-7 sm:p-9 shadow-[0_24px_60px_rgba(48,32,25,0.08)]">
          <div className="flex items-center gap-3 mb-6">
            <span className="w-11 h-11 rounded-full bg-[#302019] text-[#FFF7EB] flex items-center justify-center shrink-0">
              <Coffee className="w-5 h-5" />
            </span>
            <div>
              <h1 className="font-display text-2xl font-bold text-[#302019]">
                Reset Password
              </h1>
              <p className="font-accent italic text-sm text-[#B77945]">
                CAFE O’BLISS Account Security
              </p>
            </div>
          </div>

          {verifying ? (
            <div className="py-10 text-center space-y-3">
              <Loader2 className="w-7 h-7 text-[#B77945] animate-spin mx-auto" />
              <p className="text-sm text-[#5C3A2E]">
                Verifying your secure recovery session…
              </p>
            </div>
          ) : done ? (
            <div className="py-4 text-center space-y-5">
              <div className="w-14 h-14 rounded-full bg-[#78866B]/15 text-[#78866B] flex items-center justify-center mx-auto">
                <CheckCircle2 className="w-8 h-8" />
              </div>
              <div className="space-y-2">
                <h2 className="font-display text-xl font-bold text-[#302019]">
                  Password Updated
                </h2>
                <p className="text-sm text-[#5C3A2E] leading-relaxed">
                  Your password has been reset successfully. You can now sign in
                  using your new password.
                </p>
              </div>
              <button
                type="button"
                onClick={handleGoToLogin}
                className="w-full py-3 rounded-full bg-[#5C3A2E] hover:bg-[#302019] text-[#FFF7EB] text-sm font-medium transition-colors cursor-pointer"
              >
                Go to Login
              </button>
            </div>
          ) : !tokenReady ? (
            <div className="space-y-4">
              <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 text-amber-900 text-xs sm:text-sm flex items-start gap-2.5 leading-relaxed">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-amber-700" />
                <span>
                  {errorMsg ||
                    'A valid password reset link is required to change your password. Please request a fresh reset link from the login page.'}
                </span>
              </div>
              <button
                type="button"
                onClick={handleRequestNewReset}
                className="w-full py-3 rounded-full bg-[#5C3A2E] hover:bg-[#302019] text-[#FFF7EB] text-sm font-medium transition-colors cursor-pointer"
              >
                Request a New Reset Link
              </button>
              <button
                type="button"
                onClick={handleGoToLogin}
                className="w-full py-2.5 rounded-full border border-[#EADCC8] hover:border-[#B77945] text-[#5C3A2E] text-sm font-medium transition-colors cursor-pointer"
              >
                Go to Login
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              {user?.email && (
                <div className="p-3 rounded-xl bg-[#FFF7EB] border border-[#EADCC8] text-xs text-[#5C3A2E] flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-[#78866B] shrink-0" />
                  <span className="truncate">
                    Verified recovery session for{' '}
                    <strong className="text-[#302019]">{user.email}</strong>
                  </span>
                </div>
              )}

              {errorMsg && (
                <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-800 text-xs flex items-start gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{errorMsg}</span>
                </div>
              )}

              <div>
                <label className="block text-xs font-medium text-[#5C3A2E] mb-1.5">
                  New Password *
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-[#B77945] absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    minLength={6}
                    autoComplete="new-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter new password (min 6 characters)"
                    className="w-full pl-10 pr-10 py-2.5 rounded-xl bg-[#FFF7EB]/60 border border-[#EADCC8] text-sm text-[#302019] focus:outline-none focus:border-[#B77945]"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={
                      showPassword ? 'Hide new password' : 'Show new password'
                    }
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[#5C3A2E]/70 hover:text-[#302019] cursor-pointer"
                  >
                    {showPassword ? (
                      <EyeOff className="w-4 h-4" />
                    ) : (
                      <Eye className="w-4 h-4" />
                    )}
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-[#5C3A2E] mb-1.5">
                  Confirm New Password *
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-[#B77945] absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type={showConfirm ? 'text' : 'password'}
                    required
                    minLength={6}
                    autoComplete="new-password"
                    value={confirm}
                    onChange={(e) => setConfirm(e.target.value)}
                    placeholder="Re-enter your new password"
                    className="w-full pl-10 pr-10 py-2.5 rounded-xl bg-[#FFF7EB]/60 border border-[#EADCC8] text-sm text-[#302019] focus:outline-none focus:border-[#B77945]"
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirm((prev) => !prev)}
                    aria-label={
                      showConfirm
                        ? 'Hide confirm password'
                        : 'Show confirm password'
                    }
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[#5C3A2E]/70 hover:text-[#302019] cursor-pointer"
                  >
                    {showConfirm ? (
                      <EyeOff className="w-4 h-4" />
                    ) : (
                      <Eye className="w-4 h-4" />
                    )}
                  </button>
                </div>
              </div>

              <div className="rounded-xl bg-[#FFF7EB]/80 border border-[#EADCC8] px-3.5 py-2.5 text-xs space-y-1">
                <p
                  className={
                    minLengthMet ? 'text-[#78866B] font-medium' : 'text-[#5C3A2E]/75'
                  }
                >
                  {minLengthMet ? '✓' : '•'} At least 6 characters
                </p>
                <p
                  className={
                    passwordsMatch
                      ? 'text-[#78866B] font-medium'
                      : 'text-[#5C3A2E]/75'
                  }
                >
                  {passwordsMatch ? '✓' : '•'} Both passwords match
                </p>
              </div>

              <button
                type="submit"
                disabled={saving}
                className="w-full py-3 rounded-full bg-[#5C3A2E] hover:bg-[#302019] disabled:opacity-60 text-[#FFF7EB] text-sm font-medium transition-colors cursor-pointer inline-flex items-center justify-center gap-2"
              >
                {saving ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Resetting Password…</span>
                  </>
                ) : (
                  <span>Reset Password</span>
                )}
              </button>

              <div className="text-center pt-1">
                <button
                  type="button"
                  onClick={handleGoToLogin}
                  className="text-xs text-[#5C3A2E] hover:underline cursor-pointer"
                >
                  Back to Sign In
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
