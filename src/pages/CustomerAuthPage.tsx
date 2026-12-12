import React, { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  Coffee,
  Mail,
  Lock,
  User,
  Phone,
  ArrowLeft,
  CheckCircle2,
  AlertCircle,
  Eye,
  EyeOff,
  Loader2,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { getDashboardPathForRole } from '../components/ProtectedRoute';

type AuthMode = 'signin' | 'signup' | 'forgot';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const CustomerAuthPage: React.FC = () => {
  const {
    user,
    role,
    isActive,
    isRecoverySession,
    signInWithEmail,
    signUpCustomer,
    signInWithGoogle,
    sendPasswordReset,
  } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const locationState = location.state as {
    from?: string;
    oauthError?: string;
  } | null;
  const fromPath = locationState?.from;

  const [mode, setMode] = useState<AuthMode>(() => {
    const params = new URLSearchParams(location.search);
    return params.get('mode') === 'forgot' ? 'forgot' : 'signin';
  });
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(
    locationState?.oauthError ?? null
  );
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    if (params.get('mode') === 'forgot') {
      setMode('forgot');
      setErrorMsg(null);
      setSuccessMsg(null);
    }
    const errDesc =
      params.get('error_description') || params.get('error') || null;
    if (errDesc) {
      setErrorMsg(decodeURIComponent(errDesc.replace(/\+/g, ' ')));
    }
  }, [location.search]);

  useEffect(() => {
    if (user && role && isActive && !isRecoverySession) {
      if (role === 'customer') {
        navigate(fromPath === '/checkout' ? '/checkout' : '/', { replace: true });
      } else {
        navigate(getDashboardPathForRole(role), { replace: true });
      }
    }
  }, [user, role, isActive, isRecoverySession, fromPath, navigate]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);
    setSubmitting(true);

    try {
      if (mode === 'signin') {
        const res = await signInWithEmail(email, password);
        if (res.error) {
          setErrorMsg(res.error);
          return;
        }
        if (!res.isActive) {
          setErrorMsg('Your account is currently deactivated.');
          return;
        }
        if (res.role === 'customer') {
          navigate(fromPath === '/checkout' ? '/checkout' : '/', { replace: true });
        } else {
          navigate(getDashboardPathForRole(res.role), { replace: true });
        }
      } else if (mode === 'signup') {
        if (password.length < 6) {
          setErrorMsg('Password must be at least 6 characters.');
          return;
        }
        const res = await signUpCustomer({ email, password, fullName, phone });
        if (res.error) {
          setErrorMsg(res.error);
          return;
        }
        if (res.needsVerification) {
          setSuccessMsg(
            'Account created! Please check your email inbox to verify your email address before signing in.'
          );
          setMode('signin');
        } else {
          navigate(fromPath === '/checkout' ? '/checkout' : '/', { replace: true });
        }
      } else {
        const trimmedEmail = email.trim();
        if (!EMAIL_PATTERN.test(trimmedEmail)) {
          setErrorMsg('Please enter a valid registered email address.');
          return;
        }
        const res = await sendPasswordReset(trimmedEmail);
        if (res.error) {
          if (/rate limit|too many/i.test(res.error)) {
            setErrorMsg(
              'Too many password reset requests were sent recently. Please wait a minute and try again.'
            );
          } else {
            setErrorMsg(res.error);
          }
          return;
        }
        setSuccessMsg(
          'If an account exists with this email, a password reset link has been sent.'
        );
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleGoogle = async () => {
    setErrorMsg(null);
    setSuccessMsg(null);
    setGoogleLoading(true);
    try {
      if (fromPath) {
        sessionStorage.setItem('obliss_post_auth_redirect', fromPath);
      }
      const { error } = await signInWithGoogle();
      if (error) setErrorMsg(error);
    } finally {
      setGoogleLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#FFF7EB] flex flex-col justify-center py-10 px-4 sm:px-6 relative">
      <div className="max-w-md w-full mx-auto">
        <Link
          to="/"
          className="inline-flex items-center gap-2 text-sm font-medium text-[#5C3A2E] hover:text-[#302019] mb-6"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to CAFE O’BLISS</span>
        </Link>

        <div className="bg-white rounded-[2rem] border border-[#EADCC8] shadow-[0_24px_60px_rgba(48,32,25,0.08)] p-7 sm:p-9">
          {/* Header */}
          <div className="flex items-center gap-3 mb-6">
            <span className="w-11 h-11 rounded-full bg-[#302019] text-[#FFF7EB] flex items-center justify-center">
              <Coffee className="w-5 h-5" />
            </span>
            <div>
              <h1 className="font-display text-2xl font-bold text-[#302019]">
                {mode === 'signin'
                  ? 'Welcome Back'
                  : mode === 'signup'
                    ? 'Join CAFE O’BLISS'
                    : 'Forgot Password'}
              </h1>
              <p className="font-accent italic text-sm text-[#B77945]">
                {mode === 'forgot'
                  ? 'Enter your registered email address to receive a reset link'
                  : 'Order faster, reserve tables & track your bliss'}
              </p>
            </div>
          </div>

          {/* Mode Tabs */}
          {mode !== 'forgot' && (
            <div className="grid grid-cols-2 gap-2 p-1 rounded-full bg-[#FFF7EB] border border-[#EADCC8] mb-6">
              <button
                type="button"
                onClick={() => {
                  setMode('signin');
                  setErrorMsg(null);
                }}
                className={`py-2 rounded-full text-xs font-semibold transition-colors cursor-pointer ${
                  mode === 'signin'
                    ? 'bg-[#302019] text-[#FFF7EB]'
                    : 'text-[#5C3A2E]'
                }`}
              >
                Sign In
              </button>
              <button
                type="button"
                onClick={() => {
                  setMode('signup');
                  setErrorMsg(null);
                }}
                className={`py-2 rounded-full text-xs font-semibold transition-colors cursor-pointer ${
                  mode === 'signup'
                    ? 'bg-[#302019] text-[#FFF7EB]'
                    : 'text-[#5C3A2E]'
                }`}
              >
                Create Account
              </button>
            </div>
          )}

          {errorMsg && (
            <div className="mb-5 p-3.5 rounded-2xl bg-red-50 border border-red-200 text-red-800 text-xs flex items-start gap-2.5">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{errorMsg}</span>
            </div>
          )}

          {successMsg && (
            <div className="mb-5 p-3.5 rounded-2xl bg-[#78866B]/15 border border-[#78866B]/40 text-[#302019] text-xs flex items-start gap-2.5">
              <CheckCircle2 className="w-4 h-4 text-[#78866B] shrink-0 mt-0.5" />
              <span>{successMsg}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {mode === 'signup' && (
              <>
                <div>
                  <label className="block text-xs font-medium text-[#5C3A2E] mb-1.5">
                    Full Name *
                  </label>
                  <div className="relative">
                    <User className="w-4 h-4 text-[#B77945] absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      required
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="Aarav Deshmukh"
                      className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#FFF7EB]/60 border border-[#EADCC8] text-sm text-[#302019] focus:outline-none focus:border-[#B77945]"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#5C3A2E] mb-1.5">
                    Phone Number *
                  </label>
                  <div className="relative">
                    <Phone className="w-4 h-4 text-[#B77945] absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="tel"
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="9876543210"
                      className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#FFF7EB]/60 border border-[#EADCC8] text-sm text-[#302019] focus:outline-none focus:border-[#B77945]"
                    />
                  </div>
                </div>
              </>
            )}

            <div>
              <label className="block text-xs font-medium text-[#5C3A2E] mb-1.5">
                {mode === 'forgot' ? 'Registered Email Address *' : 'Email Address *'}
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-[#B77945] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#FFF7EB]/60 border border-[#EADCC8] text-sm text-[#302019] focus:outline-none focus:border-[#B77945]"
                />
              </div>
            </div>

            {mode !== 'forgot' && (
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-xs font-medium text-[#5C3A2E]">
                    Password *
                  </label>
                  {mode === 'signin' && (
                    <button
                      type="button"
                      onClick={() => {
                        setMode('forgot');
                        setErrorMsg(null);
                        setSuccessMsg(null);
                      }}
                      className="text-xs text-[#B77945] hover:underline cursor-pointer"
                    >
                      Forgot password?
                    </button>
                  )}
                </div>
                <div className="relative">
                  <Lock className="w-4 h-4 text-[#B77945] absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full pl-10 pr-10 py-2.5 rounded-xl bg-[#FFF7EB]/60 border border-[#EADCC8] text-sm text-[#302019] focus:outline-none focus:border-[#B77945]"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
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
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3 rounded-full bg-[#5C3A2E] hover:bg-[#302019] disabled:opacity-60 text-[#FFF7EB] font-medium text-sm transition-colors cursor-pointer inline-flex items-center justify-center gap-2"
            >
              {submitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>
                    {mode === 'forgot' ? 'Sending Reset Link…' : 'Please wait…'}
                  </span>
                </>
              ) : mode === 'signin' ? (
                'Sign In'
              ) : mode === 'signup' ? (
                'Create Customer Account'
              ) : (
                'Send Reset Link'
              )}
            </button>

            {mode === 'forgot' && (
              <button
                type="button"
                onClick={() => {
                  setMode('signin');
                  setErrorMsg(null);
                  setSuccessMsg(null);
                }}
                className="w-full py-2 text-xs font-medium text-[#5C3A2E] hover:text-[#302019] cursor-pointer"
              >
                Back to Sign In
              </button>
            )}
          </form>

          {mode !== 'forgot' && (
            <>
              <div className="my-5 flex items-center gap-3">
                <div className="h-px flex-1 bg-[#EADCC8]" />
                <span className="text-[11px] uppercase tracking-widest text-[#5C3A2E]/60">
                  or
                </span>
                <div className="h-px flex-1 bg-[#EADCC8]" />
              </div>

              <button
                type="button"
                disabled={googleLoading}
                onClick={handleGoogle}
                className="w-full py-2.5 px-4 rounded-full bg-white border border-[#EADCC8] hover:border-[#B77945] disabled:opacity-60 text-[#302019] text-sm font-medium flex items-center justify-center gap-2.5 transition-colors cursor-pointer"
              >
                <svg className="w-4 h-4" viewBox="0 0 24 24" aria-hidden="true">
                  <path
                    fill="#EA4335"
                    d="M12 10.2v3.9h5.4c-.2 1.3-1.5 3.9-5.4 3.9-3.3 0-6-2.7-6-6s2.7-6 6-6c1.9 0 3.1.8 3.8 1.5l2.6-2.5C16.7 3.4 14.6 2.5 12 2.5 6.8 2.5 2.5 6.8 2.5 12s4.3 9.5 9.5 9.5c5.5 0 9.1-3.9 9.1-9.3 0-.6-.1-1.1-.2-1.6H12z"
                  />
                </svg>
                <span>
                  {googleLoading ? 'Connecting to Google…' : 'Continue with Google'}
                </span>
              </button>
            </>
          )}

          {/* Separate Staff & Owner Portal Links */}
          <div className="mt-7 pt-5 border-t border-[#EADCC8] flex items-center justify-between text-xs text-[#5C3A2E]/80">
            <Link to="/employee/login" className="hover:text-[#B77945] font-medium">
              Employee Portal →
            </Link>
            <Link to="/admin/login" className="hover:text-[#B77945] font-medium">
              Owner / Admin →
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};
