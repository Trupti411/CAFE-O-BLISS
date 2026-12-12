import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ShieldCheck, Lock, Mail, ArrowLeft, AlertCircle } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export const AdminLoginPage: React.FC = () => {
  const { user, role, isActive, signInWithEmail, signOut } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (user && isActive && role === 'admin') {
      navigate('/admin/dashboard', { replace: true });
    }
  }, [user, role, isActive, navigate]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSubmitting(true);

    try {
      const res = await signInWithEmail(email, password);
      if (res.error) {
        setErrorMsg(res.error);
        return;
      }

      if (!res.isActive || res.role !== 'admin') {
        await signOut();
        setErrorMsg(
          'Access denied: Administrator / Owner role verified by database policy is required.'
        );
        return;
      }

      navigate('/admin/dashboard', { replace: true });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#302019] text-[#FFF7EB] flex flex-col justify-center py-10 px-4 sm:px-6 relative overflow-hidden">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-10 right-10 w-80 h-80 rounded-full bg-[#B77945]/10 blur-3xl"
      />

      <div className="max-w-md w-full mx-auto relative z-10">
        <Link
          to="/"
          className="inline-flex items-center gap-2 text-sm font-medium text-[#EADCC8] hover:text-[#FFF7EB] mb-6"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to CAFE O’BLISS</span>
        </Link>

        <div className="bg-[#FFF7EB] text-[#302019] rounded-[2rem] border border-[#EADCC8] shadow-2xl p-7 sm:p-9">
          <div className="flex items-center gap-3 mb-5">
            <span className="w-11 h-11 rounded-full bg-[#B77945] text-white flex items-center justify-center">
              <ShieldCheck className="w-5 h-5" />
            </span>
            <div>
              <span className="text-[11px] uppercase tracking-[0.16em] text-[#B77945] font-semibold">
                Owner Console
              </span>
              <h1 className="font-display text-2xl font-bold text-[#302019]">
                Admin / Owner Login
              </h1>
            </div>
          </div>

          <p className="text-xs text-[#5C3A2E] bg-[#EADCC8]/50 border border-[#EADCC8] rounded-2xl p-3.5 mb-5">
            Protected administrative access. No public admin registration is permitted.
            Authorization is verified directly against database RBAC policies.
          </p>

          {errorMsg && (
            <div className="mb-5 p-3.5 rounded-2xl bg-red-50 border border-red-200 text-red-800 text-xs flex items-start gap-2.5">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{errorMsg}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-[#5C3A2E] mb-1.5">
                Administrator Email *
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-[#B77945] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="owner@cafeobliss.in"
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white border border-[#EADCC8] text-sm text-[#302019] focus:outline-none focus:border-[#B77945]"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-[#5C3A2E] mb-1.5">
                Password *
              </label>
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

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3 rounded-full bg-[#B77945] hover:bg-[#9d6435] disabled:opacity-60 text-white font-medium text-sm transition-colors cursor-pointer"
            >
              {submitting ? 'Verifying Privileges…' : 'Enter Owner Dashboard'}
            </button>
          </form>

          <div className="mt-6 pt-4 border-t border-[#EADCC8] flex items-center justify-between text-xs text-[#5C3A2E]/80">
            <Link to="/employee/login" className="hover:text-[#B77945]">
              ← Employee Login
            </Link>
            <Link to="/login" className="hover:text-[#B77945]">
              Customer Login →
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};
