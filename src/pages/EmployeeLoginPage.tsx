import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Coffee,
  Lock,
  Mail,
  ArrowLeft,
  AlertCircle,
  BadgeCheck,
  User,
  Phone,
  Briefcase,
  CheckCircle2,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

type EmpAuthMode = 'signin' | 'signup' | 'forgot';

export const EmployeeLoginPage: React.FC = () => {
  const {
    user,
    role,
    isActive,
    isRecoverySession,
    signInWithEmail,
    signUpEmployee,
    sendPasswordReset,
    signOut,
  } = useAuth();
  const navigate = useNavigate();

  const [mode, setMode] = useState<EmpAuthMode>('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [designation, setDesignation] = useState('Barista & Floor Staff');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  useEffect(() => {
    if (
      user &&
      isActive &&
      !isRecoverySession &&
      (role === 'employee' || role === 'admin')
    ) {
      navigate('/employee/dashboard', { replace: true });
    }
  }, [user, role, isActive, isRecoverySession, navigate]);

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
          await signOut();
          setErrorMsg(
            'Your employee access has been deactivated. Please contact the Café Administrator.'
          );
          return;
        }

        if (res.role !== 'employee' && res.role !== 'admin') {
          await signOut();
          setErrorMsg(
            'Access denied: This login portal is restricted to authorized CAFE O’BLISS staff.'
          );
          return;
        }

        navigate('/employee/dashboard', { replace: true });
      } else if (mode === 'signup') {
        if (password.length < 6) {
          setErrorMsg('Password must be at least 6 characters.');
          return;
        }
        const res = await signUpEmployee({
          email,
          password,
          fullName,
          phone,
          designation,
        });
        if (res.error) {
          setErrorMsg(res.error);
          return;
        }
        navigate('/employee/dashboard', { replace: true });
      } else {
        const trimmedEmail = email.trim();
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
          setErrorMsg('Please enter a valid registered email address.');
          return;
        }
        const res = await sendPasswordReset(trimmedEmail);
        if (res.error) {
          setErrorMsg(res.error);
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

  return (
    <div className="min-h-screen bg-[#302019] text-[#FFF7EB] flex flex-col justify-center py-10 px-4 sm:px-6">
      <div className="max-w-md w-full mx-auto">
        <Link
          to="/"
          className="inline-flex items-center gap-2 text-sm font-medium text-[#EADCC8] hover:text-[#FFF7EB] mb-6"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to CAFE O’BLISS</span>
        </Link>

        <div className="bg-[#FFF7EB] text-[#302019] rounded-[2rem] border border-[#EADCC8] shadow-2xl p-7 sm:p-9">
          <div className="flex items-center gap-3 mb-5">
            <span className="w-11 h-11 rounded-full bg-[#5C3A2E] text-[#FFF7EB] flex items-center justify-center">
              <BadgeCheck className="w-5 h-5" />
            </span>
            <div>
              <span className="text-[11px] uppercase tracking-[0.16em] text-[#78866B] font-semibold">
                Staff Operations
              </span>
              <h1 className="font-display text-2xl font-bold text-[#302019]">
                {mode === 'signin'
                  ? 'Employee Sign In'
                  : mode === 'signup'
                    ? 'Create Employee Account'
                    : 'Reset Staff Password'}
              </h1>
            </div>
          </div>

          {/* Mode Tabs */}
          {mode !== 'forgot' && (
            <div className="grid grid-cols-2 gap-2 p-1 rounded-full bg-white border border-[#EADCC8] mb-5">
              <button
                type="button"
                onClick={() => {
                  setMode('signin');
                  setErrorMsg(null);
                  setSuccessMsg(null);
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
                  setSuccessMsg(null);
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
                      placeholder="Rohan Verma"
                      className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white border border-[#EADCC8] text-sm text-[#302019] focus:outline-none focus:border-[#B77945]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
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
                        className="w-full pl-10 pr-3 py-2.5 rounded-xl bg-white border border-[#EADCC8] text-sm text-[#302019] focus:outline-none focus:border-[#B77945]"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#5C3A2E] mb-1.5">
                      Designation
                    </label>
                    <div className="relative">
                      <Briefcase className="w-4 h-4 text-[#B77945] absolute left-3.5 top-1/2 -translate-y-1/2" />
                      <select
                        value={designation}
                        onChange={(e) => setDesignation(e.target.value)}
                        className="w-full pl-10 pr-3 py-2.5 rounded-xl bg-white border border-[#EADCC8] text-sm text-[#302019] focus:outline-none focus:border-[#B77945]"
                      >
                        <option value="Barista & Floor Staff">
                          Barista & Floor Staff
                        </option>
                        <option value="Kitchen & Chef">Kitchen & Chef</option>
                        <option value="Floor Supervisor">
                          Floor Supervisor
                        </option>
                        <option value="Cashier & Counter">
                          Cashier & Counter
                        </option>
                      </select>
                    </div>
                  </div>
                </div>
              </>
            )}

            <div>
              <label className="block text-xs font-medium text-[#5C3A2E] mb-1.5">
                Staff Email *
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-[#B77945] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="staff@cafeobliss.in"
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white border border-[#EADCC8] text-sm text-[#302019] focus:outline-none focus:border-[#B77945]"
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
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white border border-[#EADCC8] text-sm text-[#302019] focus:outline-none focus:border-[#B77945]"
                  />
                </div>
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3 rounded-full bg-[#302019] hover:bg-[#5C3A2E] disabled:opacity-60 text-[#FFF7EB] font-medium text-sm transition-colors cursor-pointer"
            >
              {submitting
                ? 'Please wait…'
                : mode === 'signin'
                  ? 'Sign In to Staff Workspace'
                  : mode === 'signup'
                    ? 'Create Employee Account'
                    : 'Send Reset Link'}
            </button>

            {mode === 'forgot' && (
              <button
                type="button"
                onClick={() => setMode('signin')}
                className="w-full py-2 text-xs font-medium text-[#5C3A2E] hover:text-[#302019] cursor-pointer"
              >
                Back to Staff Sign In
              </button>
            )}
          </form>

          <div className="mt-6 pt-4 border-t border-[#EADCC8] flex items-center justify-between text-xs text-[#5C3A2E]/80">
            <Link to="/login" className="hover:text-[#B77945] flex items-center gap-1">
              <Coffee className="w-3.5 h-3.5" />
              Customer Login
            </Link>
            <Link to="/admin/login" className="hover:text-[#B77945]">
              Admin Portal →
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};
