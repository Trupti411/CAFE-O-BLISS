import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Menu, X, ShoppingBag, Coffee, ArrowUpRight, User, LogOut } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { getDashboardPathForRole } from './ProtectedRoute';

interface NavbarProps {
  activeSection: string;
  onSelectSection?: (id: string) => void;
  cartCount: number;
  onOpenCart: () => void;
}

const NAV_LINKS = [
  { id: 'home', label: 'Home' },
  { id: 'about', label: 'About' },
  { id: 'menu', label: 'Menu' },
  { id: 'gallery', label: 'Gallery' },
  { id: 'reviews', label: 'Reviews' },
  { id: 'contact', label: 'Contact' },
];

export const Navbar: React.FC<NavbarProps> = ({
  activeSection,
  onSelectSection,
  cartCount,
  onOpenCart,
}) => {
  const { user, role, profile, signOut } = useAuth();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      const y = Math.max(
        window.scrollY || 0,
        document.documentElement.scrollTop || 0,
        document.body.scrollTop || 0
      );
      setScrolled(y > 48);
    };
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    document.addEventListener('scroll', handleScroll, { passive: true, capture: true });
    return () => {
      window.removeEventListener('scroll', handleScroll);
      document.removeEventListener('scroll', handleScroll, { capture: true });
    };
  }, []);

  const handleNavClick = (id: string) => {
    setMobileOpen(false);
    onSelectSection?.(id);
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const accountTarget = user ? getDashboardPathForRole(role) : '/login';
  const accountDisplayName = user
    ? profile?.full_name?.trim() || user.email || 'Account'
    : 'Sign In';
  const roleTag =
    user && role === 'admin'
      ? 'Admin'
      : user && role === 'employee'
        ? 'Staff'
        : null;

  return (
    <>
      <header
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${
          scrolled
            ? 'bg-[#FFF7EB]/95 backdrop-blur-md border-b border-[#EADCC8] shadow-[0_8px_30px_rgba(48,32,25,0.06)] py-3.5'
            : 'bg-gradient-to-b from-[#302019]/70 via-[#302019]/30 to-transparent py-5'
        }`}
      >
        <div className="max-w-7xl mx-auto px-5 sm:px-8 flex items-center justify-between gap-4">
          {/* Brand Logo */}
          <a
            href="#home"
            onClick={(e) => {
              e.preventDefault();
              handleNavClick('home');
            }}
            className="flex items-center gap-2.5 group"
          >
            <span
              className={`w-9 h-9 rounded-full flex items-center justify-center transition-colors duration-300 border ${
                scrolled
                  ? 'bg-[#302019] text-[#FFF7EB] border-[#302019]'
                  : 'bg-[#FFF7EB]/15 text-[#FFF7EB] border-[#FFF7EB]/35 backdrop-blur-sm'
              }`}
            >
              <Coffee className="w-4 h-4 transition-transform duration-300 group-hover:rotate-12" />
            </span>
            <div className="flex flex-col">
              <span
                className={`font-display text-xl sm:text-2xl font-bold tracking-wider transition-colors duration-300 ${
                  scrolled ? 'text-[#302019]' : 'text-[#FFF7EB]'
                }`}
              >
                CAFE O’BLISS
              </span>
              <span
                className={`font-accent italic text-[11px] tracking-[0.18em] -mt-1 hidden sm:block transition-colors duration-300 ${
                  scrolled ? 'text-[#B77945]' : 'text-[#EADCC8]'
                }`}
              >
                Nagpur · Est. Bliss
              </span>
            </div>
          </a>

          {/* Desktop Navigation */}
          <nav
            aria-label="Primary Navigation"
            className="hidden lg:flex items-center gap-1"
          >
            {NAV_LINKS.map((link) => {
              const isActive = activeSection === link.id;
              return (
                <a
                  key={link.id}
                  href={`#${link.id}`}
                  onClick={(e) => {
                    e.preventDefault();
                    handleNavClick(link.id);
                  }}
                  className={`relative px-4 py-2 text-sm font-medium tracking-wide transition-colors duration-300 rounded-full ${
                    scrolled
                      ? isActive
                        ? 'text-[#302019]'
                        : 'text-[#5C3A2E]/80 hover:text-[#302019]'
                      : isActive
                        ? 'text-[#FFF7EB]'
                        : 'text-[#FFF7EB]/80 hover:text-[#FFF7EB]'
                  }`}
                >
                  {link.label}
                  {isActive && (
                    <motion.span
                      layoutId="nav-active-pill"
                      transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                      className={`absolute inset-x-3 -bottom-0.5 h-0.5 rounded-full ${
                        scrolled ? 'bg-[#B77945]' : 'bg-[#EADCC8]'
                      }`}
                    />
                  )}
                </a>
              );
            })}
          </nav>

          {/* Right-side CTA, Account & Tray */}
          <div className="flex items-center gap-2 sm:gap-2.5">
            <Link
              to={accountTarget}
              title={user?.email ?? 'Sign In'}
              className={`hidden sm:inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full border text-xs sm:text-sm font-medium transition-all duration-300 max-w-[220px] ${
                scrolled
                  ? 'border-[#EADCC8] bg-white text-[#302019] hover:border-[#B77945]'
                  : 'border-[#FFF7EB]/30 bg-[#FFF7EB]/10 text-[#FFF7EB] hover:bg-[#FFF7EB]/20 backdrop-blur-sm'
              }`}
            >
              <User className="w-3.5 h-3.5 shrink-0" />
              <span className="truncate">{accountDisplayName}</span>
              {roleTag && (
                <span className="px-1.5 py-0.5 rounded-full bg-[#B77945] text-white text-[10px] font-semibold uppercase shrink-0">
                  {roleTag}
                </span>
              )}
            </Link>

            {user && (
              <button
                type="button"
                onClick={() => signOut()}
                title="Sign Out"
                aria-label="Sign Out"
                className={`hidden sm:inline-flex items-center justify-center p-2 rounded-full border transition-all duration-300 cursor-pointer ${
                  scrolled
                    ? 'border-[#EADCC8] bg-white text-[#5C3A2E] hover:border-red-300 hover:text-red-700'
                    : 'border-[#FFF7EB]/30 bg-[#FFF7EB]/10 text-[#FFF7EB] hover:bg-red-500/20 backdrop-blur-sm'
                }`}
              >
                <LogOut className="w-3.5 h-3.5" />
              </button>
            )}

            <button
              type="button"
              onClick={onOpenCart}
              aria-label="Open Bliss Order Tray"
              className={`relative flex items-center gap-2 px-3 py-2 rounded-full border text-sm font-medium transition-all duration-300 cursor-pointer ${
                scrolled
                  ? 'border-[#EADCC8] bg-white text-[#302019] hover:border-[#B77945]'
                  : 'border-[#FFF7EB]/30 bg-[#FFF7EB]/10 text-[#FFF7EB] hover:bg-[#FFF7EB]/20 backdrop-blur-sm'
              }`}
            >
              <ShoppingBag className="w-4 h-4" />
              <span className="hidden sm:inline">Tray</span>
              {cartCount > 0 && (
                <span className="min-w-[20px] h-5 px-1.5 rounded-full bg-[#B77945] text-white text-[11px] font-semibold flex items-center justify-center">
                  {cartCount}
                </span>
              )}
            </button>

            <a
              href="#menu"
              onClick={(e) => {
                e.preventDefault();
                handleNavClick('menu');
              }}
              className={`hidden md:inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full text-sm font-medium transition-all duration-300 shadow-sm hover:-translate-y-0.5 ${
                scrolled
                  ? 'bg-[#5C3A2E] text-[#FFF7EB] hover:bg-[#302019]'
                  : 'bg-[#FFF7EB] text-[#302019] hover:bg-[#EADCC8]'
              }`}
            >
              <span>Explore Menu</span>
              <ArrowUpRight className="w-4 h-4" />
            </a>

            {/* Mobile Hamburger Button */}
            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
              className={`lg:hidden p-2.5 rounded-full border transition-colors cursor-pointer ${
                scrolled
                  ? 'border-[#EADCC8] bg-white text-[#302019]'
                  : 'border-[#FFF7EB]/30 bg-[#302019]/40 text-[#FFF7EB] backdrop-blur-sm'
              }`}
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Drawer Menu */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, y: -16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -16 }}
            transition={{ duration: 0.28, ease: 'easeOut' }}
            className="fixed inset-x-0 top-[68px] z-40 mx-4 rounded-3xl bg-[#FFF7EB] border border-[#EADCC8] shadow-2xl p-6 lg:hidden"
          >
            <div className="flex flex-col gap-1.5">
              {NAV_LINKS.map((link) => {
                const isActive = activeSection === link.id;
                return (
                  <a
                    key={link.id}
                    href={`#${link.id}`}
                    onClick={(e) => {
                      e.preventDefault();
                      handleNavClick(link.id);
                    }}
                    className={`flex items-center justify-between px-4 py-3 rounded-2xl text-base font-medium transition-colors ${
                      isActive
                        ? 'bg-[#EADCC8]/70 text-[#302019]'
                        : 'text-[#5C3A2E] hover:bg-[#EADCC8]/40'
                    }`}
                  >
                    <span>{link.label}</span>
                    {isActive && (
                      <span className="w-2 h-2 rounded-full bg-[#B77945]" />
                    )}
                  </a>
                );
              })}
            </div>

            <div className="mt-5 pt-4 border-t border-[#EADCC8] flex flex-col gap-2.5">
              <Link
                to={accountTarget}
                onClick={() => setMobileOpen(false)}
                className="w-full py-3 px-5 rounded-full bg-white border border-[#EADCC8] text-[#302019] text-center font-medium text-sm hover:border-[#B77945] transition-colors flex items-center justify-center gap-2"
              >
                <User className="w-4 h-4 text-[#B77945]" />
                <span className="truncate">
                  {user
                    ? `${accountDisplayName}${user.email && accountDisplayName !== user.email ? ` (${user.email})` : ''}`
                    : 'Customer / Staff Sign In'}
                </span>
              </Link>
              <a
                href="#menu"
                onClick={(e) => {
                  e.preventDefault();
                  handleNavClick('menu');
                }}
                className="w-full py-3 px-5 rounded-full bg-[#5C3A2E] text-[#FFF7EB] text-center font-medium text-sm hover:bg-[#302019] transition-colors"
              >
                Explore Menu
              </a>
              <p className="text-center font-accent italic text-sm text-[#78866B] mt-1">
                “A Little Bliss in Every Bite.” · New Nandanvan, Nagpur
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};
