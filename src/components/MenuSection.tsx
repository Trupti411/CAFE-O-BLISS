import React, { useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, Clock, Plus, Minus, Sparkles, ShoppingBag, Ban } from 'lucide-react';
import { useCafeData } from '../context/CafeDataContext';
import { CartItem, MenuCategory, MenuItem } from '../types/cafe';

interface MenuSectionProps {
  cart: CartItem[];
  onAddToCart: (item: MenuItem) => void;
  onUpdateQuantity: (id: string, delta: number) => void;
  onOpenCart: () => void;
}

export const MenuSection: React.FC<MenuSectionProps> = ({
  cart,
  onAddToCart,
  onUpdateQuantity,
  onOpenCart,
}) => {
  const { menuItems, categories } = useCafeData();
  const [selectedCategory, setSelectedCategory] = useState<MenuCategory>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [onlyBestsellers, setOnlyBestsellers] = useState(false);

  const categoryTabs: MenuCategory[] = useMemo(() => {
    if (categories.length > 0) {
      return ['All', ...categories.map((c) => c.name)];
    }
    const unique = Array.from(new Set(menuItems.map((m) => m.category)));
    return ['All', ...unique];
  }, [categories, menuItems]);

  const filteredItems = useMemo(() => {
    return menuItems.filter((item) => {
      const matchesCat =
        selectedCategory === 'All' || item.category === selectedCategory;
      const matchesBest =
        !onlyBestsellers ||
        item.badge === 'Bestseller' ||
        item.badge === 'Signature';
      const q = searchQuery.trim().toLowerCase();
      const matchesQuery =
        !q ||
        item.name.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q) ||
        item.tags.some((t) => t.toLowerCase().includes(q));
      return matchesCat && matchesBest && matchesQuery;
    });
  }, [menuItems, selectedCategory, searchQuery, onlyBestsellers]);

  const getItemQty = (id: string) => {
    const found = cart.find((c) => c.item.id === id);
    return found ? found.quantity : 0;
  };

  const totalTrayItems = cart.reduce((acc, c) => acc + c.quantity, 0);

  return (
    <section
      id="menu"
      className="relative py-24 sm:py-32 bg-[#EADCC8]/45 border-y border-[#EADCC8]"
    >
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        {/* Section Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.65 }}
          className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12"
        >
          <div>
            <span className="font-accent italic text-xl text-[#B77945] block mb-2">
              Curated Delights
            </span>
            <h2 className="font-display text-3xl sm:text-5xl font-bold text-[#302019]">
              Handcrafted Menu
            </h2>
            <p className="mt-3 text-[#5C3A2E] max-w-xl text-sm sm:text-base leading-relaxed">
              From velvety Chikmagalur espressos and creamy Belgian shakes to warm
              paninis and molten desserts — tap any delight to add it to your Bliss Tray.
            </p>
          </div>

          {totalTrayItems > 0 && (
            <button
              type="button"
              onClick={onOpenCart}
              className="self-start md:self-auto inline-flex items-center gap-2.5 px-5 py-3 rounded-full bg-[#302019] text-[#FFF7EB] text-sm font-medium shadow-md hover:bg-[#5C3A2E] transition-colors cursor-pointer"
            >
              <ShoppingBag className="w-4 h-4 text-[#B77945]" />
              <span>View Bliss Tray ({totalTrayItems})</span>
            </button>
          )}
        </motion.div>

        {/* Controls Bar: Category Pills + Search + Bestseller Filter */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-10">
          <div className="flex flex-wrap items-center gap-2">
            {categoryTabs.map((category) => {
              const active = selectedCategory === category;
              return (
                <button
                  key={category}
                  type="button"
                  onClick={() => setSelectedCategory(category)}
                  className={`relative px-4 py-2.5 rounded-full text-xs sm:text-sm font-medium transition-all duration-300 cursor-pointer ${
                    active
                      ? 'bg-[#302019] text-[#FFF7EB] shadow-sm'
                      : 'bg-white/80 text-[#5C3A2E] border border-[#EADCC8] hover:border-[#B77945] hover:bg-white'
                  }`}
                >
                  {category}
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="relative flex-1 sm:flex-initial">
              <Search className="w-4 h-4 text-[#5C3A2E]/60 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search latte, waffle, panini..."
                aria-label="Search menu items"
                className="w-full sm:w-60 pl-10 pr-4 py-2.5 rounded-full bg-white border border-[#EADCC8] text-sm text-[#302019] placeholder:text-[#5C3A2E]/50 focus:outline-none focus:border-[#B77945]"
              />
            </div>

            <button
              type="button"
              onClick={() => setOnlyBestsellers((v) => !v)}
              className={`inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full text-xs sm:text-sm font-medium border transition-colors cursor-pointer ${
                onlyBestsellers
                  ? 'bg-[#B77945] text-white border-[#B77945]'
                  : 'bg-white text-[#5C3A2E] border-[#EADCC8] hover:border-[#B77945]'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Bestsellers</span>
            </button>
          </div>
        </div>

        {/* Menu Grid */}
        {filteredItems.length === 0 ? (
          <div className="text-center py-16 px-6 rounded-3xl bg-white/80 border border-[#EADCC8]">
            <p className="font-display text-2xl text-[#302019]">
              No menu items match “{searchQuery}”
            </p>
            <p className="mt-2 text-sm text-[#5C3A2E]/80">
              Try clearing your search or switching to All categories.
            </p>
            <button
              type="button"
              onClick={() => {
                setSelectedCategory('All');
                setSearchQuery('');
                setOnlyBestsellers(false);
              }}
              className="mt-5 px-6 py-2.5 rounded-full bg-[#5C3A2E] text-white text-sm font-medium hover:bg-[#302019] transition-colors cursor-pointer"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <motion.div
            layout
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-7"
          >
            <AnimatePresence mode="popLayout">
              {filteredItems.map((item) => {
                const qty = getItemQty(item.id);
                const isAvailable =
                  item.availability === 'In Stock' && item.stock_quantity > 0;
                const isLowStock =
                  isAvailable && item.stock_quantity <= item.low_stock_threshold;
                const maxReached = qty >= item.stock_quantity;

                return (
                  <motion.article
                    key={item.id}
                    layout
                    initial={{ opacity: 0, scale: 0.96 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    transition={{ duration: 0.3 }}
                    className={`group bg-white rounded-[1.75rem] border border-[#EADCC8] shadow-[0_12px_35px_rgba(48,32,25,0.05)] hover:shadow-[0_20px_45px_rgba(48,32,25,0.1)] overflow-hidden flex flex-col transition-shadow duration-300 ${
                      !isAvailable ? 'opacity-85' : ''
                    }`}
                  >
                    {/* Card Image */}
                    <div className="relative aspect-[4/3] overflow-hidden bg-[#EADCC8]/40">
                      <img
                        src={item.image}
                        alt={item.name}
                        loading="lazy"
                        className={`w-full h-full object-cover transition-transform duration-700 ${
                          isAvailable ? 'group-hover:scale-105' : 'grayscale-[45%]'
                        }`}
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#302019]/40 via-transparent to-transparent" />

                      {item.badge && (
                        <span
                          className={`absolute top-4 left-4 px-3 py-1 rounded-full text-[11px] font-semibold tracking-wide shadow-sm ${
                            item.badge === 'Bestseller'
                              ? 'bg-[#B77945] text-white'
                              : item.badge === 'New'
                                ? 'bg-[#78866B] text-white'
                                : 'bg-[#302019] text-[#FFF7EB]'
                          }`}
                        >
                          {item.badge}
                        </span>
                      )}

                      {!isAvailable ? (
                        <span className="absolute top-4 right-4 px-3 py-1 rounded-full bg-red-700 text-white text-[11px] font-semibold shadow-sm">
                          {item.availability === 'Temporarily Unavailable'
                            ? 'Temporarily Unavailable'
                            : 'Out of Stock'}
                        </span>
                      ) : isLowStock ? (
                        <span className="absolute top-4 right-4 px-3 py-1 rounded-full bg-amber-600 text-white text-[11px] font-semibold shadow-sm">
                          Only {item.stock_quantity} left
                        </span>
                      ) : null}

                      <span className="absolute bottom-3 right-3 inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#FFF7EB]/92 backdrop-blur-sm text-[11px] font-medium text-[#302019]">
                        <Clock className="w-3 h-3 text-[#B77945]" />
                        {item.prepTime}
                      </span>

                      {/* Veg / Non-Veg / Eggless dot */}
                      <span
                        title={item.food_type}
                        className="absolute bottom-3 left-3 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#FFF7EB]/92 backdrop-blur-sm text-[11px] font-medium text-[#302019]"
                      >
                        <span
                          className={`w-2.5 h-2.5 rounded-xs border flex items-center justify-center ${
                            item.food_type === 'Non-Veg'
                              ? 'border-red-700'
                              : 'border-emerald-700'
                          }`}
                        >
                          <span
                            className={`w-1.5 h-1.5 rounded-full ${
                              item.food_type === 'Non-Veg'
                                ? 'bg-red-700'
                                : 'bg-emerald-700'
                            }`}
                          />
                        </span>
                        {item.food_type}
                      </span>
                    </div>

                    {/* Card Body */}
                    <div className="p-6 flex-1 flex flex-col">
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <span className="text-[11px] uppercase tracking-[0.14em] font-medium text-[#78866B]">
                            {item.category}
                          </span>
                          <h3 className="font-display text-xl font-bold text-[#302019] mt-0.5 leading-snug">
                            {item.name}
                          </h3>
                        </div>
                        <span className="shrink-0 font-display text-xl font-bold text-[#5C3A2E]">
                          ₹{item.price}
                        </span>
                      </div>

                      <p className="mt-3 text-sm text-[#5C3A2E]/85 leading-relaxed flex-1">
                        {item.description}
                      </p>

                      {/* Tags */}
                      <div className="mt-4 flex flex-wrap gap-1.5">
                        {item.tags.map((tag) => (
                          <span
                            key={tag}
                            className="px-2.5 py-1 rounded-full bg-[#FFF7EB] border border-[#EADCC8] text-[11px] font-medium text-[#5C3A2E]"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>

                      {/* Add / Stepper / Unavailable Action */}
                      <div className="mt-5 pt-4 border-t border-[#EADCC8]/70 flex items-center justify-between">
                        {!isAvailable ? (
                          <button
                            type="button"
                            disabled
                            className="w-full py-2.5 px-4 rounded-full bg-[#EADCC8]/70 text-[#5C3A2E]/70 text-sm font-medium inline-flex items-center justify-center gap-2 cursor-not-allowed"
                          >
                            <Ban className="w-4 h-4" />
                            <span>
                              {item.availability === 'Temporarily Unavailable'
                                ? 'Temporarily Unavailable'
                                : 'Out of Stock'}
                            </span>
                          </button>
                        ) : qty === 0 ? (
                          <button
                            type="button"
                            onClick={() => onAddToCart(item)}
                            className="w-full py-2.5 px-4 rounded-full bg-[#5C3A2E] hover:bg-[#302019] text-[#FFF7EB] text-sm font-medium inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
                          >
                            <Plus className="w-4 h-4" />
                            <span>Add to Bliss Tray</span>
                          </button>
                        ) : (
                          <div className="w-full flex items-center justify-between bg-[#FFF7EB] border border-[#B77945]/40 rounded-full p-1">
                            <button
                              type="button"
                              onClick={() => onUpdateQuantity(item.id, -1)}
                              aria-label={`Decrease quantity of ${item.name}`}
                              className="w-8 h-8 rounded-full bg-white text-[#302019] hover:bg-[#EADCC8] flex items-center justify-center transition-colors cursor-pointer"
                            >
                              <Minus className="w-3.5 h-3.5" />
                            </button>
                            <span className="text-sm font-semibold text-[#302019]">
                              {qty} in Tray
                            </span>
                            <button
                              type="button"
                              disabled={maxReached}
                              onClick={() => onUpdateQuantity(item.id, 1)}
                              aria-label={`Increase quantity of ${item.name}`}
                              className="w-8 h-8 rounded-full bg-[#5C3A2E] text-white hover:bg-[#302019] disabled:opacity-45 disabled:cursor-not-allowed flex items-center justify-center transition-colors cursor-pointer"
                            >
                              <Plus className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  </motion.article>
                );
              })}
            </AnimatePresence>
          </motion.div>
        )}
      </div>
    </section>
  );
};
