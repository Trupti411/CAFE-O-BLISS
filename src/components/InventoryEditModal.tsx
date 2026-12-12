import React, { useEffect, useState } from 'react';
import { X, AlertCircle, Save } from 'lucide-react';
import { supabase } from '../lib/supabase';
import {
  AvailabilityStatus,
  FoodType,
  MenuCategoryRecord,
  MenuItem,
  UNIT_TYPE_OPTIONS,
  UnitType,
} from '../types/cafe';

interface InventoryEditModalProps {
  item: MenuItem | null;
  categories: MenuCategoryRecord[];
  onClose: () => void;
  onSaved: (updatedName: string) => Promise<void> | void;
}

const IMAGE_PRESETS = [
  { value: '/images/caramel-hazelnut-latte.jpg', label: 'Caramel Hazelnut Latte' },
  { value: '/images/iced-mocha.jpg', label: 'Iced Caramel Mocha' },
  { value: '/images/coffee-latte.jpg', label: 'Artisanal Cappuccino / Coffee' },
  { value: '/images/oreo-shake.jpg', label: 'Belgian Oreo Shake' },
  { value: '/images/peach-mint-cooler.jpg', label: 'Peach & Mint Cooler' },
  { value: '/images/biscoff-frappe.jpg', label: 'Biscoff Espresso Frappe' },
  { value: '/images/cafe-bites.jpg', label: 'Pesto Panini & Bites' },
  { value: '/images/peri-peri-fries.jpg', label: 'Peri-Peri Herb Fries' },
  { value: '/images/truffle-mushroom-croissant.jpg', label: 'Truffle Mushroom Croissant Melt' },
  { value: '/images/desserts-waffle.jpg', label: 'Berry Bliss Belgian Waffle' },
  { value: '/images/biscoff-brownie.jpg', label: 'Biscoff Walnut Brownie Bowl' },
  { value: '/images/almond-croissant.jpg', label: 'Classic Butter Almond Croissant' },
];

