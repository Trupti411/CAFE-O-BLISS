import React from 'react';
import { motion } from 'framer-motion';
import { Coffee, Sparkles, Heart, Leaf, ArrowRight } from 'lucide-react';

const HIGHLIGHTS = [
  {
    icon: Coffee,
    title: 'Single-Estate Brews',
    desc: 'Chikmagalur Arabica beans roasted in small batches for smooth crema and warm caramel notes.',
  },
  {
    icon: Sparkles,
    title: 'Gourmet Café Bites',
    desc: 'Hand-pressed paninis, flaky croissants, and crispy bites prepared fresh to order.',
  },
  {
    icon: Leaf,
    title: 'Cozy Botanical Calm',
    desc: 'Warm cream interiors, sunlit tables, and soothing playlists made for effortless unwinding.',
  },
  {
    icon: Heart,
    title: 'Warm Hospitality',
    desc: 'Every cup and plate is served with genuine warmth at our New Nandanvan neighbourhood home.',
  },
];

export const AboutSection: React.FC = () => {
  return (
    <section
      id="about"
      className="relative py-24 sm:py-32 bg-[#FFF7EB] overflow-hidden"
    >
      {/* Subtle Background Accent */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 -right-24 w-96 h-96 rounded-full bg-[#EADCC8]/55 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-10 -left-24 w-80 h-80 rounded-full bg-[#78866B]/10 blur-3xl"
      />

      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-14 lg:gap-16 items-center">
          {/* Left Editorial Visual Collage */}
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.8, ease: 'easeOut' }}
            className="lg:col-span-6 relative"
          >
            <div className="relative rounded-[2.25rem] overflow-hidden border border-[#EADCC8] shadow-[0_24px_60px_rgba(48,32,25,0.12)] bg-white p-3">
              <div className="rounded-[1.75rem] overflow-hidden aspect-[4/5]">
                <img
                  src="/images/about-interior.jpg"
                  alt="Cozy sunlit corner inside CAFE O’BLISS Nagpur"
                  className="w-full h-full object-cover transition-transform duration-700 hover:scale-105"
                />
              </div>
            </div>

            {/* Overlapping secondary latte card */}
            <motion.div
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ duration: 0.7, delay: 0.2 }}
              className="hidden sm:block absolute -bottom-8 -right-4 md:-right-8 w-56 rounded-3xl bg-white p-2.5 border border-[#EADCC8] shadow-[0_20px_45px_rgba(48,32,25,0.16)]"
            >
              <div className="rounded-2xl overflow-hidden aspect-[4/3]">
                <img
                  src="/images/coffee-latte.jpg"
                  alt="Signature latte art at CAFE O’BLISS"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="px-2 py-2.5 text-center">
                <p className="font-display text-sm font-semibold text-[#302019]">
                  Artisanal Pours
                </p>
                <p className="font-accent italic text-xs text-[#B77945]">
                  Brewed fresh all day
                </p>
              </div>
            </motion.div>

            {/* Floating Sage Green Pill */}
            <div className="absolute top-8 -left-2 sm:-left-6 px-5 py-3 rounded-2xl bg-[#78866B] text-[#FFF7EB] shadow-lg flex items-center gap-2.5">
              <Leaf className="w-4 h-4" />
              <span className="text-xs sm:text-sm font-medium tracking-wide">
                New Nandanvan’s Cozy Spot
              </span>
            </div>
          </motion.div>

          {/* Right Editorial Narrative */}
          <motion.div
            initial={{ opacity: 0, x: 30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.8, ease: 'easeOut' }}
            className="lg:col-span-6"
          >
            <span className="inline-block font-accent italic text-xl text-[#B77945] mb-2">
              Our Story & Philosophy
            </span>

            <h2 className="font-display text-3xl sm:text-5xl font-bold text-[#302019] leading-[1.14]">
              Your Favourite Corner of Happiness.
            </h2>

            <div className="w-20 h-1 bg-[#B77945] rounded-full my-6" />

            <p className="text-[#5C3A2E] text-base sm:text-lg leading-relaxed">
              Welcome to <strong className="font-semibold text-[#302019]">CAFE O’BLISS</strong>, a cozy destination in New Nandanvan, Nagpur. From refreshing beverages and delicious snacks to creamy shakes and irresistible desserts, every visit is an opportunity to enjoy something truly special.
            </p>

            <p className="mt-4 text-[#5C3A2E]/90 text-base leading-relaxed">
              Designed with warm wooden textures, soft natural daylight, and inviting corners, we created a space where mornings begin gently, afternoons spark ideas, and evenings turn into cherished memories with friends and family.
            </p>

            {/* Highlight Pillars Grid */}
            <div className="mt-9 grid grid-cols-1 sm:grid-cols-2 gap-4">
              {HIGHLIGHTS.map((item, idx) => {
                const Icon = item.icon;
                return (
                  <motion.div
                    key={item.title}
                    initial={{ opacity: 0, y: 16 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.2 }}
                    transition={{ duration: 0.5, delay: idx * 0.1 }}
                    className="p-4 rounded-2xl bg-white border border-[#EADCC8] shadow-[0_8px_24px_rgba(48,32,25,0.04)] hover:border-[#B77945]/60 transition-colors"
                  >
                    <div className="w-9 h-9 rounded-xl bg-[#FFF7EB] border border-[#EADCC8] flex items-center justify-center text-[#B77945] mb-3">
                      <Icon className="w-4 h-4" />
                    </div>
                    <h3 className="font-display text-base font-semibold text-[#302019]">
                      {item.title}
                    </h3>
                    <p className="mt-1 text-xs sm:text-sm text-[#5C3A2E]/85 leading-relaxed">
                      {item.desc}
                    </p>
                  </motion.div>
                );
              })}
            </div>

            {/* Stats & CTA */}
            <div className="mt-9 pt-8 border-t border-[#EADCC8] flex flex-wrap items-center justify-between gap-6">
              <div className="flex items-center gap-7">
                <div>
                  <p className="font-display text-2xl sm:text-3xl font-bold text-[#302019]">
                    4.5★
                  </p>
                  <p className="text-xs text-[#5C3A2E]/80 uppercase tracking-wider">
                    Google Rated
                  </p>
                </div>
                <div className="w-px h-10 bg-[#EADCC8]" />
                <div>
                  <p className="font-display text-2xl sm:text-3xl font-bold text-[#302019]">
                    295+
                  </p>
                  <p className="text-xs text-[#5C3A2E]/80 uppercase tracking-wider">
                    Happy Reviews
                  </p>
                </div>
                <div className="w-px h-10 bg-[#EADCC8]" />
                <div>
                  <p className="font-display text-2xl sm:text-3xl font-bold text-[#302019]">
                    100%
                  </p>
                  <p className="text-xs text-[#5C3A2E]/80 uppercase tracking-wider">
                    Freshly Crafted
                  </p>
                </div>
              </div>

              <a
                href="#menu"
                onClick={(e) => {
                  e.preventDefault();
                  document.getElementById('menu')?.scrollIntoView({ behavior: 'smooth' });
                }}
                className="inline-flex items-center gap-2 text-sm font-semibold text-[#5C3A2E] hover:text-[#B77945] transition-colors group"
              >
                <span>Discover Our Menu</span>
                <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
              </a>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
};
