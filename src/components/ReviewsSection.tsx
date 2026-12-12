import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Star, Quote, MessageSquarePlus, CheckCircle2, X } from 'lucide-react';
import { BRAND_INFO, INITIAL_REVIEWS } from '../data/cafeData';
import { ReviewItem } from '../types/cafe';

const RATING_BREAKDOWN = [
  { stars: 5, percent: 76 },
  { stars: 4, percent: 17 },
  { stars: 3, percent: 5 },
  { stars: 2, percent: 1 },
  { stars: 1, percent: 1 },
];

export const ReviewsSection: React.FC = () => {
  const [reviews, setReviews] = useState<ReviewItem[]>(INITIAL_REVIEWS);
  const [modalOpen, setModalOpen] = useState(false);
  const [author, setAuthor] = useState('');
  const [favoriteOrder, setFavoriteOrder] = useState('');
  const [comment, setComment] = useState('');
  const [rating, setRating] = useState(5);
  const [submittedNotice, setSubmittedNotice] = useState(false);

  const totalCount = BRAND_INFO.reviewCount + (reviews.length - INITIAL_REVIEWS.length);

  const handleSubmitReview = (e: React.FormEvent) => {
    e.preventDefault();
    if (!author.trim() || !comment.trim()) return;

    const initials = author
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((s) => s[0]?.toUpperCase() ?? '')
      .join('');

    const newReview: ReviewItem = {
      id: `rev-${Date.now()}`,
      author: author.trim(),
      role: 'Guest Reviewer · Nagpur',
      rating,
      date: 'Just now',
      comment: comment.trim(),
      favoriteOrder: favoriteOrder.trim() || 'Signature Coffee & Desserts',
      avatarInitials: initials || 'OB',
    };

    setReviews((prev) => [newReview, ...prev]);
    setAuthor('');
    setFavoriteOrder('');
    setComment('');
    setRating(5);
    setModalOpen(false);
    setSubmittedNotice(true);
    setTimeout(() => setSubmittedNotice(false), 4500);
  };

  return (
    <section
      id="reviews"
      className="py-24 sm:py-32 bg-[#EADCC8]/45 border-y border-[#EADCC8]"
    >
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        {/* Top Rating Summary Card + Editorial Intro */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center mb-14">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.6 }}
            className="lg:col-span-7"
          >
            <span className="font-accent italic text-xl text-[#B77945] block mb-2">
              Loved by Nagpur
            </span>
            <h2 className="font-display text-3xl sm:text-5xl font-bold text-[#302019]">
              Stories Shared Over Coffee
            </h2>
            <p className="mt-3 text-[#5C3A2E] max-w-xl text-sm sm:text-base leading-relaxed">
              Rated <strong className="text-[#302019]">4.5 out of 5 stars</strong> across{' '}
              <strong className="text-[#302019]">{totalCount} Google reviews</strong>. Here’s
              what our regulars and first-time guests love most about CAFE O’BLISS.
            </p>

            <div className="mt-6 flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={() => setModalOpen(true)}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#5C3A2E] hover:bg-[#302019] text-[#FFF7EB] text-sm font-medium transition-colors shadow-sm cursor-pointer"
              >
                <MessageSquarePlus className="w-4 h-4" />
                <span>Share Your Experience</span>
              </button>

              {submittedNotice && (
                <span className="inline-flex items-center gap-1.5 text-sm font-medium text-[#78866B]">
                  <CheckCircle2 className="w-4 h-4" />
                  Thank you! Your review is now featured below.
                </span>
              )}
            </div>
          </motion.div>

          {/* Google Rating Breakdown Widget */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.6, delay: 0.15 }}
            className="lg:col-span-5 bg-white rounded-[2rem] border border-[#EADCC8] p-6 sm:p-7 shadow-[0_14px_40px_rgba(48,32,25,0.06)]"
          >
            <div className="flex items-center justify-between gap-4 pb-5 border-b border-[#EADCC8]">
              <div>
                <div className="flex items-baseline gap-2">
                  <span className="font-display text-5xl font-bold text-[#302019]">
                    4.5
                  </span>
                  <span className="text-sm text-[#5C3A2E]/75 font-medium">/ 5.0</span>
                </div>
                <div className="flex items-center gap-1 mt-1.5">
                  {[1, 2, 3, 4].map((n) => (
                    <Star
                      key={n}
                      className="w-4 h-4 fill-[#B77945] text-[#B77945]"
                    />
                  ))}
                  <Star className="w-4 h-4 fill-[#B77945]/50 text-[#B77945]" />
                </div>
              </div>
              <div className="text-right">
                <span className="inline-block px-3 py-1 rounded-full bg-[#FFF7EB] border border-[#EADCC8] text-xs font-semibold text-[#5C3A2E]">
                  Google Verified
                </span>
                <p className="mt-1.5 text-sm font-semibold text-[#302019]">
                  {totalCount} Reviews
                </p>
                <p className="text-xs text-[#78866B]">New Nandanvan, Nagpur</p>
              </div>
            </div>

            <div className="mt-4 space-y-2">
              {RATING_BREAKDOWN.map((row) => (
                <div key={row.stars} className="flex items-center gap-3 text-xs">
                  <span className="w-7 font-medium text-[#5C3A2E]">
                    {row.stars} ★
                  </span>
                  <div className="flex-1 h-2 rounded-full bg-[#FFF7EB] overflow-hidden">
                    <div
                      className="h-full rounded-full bg-[#B77945]"
                      style={{ width: `${row.percent}%` }}
                    />
                  </div>
                  <span className="w-9 text-right text-[#5C3A2E]/75">
                    {row.percent}%
                  </span>
                </div>
              ))}
            </div>
          </motion.div>
        </div>

        {/* Reviews Masonry / Responsive Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {reviews.map((rev, idx) => (
            <motion.article
              key={rev.id}
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.45, delay: Math.min(idx * 0.08, 0.3) }}
              className="bg-white rounded-[1.75rem] border border-[#EADCC8] p-6 sm:p-7 shadow-[0_10px_30px_rgba(48,32,25,0.04)] flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between gap-3 mb-4">
                  <div className="flex items-center gap-1">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star
                        key={i}
                        className={`w-4 h-4 ${
                          i < rev.rating
                            ? 'fill-[#B77945] text-[#B77945]'
                            : 'text-[#EADCC8]'
                        }`}
                      />
                    ))}
                  </div>
                  <Quote className="w-5 h-5 text-[#EADCC8]" />
                </div>

                <p className="text-sm sm:text-[15px] text-[#5C3A2E] leading-relaxed">
                  “{rev.comment}”
                </p>
              </div>

              <div className="mt-6 pt-4 border-t border-[#EADCC8]/70">
                <p className="text-[11px] uppercase tracking-[0.14em] text-[#78866B] font-medium mb-3">
                  Loved: {rev.favoriteOrder}
                </p>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-[#302019] text-[#FFF7EB] font-display font-semibold text-sm flex items-center justify-center">
                      {rev.avatarInitials}
                    </div>
                    <div>
                      <p className="font-display font-semibold text-sm text-[#302019]">
                        {rev.author}
                      </p>
                      <p className="text-xs text-[#5C3A2E]/70">{rev.role}</p>
                    </div>
                  </div>
                  <span className="text-[11px] text-[#5C3A2E]/60">{rev.date}</span>
                </div>
              </div>
            </motion.article>
          ))}
        </div>
      </div>

      {/* Add Review Modal */}
      <AnimatePresence>
        {modalOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setModalOpen(false)}
            className="fixed inset-0 z-50 bg-[#302019]/75 backdrop-blur-sm flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 12 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-[#FFF7EB] border border-[#EADCC8] rounded-[2rem] max-w-lg w-full p-6 sm:p-8 shadow-2xl relative"
            >
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                aria-label="Close review modal"
                className="absolute top-5 right-5 w-9 h-9 rounded-full bg-white border border-[#EADCC8] text-[#302019] flex items-center justify-center hover:bg-[#EADCC8] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>

              <span className="font-accent italic text-lg text-[#B77945]">
                Guestbook
              </span>
              <h3 className="font-display text-2xl font-bold text-[#302019]">
                Share Your Café O’Bliss Moment
              </h3>

              <form onSubmit={handleSubmitReview} className="mt-5 space-y-4">
                <div>
                  <label className="block text-xs font-medium text-[#5C3A2E] mb-1.5">
                    Your Rating
                  </label>
                  <div className="flex items-center gap-2">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        type="button"
                        onClick={() => setRating(star)}
                        aria-label={`Rate ${star} stars`}
                        className="p-1 cursor-pointer transition-transform hover:scale-110"
                      >
                        <Star
                          className={`w-6 h-6 ${
                            star <= rating
                              ? 'fill-[#B77945] text-[#B77945]'
                              : 'text-[#EADCC8]'
                          }`}
                        />
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#5C3A2E] mb-1.5">
                    Your Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={author}
                    onChange={(e) => setAuthor(e.target.value)}
                    placeholder="e.g., Ananya Sharma"
                    className="w-full px-4 py-2.5 rounded-xl bg-white border border-[#EADCC8] text-sm text-[#302019] focus:outline-none focus:border-[#B77945]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#5C3A2E] mb-1.5">
                    Favourite Order
                  </label>
                  <input
                    type="text"
                    value={favoriteOrder}
                    onChange={(e) => setFavoriteOrder(e.target.value)}
                    placeholder="e.g., Caramel Hazelnut Latte & Belgian Waffle"
                    className="w-full px-4 py-2.5 rounded-xl bg-white border border-[#EADCC8] text-sm text-[#302019] focus:outline-none focus:border-[#B77945]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#5C3A2E] mb-1.5">
                    Your Review *
                  </label>
                  <textarea
                    required
                    rows={3}
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                    placeholder="Tell us about the coffee, food, and vibe..."
                    className="w-full px-4 py-2.5 rounded-xl bg-white border border-[#EADCC8] text-sm text-[#302019] focus:outline-none focus:border-[#B77945]"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full py-3 rounded-full bg-[#5C3A2E] hover:bg-[#302019] text-[#FFF7EB] font-medium text-sm transition-colors cursor-pointer"
                >
                  Publish Review
                </button>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
};
