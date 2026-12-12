import React, { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Coffee, AlertCircle } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../context/AuthContext';
import { getDashboardPathForRole } from '../components/ProtectedRoute';

export const AuthCallbackPage: React.FC = () => {
  const { user, role, isActive, loading, refreshAuth } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [oauthError, setOauthError] = useState<string | null>(null);

  useEffect(() => {
    const searchParams = new URLSearchParams(location.search);
    const hashParams = new URLSearchParams(location.hash.replace(/^#/, ''));
    const errMsg =
      searchParams.get('error_description') ||
      hashParams.get('error_description') ||
      searchParams.get('error') ||
      hashParams.get('error');

    if (errMsg) {
      setOauthError(decodeURIComponent(errMsg.replace(/\+/g, ' ')));
      return;
    }

    const code = searchParams.get('code');
    if (code) {
      supabase.auth
        .exchangeCodeForSession(code)
        .then(({ error }) => {
          if (error) {
            setOauthError(error.message);
          } else {
            refreshAuth();
          }
        });
    } else {
      refreshAuth();
    }
  }, [location.search, location.hash, refreshAuth]);

  useEffect(() => {
    if (oauthError || loading) return;
    if (user && isActive && role) {
      const savedRedirect = sessionStorage.getItem('obliss_post_auth_redirect');
      sessionStorage.removeItem('obliss_post_auth_redirect');
      if (role === 'customer') {
        navigate(savedRedirect === '/checkout' ? '/checkout' : '/', {
          replace: true,
        });
      } else {
        navigate(getDashboardPathForRole(role), { replace: true });
      }
    } else if (!user) {
      const timer = setTimeout(() => {
        navigate('/login', {
          replace: true,
          state: {
            oauthError:
              'Sign-in session could not be established. Please try again.',
          },
        });
      }, 2800);
      return () => clearTimeout(timer);
    }
  }, [user, role, isActive, loading, oauthError, navigate]);

  if (oauthError) {
    return (
      <div className="min-h-screen bg-[#FFF7EB] flex items-center justify-center p-6">
        <div className="max-w-md w-full bg-white rounded-[2rem] border border-[#EADCC8] p-8 text-center shadow-xl space-y-4">
          <div className="w-12 h-12 rounded-full bg-red-50 text-red-700 flex items-center justify-center mx-auto">
            <AlertCircle className="w-6 h-6" />
          </div>
          <h1 className="font-display text-2xl font-bold text-[#302019]">
            Authentication Cancelled or Failed
          </h1>
          <p className="text-sm text-[#5C3A2E]">{oauthError}</p>
          <Link
            to="/login"
            className="inline-block px-6 py-2.5 rounded-full bg-[#5C3A2E] text-[#FFF7EB] text-sm font-medium hover:bg-[#302019]"
          >
            Back to Sign In
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#FFF7EB] flex flex-col items-center justify-center gap-4 text-[#302019]">
      <div className="w-12 h-12 rounded-full bg-[#302019] text-[#FFF7EB] flex items-center justify-center animate-pulse">
        <Coffee className="w-6 h-6" />
      </div>
      <p className="font-accent italic text-xl text-[#5C3A2E]">
        Completing your CAFE O’BLISS sign-in…
      </p>
    </div>
  );
};
