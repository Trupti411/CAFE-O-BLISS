import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { Coffee, ShieldAlert } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { AppRole } from '../types/cafe';

interface ProtectedRouteProps {
  allowedRoles: AppRole[];
  loginPath?: string;
  children: React.ReactNode;
}

export function getDashboardPathForRole(role: AppRole | null): string {
  if (role === 'admin') return '/admin/dashboard';
  if (role === 'employee') return '/employee/dashboard';
  return '/customer/dashboard';
}

export const ProtectedRoute: React.FC<ProtectedRouteProps> = ({
  allowedRoles,
  loginPath = '/login',
  children,
}) => {
  const { user, role, isActive, loading, signOut } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="min-h-screen bg-[#FFF7EB] flex flex-col items-center justify-center gap-4 text-[#302019]">
        <div className="w-12 h-12 rounded-full bg-[#302019] text-[#FFF7EB] flex items-center justify-center animate-pulse">
          <Coffee className="w-6 h-6" />
        </div>
        <p className="font-accent italic text-lg text-[#5C3A2E]">
          Verifying your CAFE O’BLISS session…
        </p>
      </div>
    );
  }

  if (!user) {
    return <Navigate to={loginPath} state={{ from: location.pathname }} replace />;
  }

  if (!isActive) {
    return (
      <div className="min-h-screen bg-[#FFF7EB] flex items-center justify-center p-6">
        <div className="max-w-md w-full bg-white rounded-[2rem] border border-[#EADCC8] p-8 text-center shadow-xl">
          <div className="w-14 h-14 rounded-full bg-red-50 text-red-700 flex items-center justify-center mx-auto mb-4">
            <ShieldAlert className="w-7 h-7" />
          </div>
          <h1 className="font-display text-2xl font-bold text-[#302019]">
            Account Inactive
          </h1>
          <p className="mt-2 text-sm text-[#5C3A2E]">
            Your account access is currently deactivated. Please contact CAFE O’BLISS
            management if you believe this is an error.
          </p>
          <button
            type="button"
            onClick={() => signOut()}
            className="mt-6 px-6 py-2.5 rounded-full bg-[#302019] text-[#FFF7EB] text-sm font-medium cursor-pointer"
          >
            Sign Out
          </button>
        </div>
      </div>
    );
  }

  if (!role || !allowedRoles.includes(role)) {
    const homeForRole = getDashboardPathForRole(role);
    return (
      <div className="min-h-screen bg-[#FFF7EB] flex items-center justify-center p-6">
        <div className="max-w-md w-full bg-white rounded-[2rem] border border-[#EADCC8] p-8 text-center shadow-xl">
          <div className="w-14 h-14 rounded-full bg-[#EADCC8]/70 text-[#5C3A2E] flex items-center justify-center mx-auto mb-4">
            <ShieldAlert className="w-7 h-7" />
          </div>
          <h1 className="font-display text-2xl font-bold text-[#302019]">
            Access Restricted
          </h1>
          <p className="mt-2 text-sm text-[#5C3A2E]">
            Your current role (<strong className="uppercase">{role ?? 'guest'}</strong>)
            does not have permission to open this workspace.
          </p>
          <div className="mt-6 flex flex-col sm:flex-row gap-3 justify-center">
            <a
              href={homeForRole}
              className="px-6 py-2.5 rounded-full bg-[#5C3A2E] text-[#FFF7EB] text-sm font-medium hover:bg-[#302019] transition-colors"
            >
              Go to My Dashboard
            </a>
            <button
              type="button"
              onClick={() => signOut()}
              className="px-6 py-2.5 rounded-full border border-[#EADCC8] text-[#5C3A2E] text-sm font-medium hover:border-[#B77945] cursor-pointer"
            >
              Sign Out
            </button>
          </div>
        </div>
      </div>
    );
  }

  return <>{children}</>;
};
