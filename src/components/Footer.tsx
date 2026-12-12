import React, { useState } from 'react';
import { Coffee, MapPin, Phone, ArrowUp, CheckCircle2 } from 'lucide-react';
import { BRAND_INFO } from '../data/cafeData';

export const Footer: React.FC = () => {
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setSubscribed(true);
    setEmail('');
  };

  return (
    <footer className="bg-[#302019] text-[#FFF7EB] pt-20 pb-10">
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10 pb-14 border-b border-[#FFF7EB]/12">
          {/* Brand Column */}
          <div className="lg:col-span-4">
            <div className="flex items-center gap-2.5">
              <span className="w-10 h-10 rounded-full bg-[#B77945] text-[#FFF7EB] flex items-center justify-center">
                <Coffee className="w-5 h-5" />
              </span>
              <div>
                <span className="font-display text-2xl font-bold tracking-wider">
                  CAFE O’BLISS
                </span>
                <p className="font-accent italic text-sm text-[#EADCC8]">
                  “{BRAND_INFO.tagline}”
                </p>
              </div>
            </div>
            <p className="mt-5 text-sm text-[#EADCC8]/80 leading-relaxed max-w-sm">
              A warm, Instagram-worthy neighbourhood café in New Nandanvan, Nagpur
              — serving specialty brews, creamy shakes, freshly pressed bites, and
              irresistible desserts.
            </p>
          </div>

          {/* Quick Links */}
          <div className="lg:col-span-2">
            <h3 className="font-display text-base font-semibold text-[#FFF7EB] mb-4">
              Explore
            </h3>
            <ul className="space-y-2.5 text-sm text-[#EADCC8]/80">
              {[
                { label: 'Home', href: '#home' },
                { label: 'About Us', href: '#about' },
                { label: 'Menu', href: '#menu' },
                { label: 'Gallery', href: '#gallery' },
                { label: 'Reviews', href: '#reviews' },
                { label: 'Visit Us', href: '#contact' },
              ].map((link) => (
                <li key={link.href}>
                  <a
                    href={link.href}
                    className="hover:text-[#B77945] transition-colors"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Visit & Hours */}
          <div className="lg:col-span-3 space-y-3 text-sm text-[#EADCC8]/80">
            <h3 className="font-display text-base font-semibold text-[#FFF7EB] mb-4">
              Visit & Hours
            </h3>
            <p className="flex items-start gap-2.5 leading-relaxed">
              <MapPin className="w-4 h-4 text-[#B77945] shrink-0 mt-0.5" />
              <span>{BRAND_INFO.address}</span>
            </p>
            <p className="flex items-center gap-2.5">
              <Phone className="w-4 h-4 text-[#B77945] shrink-0" />
              <a
                href={BRAND_INFO.phoneHref}
                className="hover:text-[#FFF7EB] transition-colors font-medium"
              >
                {BRAND_INFO.phone}
              </a>
            </p>
            <div className="pt-1 text-xs text-[#EADCC8]/70 space-y-1">
              {BRAND_INFO.hours.map((h) => (
                <p key={h.day}>
                  {h.day}: {h.time}
                </p>
              ))}
            </div>
          </div>

          {/* Bliss Club Newsletter */}
          <div className="lg:col-span-3">
            <h3 className="font-display text-base font-semibold text-[#FFF7EB] mb-4">
              Join the Bliss Club
            </h3>
            <p className="text-xs text-[#EADCC8]/80 leading-relaxed mb-4">
              Get seasonal menu launches, acoustic evening invites, and Nagpur
              coffee specials straight to your inbox.
            </p>
            {subscribed ? (
              <div className="p-3.5 rounded-2xl bg-[#78866B]/20 border border-[#78866B]/40 text-xs text-[#FFF7EB] flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-[#EADCC8] shrink-0" />
                <span>Welcome to the Bliss Club! Check your inbox soon.</span>
              </div>
            ) : (
              <form onSubmit={handleSubscribe} className="flex gap-2">
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="your@email.com"
                  aria-label="Email for Bliss Club updates"
                  className="flex-1 min-w-0 px-4 py-2.5 rounded-full bg-[#FFF7EB]/10 border border-[#FFF7EB]/20 text-xs text-[#FFF7EB] placeholder:text-[#EADCC8]/50 focus:outline-none focus:border-[#B77945]"
                />
                <button
                  type="submit"
                  className="px-4 py-2.5 rounded-full bg-[#B77945] hover:bg-[#9d6435] text-xs font-medium text-white transition-colors cursor-pointer"
                >
                  Join
                </button>
              </form>
            )}
          </div>
        </div>

        {/* Bottom Legal Bar */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#EADCC8]/65">
          <p>
            © {new Date().getFullYear()} CAFE O’BLISS · New Nandanvan, Nagpur. Rated
            4.5 ★ (295 Google Reviews).
          </p>
          <button
            type="button"
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            className="inline-flex items-center gap-1.5 text-[#EADCC8] hover:text-[#B77945] transition-colors cursor-pointer"
          >
            <span>Back to top</span>
            <ArrowUp className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </footer>
  );
};