export const InventoryEditModal: React.FC<InventoryEditModalProps> = ({
  item,
  categories,
  onClose,
  onSaved,
}) => {
  const [name, setName] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [price, setPrice] = useState('');
  const [quantity, setQuantity] = useState('');
  const [unitType, setUnitType] = useState<UnitType>('Piece');
  const [lowThreshold, setLowThreshold] = useState('5');
  const [foodType, setFoodType] = useState<FoodType>('Veg');
  const [availability, setAvailability] = useState<AvailabilityStatus>('In Stock');
  const [prepTime, setPrepTime] = useState('10 mins');
  const [imageUrl, setImageUrl] = useState('/images/coffee-latte.jpg');
  const [description, setDescription] = useState('');
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!item) return;
    setName(item.name);
    setCategoryId(item.category_id || categories[0]?.id || '');
    setPrice(String(item.price));
    setQuantity(String(item.stock_quantity));
    setUnitType(item.unit_type ?? 'Piece');
    setLowThreshold(String(item.low_stock_threshold ?? 5));
    setFoodType(item.food_type ?? 'Veg');
    setAvailability(item.availability ?? 'In Stock');
    setPrepTime(item.prepTime || '10 mins');
    setImageUrl(item.image || '/images/coffee-latte.jpg');
    setDescription(item.description || '');
    setErrorMsg(null);
  }, [item, categories]);

  if (!item) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    const trimmedName = name.trim();
    const numericPrice = Number(price);
    const numericQty = Number(quantity);
    const numericThreshold = Number(lowThreshold);

    if (!trimmedName) {
      setErrorMsg('Product name is required.');
      return;
    }
    if (!categoryId) {
      setErrorMsg('Please select a product category.');
      return;
    }
    if (price === '' || Number.isNaN(numericPrice) || numericPrice < 0) {
      setErrorMsg('Please enter a valid price (0 or greater).');
      return;
    }
    if (
      quantity === '' ||
      Number.isNaN(numericQty) ||
      !Number.isInteger(numericQty) ||
      numericQty < 0
    ) {
      setErrorMsg('Available quantity must be a whole number (0 or greater).');
      return;
    }
    if (Number.isNaN(numericThreshold) || numericThreshold < 0) {
      setErrorMsg('Low-stock threshold must be 0 or greater.');
      return;
    }

    setSaving(true);
    try {
      const { error } = await supabase.rpc('update_inventory_product', {
        p_menu_item_id: item.id,
        p_name: trimmedName,
        p_category_id: categoryId,
        p_description: description.trim(),
        p_price: numericPrice,
        p_food_type: foodType,
        p_stock_quantity: numericQty,
        p_unit_type: unitType,
        p_low_stock_threshold: numericThreshold,
        p_availability: availability,
        p_image_url: imageUrl.trim() || item.image,
        p_prep_time: prepTime.trim() || '10 mins',
      });

      if (error) {
        setErrorMsg(error.message);
        return;
      }

      await onSaved(trimmedName);
      onClose();
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-[#302019]/70 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="edit-inventory-modal-title"
        className="bg-[#FFF7EB] border border-[#EADCC8] rounded-[2rem] max-w-2xl w-full p-6 sm:p-8 shadow-2xl my-8"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 pb-4 border-b border-[#EADCC8]">
          <div>
            <span className="font-accent italic text-base text-[#B77945]">
              Update Inventory Record
            </span>
            <h3
              id="edit-inventory-modal-title"
              className="font-display text-2xl font-bold text-[#302019]"
            >
              Edit Product Details
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close edit product modal"
            className="w-9 h-9 rounded-full bg-white border border-[#EADCC8] text-[#302019] flex items-center justify-center hover:bg-[#EADCC8] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {errorMsg && (
          <div className="mt-4 p-3.5 rounded-2xl bg-red-50 border border-red-200 text-red-800 text-xs flex items-start gap-2">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{errorMsg}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-[#5C3A2E] mb-1">
                Product Name <span className="text-red-600">*</span>
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Enter product name"
                className="w-full px-4 py-2.5 rounded-xl bg-white border border-[#EADCC8] text-sm text-[#302019] focus:outline-none focus:border-[#B77945]"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#5C3A2E] mb-1">
                Product Category <span className="text-red-600">*</span>
              </label>
              <select
                required
                value={categoryId}
                onChange={(e) => setCategoryId(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl bg-white border border-[#EADCC8] text-sm text-[#302019] focus:outline-none focus:border-[#B77945]"
              >
                <option value="" disabled>
                  Select product category
                </option>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-medium text-[#5C3A2E] mb-1">
                Price (₹) <span className="text-red-600">*</span>
              </label>
              <input
                type="number"
                required
                min={0}
                step="0.01"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                placeholder="Enter product price (₹)"
                className="w-full px-4 py-2.5 rounded-xl bg-white border border-[#EADCC8] text-sm text-[#302019] focus:outline-none focus:border-[#B77945]"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#5C3A2E] mb-1">
                Available Quantity <span className="text-red-600">*</span>
              </label>
              <input
                type="number"
                required
                min={0}
                step="1"
                value={quantity}
                onChange={(e) => setQuantity(e.target.value)}
                placeholder="Enter available quantity"
                className="w-full px-4 py-2.5 rounded-xl bg-white border border-[#EADCC8] text-sm text-[#302019] focus:outline-none focus:border-[#B77945]"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#5C3A2E] mb-1">
                Unit / Packaging Type <span className="text-red-600">*</span>
              </label>
              <select
                required
                value={unitType}
                onChange={(e) => setUnitType(e.target.value as UnitType)}
                className="w-full px-4 py-2.5 rounded-xl bg-white border border-[#EADCC8] text-sm text-[#302019] focus:outline-none focus:border-[#B77945]"
              >
                {UNIT_TYPE_OPTIONS.map((u) => (
                  <option key={u.value} value={u.value}>
                    {u.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-medium text-[#5C3A2E] mb-1">
                Food Type
              </label>
              <select
                value={foodType}
                onChange={(e) => setFoodType(e.target.value as FoodType)}
                className="w-full px-4 py-2.5 rounded-xl bg-white border border-[#EADCC8] text-sm text-[#302019]"
              >
                <option value="Veg">Veg</option>
                <option value="Eggless">Eggless</option>
                <option value="Non-Veg">Non-Veg</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-[#5C3A2E] mb-1">
                Availability Status
              </label>
              <select
                value={availability}
                onChange={(e) =>
                  setAvailability(e.target.value as AvailabilityStatus)
                }
                className="w-full px-4 py-2.5 rounded-xl bg-white border border-[#EADCC8] text-sm text-[#302019]"
              >
                <option value="In Stock">In Stock</option>
                <option value="Out of Stock">Out of Stock</option>
                <option value="Temporarily Unavailable">
                  Temporarily Unavailable
                </option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-[#5C3A2E] mb-1">
                Low-Stock Alert Threshold
              </label>
              <input
                type="number"
                min={0}
                value={lowThreshold}
                onChange={(e) => setLowThreshold(e.target.value)}
                placeholder="e.g., 5"
                className="w-full px-4 py-2.5 rounded-xl bg-white border border-[#EADCC8] text-sm text-[#302019]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-[#5C3A2E] mb-1">
                Product Photo Preset
              </label>
              <select
                value={
                  IMAGE_PRESETS.some((p) => p.value === imageUrl)
                    ? imageUrl
                    : ''
                }
                onChange={(e) => {
                  if (e.target.value) setImageUrl(e.target.value);
                }}
                className="w-full px-4 py-2.5 rounded-xl bg-white border border-[#EADCC8] text-sm text-[#302019]"
              >
                <option value="">Custom Image URL</option>
                {IMAGE_PRESETS.map((p) => (
                  <option key={p.value} value={p.value}>
                    {p.label}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-[#5C3A2E] mb-1">
                Prep Time
              </label>
              <input
                type="text"
                value={prepTime}
                onChange={(e) => setPrepTime(e.target.value)}
                placeholder="e.g., 10 mins"
                className="w-full px-4 py-2.5 rounded-xl bg-white border border-[#EADCC8] text-sm text-[#302019]"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-[#5C3A2E] mb-1">
              Product Description (optional)
            </label>
            <textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Enter product description (optional)"
              className="w-full px-4 py-2.5 rounded-xl bg-white border border-[#EADCC8] text-sm text-[#302019] focus:outline-none focus:border-[#B77945]"
            />
          </div>

          <div className="pt-3 border-t border-[#EADCC8] flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              disabled={saving}
              className="px-5 py-2.5 rounded-full border border-[#EADCC8] bg-white text-[#5C3A2E] text-xs sm:text-sm font-medium hover:border-[#B77945] cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-[#5C3A2E] hover:bg-[#302019] disabled:opacity-60 text-[#FFF7EB] text-xs sm:text-sm font-medium cursor-pointer"
            >
              <Save className="w-4 h-4" />
              <span>{saving ? 'Saving Changes…' : 'Save Changes'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
