import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Camera, X, ChevronLeft, ChevronRight, Expand } from 'lucide-react';
import { GALLERY_PHOTOS } from '../data/cafeData';
import { GalleryCategory } from '../types/cafe';

const GALLERY_TABS: GalleryCategory[] = [
  'All',
  'Ambience',
  'Brews',
  'Bites & Desserts',
];

export const GallerySection: React.FC = () => {
  const [activeTab, setActiveTab] = useState<GalleryCategory>('All');
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);

  const visiblePhotos =
    activeTab === 'All'
      ? GALLERY_PHOTOS
      : GALLERY_PHOTOS.filter((p) => p.category === activeTab);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (lightboxIdx === null) return;
      if (e.key === 'Escape') setLightboxIdx(null);
      if (e.key === 'ArrowRight') {
        setLightboxIdx((prev) =>
          prev === null ? null : (prev + 1) % visiblePhotos.length
        );
      }
      if (e.key === 'ArrowLeft') {
        setLightboxIdx((prev) =>
          prev === null
            ? null
            : (prev - 1 + visiblePhotos.length) % visiblePhotos.length
        );
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [lightboxIdx, visiblePhotos.length]);

  const currentPhoto =
    lightboxIdx !== null ? visiblePhotos[lightboxIdx] ?? null : null;

  return (
    <section id="gallery" className="py-24 sm:py-32 bg-[#FFF7EB]">
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.65 }}
          className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12"
        >
          <div>
            <span className="inline-flex items-center gap-2 font-accent italic text-xl text-[#B77945] mb-2">
              <Camera className="w-4 h-4" />
              Visual Journal
            </span>
            <h2 className="font-display text-3xl sm:text-5xl font-bold text-[#302019]">
              Aesthetic Corners & Pours
            </h2>
            <p className="mt-3 text-[#5C3A2E] max-w-xl text-sm sm:text-base">
              Warm afternoon sunlight, crema-kissed lattes, and moments worth capturing
              around New Nandanvan.
            </p>
          </div>

          {/* Filter Tabs */}
          <div className="flex flex-wrap gap-2">
            {GALLERY_TABS.map((tab) => {
              const active = activeTab === tab;
              return (
                <button
                  key={tab}
                  type="button"
                  onClick={() => {
                    setActiveTab(tab);
                    setLightboxIdx(null);
                  }}
                  className={`px-4 py-2 rounded-full text-xs sm:text-sm font-medium transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#5C3A2E] text-[#FFF7EB]'
                      : 'bg-white border border-[#EADCC8] text-[#5C3A2E] hover:border-[#B77945]'
                  }`}
                >
                  {tab}
                </button>
              );
            })}
          </div>
        </motion.div>

        {/* Editorial Bento Grid */}
        <motion.div
          layout
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 auto-rows-[240px]"
        >
          <AnimatePresence mode="popLayout">
            {visiblePhotos.map((photo, index) => {
              const spanClasses =
                photo.span === 'wide'
                  ? 'sm:col-span-2'
                  : photo.span === 'tall'
                    ? 'sm:row-span-2'
                    : '';

              return (
                <motion.button
                  key={photo.id}
                  layout
                  type="button"
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  transition={{ duration: 0.35 }}
                  onClick={() => setLightboxIdx(index)}
                  className={`group relative rounded-[1.75rem] overflow-hidden border border-[#EADCC8] bg-[#EADCC8]/30 shadow-[0_12px_30px_rgba(48,32,25,0.06)] text-left cursor-pointer ${spanClasses}`}
                >
                  <img
                    src={photo.image}
                    alt={photo.title}
                    loading="lazy"
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#302019]/85 via-[#302019]/15 to-transparent opacity-80 group-hover:opacity-95 transition-opacity" />

                  <span className="absolute top-4 right-4 w-9 h-9 rounded-full bg-[#FFF7EB]/20 backdrop-blur-md border border-[#FFF7EB]/35 flex items-center justify-center text-[#FFF7EB] opacity-0 group-hover:opacity-100 transition-opacity">
                    <Expand className="w-4 h-4" />
                  </span>

                  <div className="absolute bottom-0 inset-x-0 p-5">
                    <span className="inline-block text-[10px] uppercase tracking-[0.18em] text-[#EADCC8] bg-[#302019]/50 backdrop-blur-sm px-2.5 py-0.5 rounded-full mb-1.5">
                      {photo.category}
                    </span>
                    <h3 className="font-display text-lg font-semibold text-[#FFF7EB] leading-snug">
                      {photo.title}
                    </h3>
                    <p className="text-xs text-[#EADCC8]/90 mt-0.5 line-clamp-1">
                      {photo.subtitle}
                    </p>
                  </div>
                </motion.button>
              );
            })}
          </AnimatePresence>
        </motion.div>
      </div>

      {/* Lightbox Modal */}
      <AnimatePresence>
        {currentPhoto && lightboxIdx !== null && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setLightboxIdx(null)}
            className="fixed inset-0 z-50 bg-[#302019]/90 backdrop-blur-md flex items-center justify-center p-4 sm:p-8"
          >
            <motion.div
              initial={{ scale: 0.94, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.94, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="relative max-w-4xl w-full rounded-[2rem] overflow-hidden bg-[#FFF7EB] border border-[#EADCC8] shadow-2xl"
            >
              <button
                type="button"
                onClick={() => setLightboxIdx(null)}
                aria-label="Close gallery preview"
                className="absolute top-4 right-4 z-10 w-10 h-10 rounded-full bg-[#302019]/80 text-[#FFF7EB] hover:bg-[#302019] flex items-center justify-center cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>

              <div className="relative bg-[#302019] max-h-[68vh] flex items-center justify-center overflow-hidden">
                <img
                  src={currentPhoto.image}
                  alt={currentPhoto.title}
                  className="w-full max-h-[68vh] object-contain"
                />

                {visiblePhotos.length > 1 && (
                  <>
                    <button
                      type="button"
                      onClick={() =>
                        setLightboxIdx(
                          (lightboxIdx - 1 + visiblePhotos.length) %
                            visiblePhotos.length
                        )
                      }
                      aria-label="Previous photo"
                      className="absolute left-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-[#FFF7EB]/85 text-[#302019] hover:bg-white flex items-center justify-center shadow-lg cursor-pointer"
                    >
                      <ChevronLeft className="w-5 h-5" />
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setLightboxIdx((lightboxIdx + 1) % visiblePhotos.length)
                      }
                      aria-label="Next photo"
                      className="absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-[#FFF7EB]/85 text-[#302019] hover:bg-white flex items-center justify-center shadow-lg cursor-pointer"
                    >
                      <ChevronRight className="w-5 h-5" />
                    </button>
                  </>
                )}
              </div>

              <div className="p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <span className="text-xs uppercase tracking-[0.16em] text-[#B77945] font-semibold">
                    {currentPhoto.category}
                  </span>
                  <h3 className="font-display text-2xl font-bold text-[#302019]">
                    {currentPhoto.title}
                  </h3>
                  <p className="text-sm text-[#5C3A2E] mt-1">
                    {currentPhoto.subtitle}
                  </p>
                </div>
                <span className="text-xs text-[#5C3A2E]/70 font-medium shrink-0">
                  {lightboxIdx + 1} / {visiblePhotos.length}
                </span>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
};
