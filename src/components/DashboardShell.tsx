import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Coffee, LogOut, Menu, X, Home, User, LucideIcon } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export interface DashboardNavItem {
  id: string;
  label: string;
  icon: LucideIcon;
  badge?: number;
}

interface DashboardShellProps {
  title: string;
  roleLabel: string;
  navItems: DashboardNavItem[];
  activeTab: string;
  onSelectTab: (id: string) => void;
  children: React.ReactNode;
}

export const DashboardShell: React.FC<DashboardShellProps> = ({
  title,
  roleLabel,
  navItems,
  activeTab,
  onSelectTab,
  children,
}) => {
  const { user, profile, signOut } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const renderSidebarContent = () => (
    <div className="flex flex-col h-full bg-[#302019] text-[#FFF7EB] p-5">
      <div className="flex items-center justify-between pb-6 border-b border-[#FFF7EB]/12">
        <Link to="/" className="flex items-center gap-2.5">
          <span className="w-9 h-9 rounded-full bg-[#B77945] text-white flex items-center justify-center">
            <Coffee className="w-4 h-4" />
          </span>
          <div>
            <p className="font-display text-lg font-bold tracking-wider">
              CAFE O’BLISS
            </p>
            <p className="text-[10px] uppercase tracking-[0.18em] text-[#EADCC8]">
              {roleLabel}
            </p>
          </div>
        </Link>
        <button
          type="button"
          onClick={() => setSidebarOpen(false)}
          className="lg:hidden p-1.5 rounded-lg text-[#EADCC8] hover:bg-white/10"
          aria-label="Close sidebar"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      <nav className="flex-1 mt-6 space-y-1.5 overflow-y-auto">
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                onSelectTab(item.id);
                setSidebarOpen(false);
              }}
              className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors cursor-pointer ${
                active
                  ? 'bg-[#B77945] text-white shadow-sm'
                  : 'text-[#EADCC8]/85 hover:bg-white/10 hover:text-white'
              }`}
            >
              <span className="flex items-center gap-2.5">
                <Icon className="w-4 h-4" />
                <span>{item.label}</span>
              </span>
              {item.badge !== undefined && item.badge > 0 && (
                <span
                  className={`px-2 py-0.5 rounded-full text-[11px] font-semibold ${
                    active
                      ? 'bg-white text-[#302019]'
                      : 'bg-[#B77945]/30 text-[#FFF7EB]'
                  }`}
                >
                  {item.badge}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      <div className="pt-5 border-t border-[#FFF7EB]/12 space-y-2.5">
        <div className="px-2">
          <p className="text-xs font-semibold text-[#FFF7EB] truncate">
            {profile?.full_name || 'CAFE O’BLISS User'}
          </p>
          <p className="text-[11px] text-[#EADCC8]/70 truncate">
            {profile?.email}
          </p>
        </div>

        <Link
          to="/"
          className="w-full flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-medium text-[#EADCC8] hover:bg-white/10 transition-colors"
        >
          <Home className="w-4 h-4" />
          <span>Public Café Site</span>
        </Link>

        <button
          type="button"
          onClick={() => signOut()}
          className="w-full flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-medium text-red-200 hover:bg-red-500/20 transition-colors cursor-pointer"
        >
          <LogOut className="w-4 h-4" />
          <span>Sign Out</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#FFF7EB] text-[#302019] flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-68 shrink-0 sticky top-0 h-screen">
        {renderSidebarContent()}
      </aside>

      {/* Mobile Sidebar Overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-50 lg:hidden flex"
          onClick={() => setSidebarOpen(false)}
        >
          <div className="fixed inset-0 bg-[#302019]/60 backdrop-blur-xs" />
          <div
            className="relative z-10 w-72 h-full"
            onClick={(e) => e.stopPropagation()}
          >
            {renderSidebarContent()}
          </div>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="sticky top-0 z-30 bg-[#FFF7EB]/95 backdrop-blur-md border-b border-[#EADCC8] px-4 sm:px-8 py-4 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open dashboard navigation"
              className="lg:hidden p-2 rounded-xl bg-white border border-[#EADCC8] text-[#302019]"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div>
              <h1 className="font-display text-xl sm:text-2xl font-bold text-[#302019]">
                {title}
              </h1>
              <p className="text-xs text-[#5C3A2E]/75 hidden sm:block">
                New Nandanvan, Nagpur · Live Connected Workspace
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <div className="hidden sm:inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white border border-[#EADCC8] text-xs font-medium text-[#302019] max-w-[240px]">
              <User className="w-3.5 h-3.5 text-[#B77945] shrink-0" />
              <span className="truncate">
                {profile?.full_name?.trim() || user?.email || 'Signed In'}
              </span>
            </div>
            <Link
              to="/"
              className="px-4 py-2 rounded-full bg-white border border-[#EADCC8] hover:border-[#B77945] text-xs font-medium text-[#302019] transition-colors"
            >
              View Storefront
            </Link>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-8 max-w-7xl w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
};
