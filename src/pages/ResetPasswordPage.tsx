import React, { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Lock, Coffee, CheckCircle2, AlertCircle } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../context/AuthContext';

export const ResetPasswordPage: React.FC = () => {
  const { updatePassword } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [saving, setSaving] = useState(false);
  const [verifying, setVerifying] = useState(true);
  const [tokenReady, setTokenReady] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  useEffect(() => {
    let active = true;

    const searchParams = new URLSearchParams(location.search);
    const hashParams = new URLSearchParams(location.hash.replace(/^#/, ''));
    const urlError =
      searchParams.get('error_description') ||
      hashParams.get('error_description') ||
      searchParams.get('error') ||
      hashParams.get('error');

    if (urlError) {
      setErrorMsg(decodeURIComponent(urlError.replace(/\+/g, ' ')));
      setVerifying(false);
      return;
    }

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, session) => {
      if (!active) return;
      if (event === 'PASSWORD_RECOVERY' || session) {
        setTokenReady(true);
        setVerifying(false);
      }
    });

    const code = searchParams.get('code');
    if (code) {
      supabase.auth.exchangeCodeForSession(code).then(({ data, error }) => {
        if (!active) return;
        if (error) {
          setErrorMsg(error.message);
        } else if (data.session) {
          setTokenReady(true);
        }
        setVerifying(false);
      });
    } else {
      supabase.auth.getSession().then(({ data }) => {
        if (!active) return;
        if (data.session) {
          setTokenReady(true);
        }
        setVerifying(false);
      });
    }

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, [location.search, location.hash]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    if (password.length < 6) {
      setErrorMsg('Password must be at least 6 characters.');
      return;
    }
    if (password !== confirm) {
      setErrorMsg('Passwords do not match.');
      return;
    }
    setSaving(true);
    const { error } = await updatePassword(password);
    setSaving(false);
    if (error) {
      setErrorMsg(error);
      return;
    }
    setDone(true);
    setTimeout(() => navigate('/login', { replace: true }), 1800);
  };

  return (
    <div className="min-h-screen bg-[#FFF7EB] flex items-center justify-center p-6">
      <div className="max-w-md w-full bg-white rounded-[2rem] border border-[#EADCC8] p-8 shadow-xl">
        <div className="flex items-center gap-3 mb-5">
          <span className="w-10 h-10 rounded-full bg-[#302019] text-[#FFF7EB] flex items-center justify-center">
            <Coffee className="w-5 h-5" />
          </span>
          <div>
            <h1 className="font-display text-2xl font-bold text-[#302019]">
              Set New Password
            </h1>
            <p className="text-xs text-[#5C3A2E]">
              CAFE O’BLISS Account Security
            </p>
          </div>
        </div>

        {verifying ? (
          <div className="py-8 text-center text-sm text-[#5C3A2E]">
            Verifying your secure reset link…
          </div>
        ) : done ? (
          <div className="py-6 text-center">
            <CheckCircle2 className="w-10 h-10 text-[#78866B] mx-auto mb-3" />
            <p className="text-sm font-medium text-[#302019]">
              Password updated! Redirecting to login…
            </p>
          </div>
        ) : !tokenReady ? (
          <div className="space-y-4">
            <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-xs flex items-start gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>
                {errorMsg ||
                  'Your password reset link is missing or has expired. Please request a fresh password reset email.'}
              </span>
            </div>
            <Link
              to="/login"
              className="block w-full py-3 rounded-full bg-[#5C3A2E] text-[#FFF7EB] text-center text-sm font-medium hover:bg-[#302019]"
            >
              Return to Sign In / Reset Password
            </Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            {errorMsg && (
              <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-800 text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{errorMsg}</span>
              </div>
            )}
            <div>
              <label className="block text-xs font-medium text-[#5C3A2E] mb-1.5">
                New Password
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-[#B77945] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="password"
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter new password (min 6 characters)"
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#FFF7EB]/60 border border-[#EADCC8] text-sm"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-medium text-[#5C3A2E] mb-1.5">
                Confirm New Password
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-[#B77945] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="password"
                  required
                  minLength={6}
                  value={confirm}
                  onChange={(e) => setConfirm(e.target.value)}
                  placeholder="Confirm new password"
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#FFF7EB]/60 border border-[#EADCC8] text-sm"
                />
              </div>
            </div>
            <button
              type="submit"
              disabled={saving}
              className="w-full py-3 rounded-full bg-[#5C3A2E] text-[#FFF7EB] text-sm font-medium hover:bg-[#302019] cursor-pointer"
            >
              {saving ? 'Updating…' : 'Update Password'}
            </button>
            <div className="text-center">
              <Link
                to="/login"
                className="text-xs text-[#5C3A2E] hover:underline"
              >
                Back to Sign In
              </Link>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
