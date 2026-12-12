import React from 'react';
import { motion } from 'framer-motion';
import { Star, MapPin, MessageSquareHeart, ArrowDown, Sparkles } from 'lucide-react';
import { CoffeeIllustration } from './CoffeeIllustration';

export const HeroSection: React.FC = () => {
  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <section
      id="home"
      className="relative min-h-screen flex items-center justify-center overflow-hidden bg-[#302019] pt-24 pb-20"
    >
      {/* Background Hero Photography */}
      <div className="absolute inset-0">
        <motion.img
          initial={{ scale: 1.08, opacity: 0.6 }}
          animate={{ scale: 1.02, opacity: 1 }}
          transition={{ duration: 1.6, ease: 'easeOut' }}
          src="/images/hero-cafe.jpg"
          alt="Warm boutique interior of CAFE O’BLISS in New Nandanvan, Nagpur"
          className="w-full h-full object-cover object-center"
        />
        {/* Rich editorial gradient overlay */}
        <div className="absolute inset-0 bg-gradient-to-r from-[#302019]/92 via-[#302019]/72 to-[#302019]/55" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#302019] via-transparent to-[#302019]/45" />
      </div>

      {/* Subtle Decorative Editorial Elements */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-24 left-8 w-36 h-36 rounded-full border border-[#B77945]/25 hidden xl:block"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-20 right-12 w-56 h-56 rounded-full bg-[#78866B]/15 blur-3xl"
      />

      {/* Main Content Grid */}
      <div className="relative z-10 max-w-7xl mx-auto px-5 sm:px-8 w-full grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-8 items-center">
        {/* Left Editorial Typography Column */}
        <div className="lg:col-span-7 text-left">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, delay: 0.1 }}
            className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#FFF7EB]/12 border border-[#EADCC8]/30 backdrop-blur-md text-[#EADCC8] text-xs sm:text-sm tracking-[0.16em] uppercase mb-6"
          >
            <Sparkles className="w-3.5 h-3.5 text-[#B77945]" />
            <span>Boutique Café & Patisserie · Nagpur</span>
          </motion.div>

          <div className="overflow-hidden">
            <motion.h1
              initial={{ opacity: 0, y: 40 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.85, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
              className="font-display text-4xl sm:text-6xl lg:text-7xl font-bold text-[#FFF7EB] leading-[1.06] tracking-tight"
            >
              A Little Bliss
              <span className="block font-accent italic font-semibold text-[#EADCC8] mt-1">
                in Every Bite.
              </span>
            </motion.h1>
          </div>

          <motion.p
            initial={{ opacity: 0, y: 22 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.75, delay: 0.4 }}
            className="mt-6 max-w-xl text-base sm:text-lg text-[#EADCC8]/95 leading-relaxed font-light"
          >
            Good coffee, delicious food, cozy vibes, and moments worth remembering.
            Welcome to your happy place.
          </motion.p>

          {/* Trust & Location Badges */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.55 }}
            className="mt-8 flex flex-wrap items-center gap-3 sm:gap-4"
          >
            <div className="inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-[#FFF7EB]/10 border border-[#FFF7EB]/20 backdrop-blur-md text-[#FFF7EB]">
              <Star className="w-4 h-4 fill-[#B77945] text-[#B77945]" />
              <span className="text-sm font-semibold">4.5 ★</span>
              <span className="text-xs text-[#EADCC8]">Google Rating</span>
            </div>

            <div className="inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-[#FFF7EB]/10 border border-[#FFF7EB]/20 backdrop-blur-md text-[#FFF7EB]">
              <MessageSquareHeart className="w-4 h-4 text-[#B77945]" />
              <span className="text-sm font-semibold">295</span>
              <span className="text-xs text-[#EADCC8]">Customer Reviews</span>
            </div>

            <div className="inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-[#78866B]/25 border border-[#78866B]/45 backdrop-blur-md text-[#FFF7EB]">
              <MapPin className="w-4 h-4 text-[#EADCC8]" />
              <span className="text-xs sm:text-sm font-medium">Nagpur, Maharashtra</span>
            </div>
          </motion.div>

          {/* Action Buttons */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.7 }}
            className="mt-9 flex flex-wrap items-center gap-4"
          >
            <button
              type="button"
              onClick={() => scrollToSection('menu')}
              className="px-7 py-4 rounded-full bg-[#B77945] hover:bg-[#9d6435] text-[#FFF7EB] font-medium text-sm sm:text-base tracking-wide shadow-[0_14px_30px_rgba(183,121,69,0.35)] transition-all duration-300 hover:-translate-y-0.5 cursor-pointer"
            >
              Explore Our Menu
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('contact')}
              className="px-7 py-4 rounded-full bg-[#FFF7EB]/12 hover:bg-[#FFF7EB] text-[#FFF7EB] hover:text-[#302019] border border-[#FFF7EB]/40 font-medium text-sm sm:text-base tracking-wide backdrop-blur-md transition-all duration-300 hover:-translate-y-0.5 cursor-pointer"
            >
              Visit Us
            </button>
          </motion.div>
        </div>

        {/* Right Floating Illustration & Editorial Accent Card */}
        <motion.div
          initial={{ opacity: 0, scale: 0.92 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.9, delay: 0.45 }}
          className="lg:col-span-5 flex flex-col items-center lg:items-end justify-center relative"
        >
          <div className="relative p-6 sm:p-8 rounded-[2.5rem] bg-[#FFF7EB]/10 border border-[#FFF7EB]/20 backdrop-blur-md shadow-2xl max-w-sm w-full flex flex-col items-center text-center">
            {/* Subtle corner badge */}
            <span className="px-3.5 py-1 rounded-full bg-[#78866B] text-[#FFF7EB] text-[11px] uppercase tracking-[0.18em] font-medium mb-2">
              Freshly Poured
            </span>

            <CoffeeIllustration className="w-44 h-44 sm:w-52 sm:h-52 my-1" />

            <p className="font-accent italic text-xl text-[#FFF7EB] leading-snug">
              “Crafted slowly for unhurried conversations.”
            </p>
            <div className="mt-4 pt-4 border-t border-[#FFF7EB]/15 w-full flex items-center justify-between text-xs text-[#EADCC8]">
              <span>New Nandanvan</span>
              <span className="w-1.5 h-1.5 rounded-full bg-[#B77945]" />
              <span>Open Daily 10:30 AM</span>
            </div>
          </div>
        </motion.div>
      </div>

      {/* Animated Scroll-Down Indicator */}
      <motion.button
        type="button"
        onClick={() => scrollToSection('about')}
        aria-label="Scroll to About section"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.1, duration: 0.8 }}
        className="absolute bottom-7 left-1/2 -translate-x-1/2 z-10 flex flex-col items-center gap-2 text-[#EADCC8]/85 hover:text-[#FFF7EB] transition-colors cursor-pointer group"
      >
        <span className="text-[11px] uppercase tracking-[0.25em] font-medium">
          Scroll
        </span>
        <motion.span
          animate={{ y: [0, 7, 0] }}
          transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
          className="w-9 h-9 rounded-full border border-[#EADCC8]/40 flex items-center justify-center group-hover:border-[#B77945] transition-colors"
        >
          <ArrowDown className="w-4 h-4" />
        </motion.span>
      </motion.button>
    </section>
  );
};
