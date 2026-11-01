import React, { useState, useEffect } from 'react';
import { Category, ProductSearchParams } from '../../types/product';
import { api } from '../../services/api';
import { Filter, X, RotateCcw, Navigation, Check } from 'lucide-react';

interface FilterSidebarProps {
  filters: ProductSearchParams;
  onFilterChange: (newFilters: Partial<ProductSearchParams>) => void;
  onReset: () => void;
  isMobileDrawer?: boolean;
  onCloseMobile?: () => void;
}

export const FilterSidebar: React.FC<FilterSidebarProps> = ({
  filters,
  onFilterChange,
  onReset,
  isMobileDrawer = false,
  onCloseMobile,
}) => {
  const [categories, setCategories] = useState<Category[]>([]);
  const [minPriceInput, setMinPriceInput] = useState(filters.minPrice?.toString() || '');
  const [maxPriceInput, setMaxPriceInput] = useState(filters.maxPrice?.toString() || '');
  const [locationConsent, setLocationConsent] = useState(!!filters.lat);

  useEffect(() => {
    api.getCategories().then(setCategories).catch(console.error);
  }, []);

  const handlePriceApply = () => {
    onFilterChange({
      minPrice: minPriceInput ? Number(minPriceInput) : undefined,
      maxPrice: maxPriceInput ? Number(maxPriceInput) : undefined,
      page: 0,
    });
  };

  const handleConditionToggle = (cond: string) => {
    const current = filters.condition ? filters.condition.split(',') : [];
    let updated: string[];
    if (current.includes(cond)) {
      updated = current.filter(c => c !== cond);
    } else {
      updated = [...current, cond];
    }
    onFilterChange({ condition: updated.length > 0 ? updated.join(',') : undefined, page: 0 });
  };

  const requestBrowserLocation = () => {
    if (!navigator.geolocation) {
      alert('Geolocation is not supported by your browser');
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        onFilterChange({
          lat: Number(pos.coords.latitude.toFixed(7)),
          lng: Number(pos.coords.longitude.toFixed(7)),
          radiusKm: 15,
          page: 0,
        });
        setLocationConsent(true);
      },
      (err) => {
        console.warn('Geolocation error:', err);
        alert('Could not retrieve current location.');
      }
    );
  };

  const conditions = [
    { id: 'NEW', label: 'Brand New' },
    { id: 'LIKE_NEW', label: 'Like New' },
    { id: 'GOOD', label: 'Good' },
    { id: 'FAIR', label: 'Fair' },
  ];

  return (
    <div className={`space-y-6 ${isMobileDrawer ? 'p-6' : 'p-5 card'}`}>
      
      {/* Header */}
      <div className="flex items-center justify-between pb-3 border-b border-gray-100">
        <h3 className="font-bold text-base text-rentora-midnight flex items-center gap-2">
          <Filter className="w-4 h-4 text-rentora-indigo" />
          Filter Listings
        </h3>
        <div className="flex items-center gap-2">
          <button
            onClick={onReset}
            className="text-xs text-rentora-slate hover:text-rentora-indigo flex items-center gap-1 font-medium transition-colors"
          >
            <RotateCcw className="w-3 h-3" />
            Reset
          </button>
          {isMobileDrawer && onCloseMobile && (
            <button onClick={onCloseMobile} className="p-1 rounded-lg hover:bg-gray-100 text-rentora-slate">
              <X className="w-5 h-5" />
            </button>
          )}
        </div>
      </div>

      {/* Categories Hierarchy */}
      <div className="space-y-2">
        <label className="block text-xs font-bold uppercase tracking-wider text-rentora-midnight">
          Category
        </label>
        <div className="space-y-1 max-h-48 overflow-y-auto pr-1">
          <button
            onClick={() => onFilterChange({ category: undefined, page: 0 })}
            className={`w-full text-left px-2.5 py-1.5 rounded-lg text-xs font-medium transition-colors flex items-center justify-between ${
              !filters.category ? 'bg-rentora-indigo/10 text-rentora-indigo font-bold' : 'text-rentora-slate hover:bg-rentora-cloud'
            }`}
          >
            <span>All Categories</span>
            {!filters.category && <Check className="w-3.5 h-3.5" />}
          </button>
          {categories.map((cat) => (
            <div key={cat.categoryId} className="space-y-0.5">
              <button
                onClick={() => onFilterChange({ category: cat.slug, page: 0 })}
                className={`w-full text-left px-2.5 py-1.5 rounded-lg text-xs font-medium transition-colors flex items-center justify-between ${
                  filters.category === cat.slug ? 'bg-rentora-indigo/10 text-rentora-indigo font-bold' : 'text-rentora-midnight hover:bg-rentora-cloud'
                }`}
              >
                <span>{cat.name}</span>
                {filters.category === cat.slug && <Check className="w-3.5 h-3.5" />}
              </button>
              {cat.children && cat.children.length > 0 && (
                <div className="pl-4 space-y-0.5 border-l border-gray-100 ml-2">
                  {cat.children.map((child) => (
                    <button
                      key={child.categoryId}
                      onClick={() => onFilterChange({ category: child.slug, page: 0 })}
                      className={`w-full text-left px-2 py-1 rounded text-[11px] transition-colors flex items-center justify-between ${
                        filters.category === child.slug ? 'bg-rentora-indigo/10 text-rentora-indigo font-bold' : 'text-rentora-slate hover:text-rentora-midnight'
                      }`}
                    >
                      <span>{child.name}</span>
                      {filters.category === child.slug && <Check className="w-3 h-3" />}
                    </button>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Daily Price Range */}
      <div className="space-y-2 pt-2 border-t border-gray-100">
        <label className="block text-xs font-bold uppercase tracking-wider text-rentora-midnight">
          Daily Price (₹)
        </label>
        <div className="grid grid-cols-2 gap-2">
          <input
            type="number"
            placeholder="Min ₹"
            value={minPriceInput}
            onChange={(e) => setMinPriceInput(e.target.value)}
            onBlur={handlePriceApply}
            className="input-field !text-xs !py-1.5 !px-2.5"
          />
          <input
            type="number"
            placeholder="Max ₹"
            value={maxPriceInput}
            onChange={(e) => setMaxPriceInput(e.target.value)}
            onBlur={handlePriceApply}
            className="input-field !text-xs !py-1.5 !px-2.5"
          />
        </div>
      </div>

      {/* Condition Filter */}
      <div className="space-y-2 pt-2 border-t border-gray-100">
        <label className="block text-xs font-bold uppercase tracking-wider text-rentora-midnight">
          Item Condition
        </label>
        <div className="space-y-1.5">
          {conditions.map((c) => {
            const isChecked = filters.condition?.split(',').includes(c.id) || false;
            return (
              <label key={c.id} className="flex items-center gap-2 text-xs text-rentora-midnight cursor-pointer">
                <input
                  type="checkbox"
                  checked={isChecked}
                  onChange={() => handleConditionToggle(c.id)}
                  className="w-4 h-4 rounded text-rentora-indigo focus:ring-rentora-indigo border-gray-300"
                />
                <span>{c.label}</span>
              </label>
            );
          })}
        </div>
      </div>

      {/* Proximity & Distance Filter */}
      <div className="space-y-2 pt-2 border-t border-gray-100">
        <label className="block text-xs font-bold uppercase tracking-wider text-rentora-midnight">
          Proximity (Nearby)
        </label>
        {locationConsent && filters.lat ? (
          <div className="space-y-1.5">
            <div className="text-[11px] text-rentora-teal font-medium flex items-center gap-1">
              <Check className="w-3.5 h-3.5" />
              Location active ({filters.radiusKm || 15} km radius)
            </div>
            <button
              onClick={() => {
                onFilterChange({ lat: undefined, lng: undefined, radiusKm: undefined });
                setLocationConsent(false);
              }}
              className="text-[11px] text-rentora-coral hover:underline"
            >
              Clear location filter
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={requestBrowserLocation}
            className="w-full btn-secondary text-xs !py-2"
          >
            <Navigation className="w-3.5 h-3.5 text-rentora-indigo" />
            Find Items Near Me
          </button>
        )}
      </div>

      {/* Date Availability Range */}
      <div className="space-y-2 pt-2 border-t border-gray-100">
        <label className="block text-xs font-bold uppercase tracking-wider text-rentora-midnight">
          Rental Dates
        </label>
        <div className="space-y-1.5">
          <div>
            <span className="text-[10px] text-rentora-slate block">Start Date</span>
            <input
              type="date"
              value={filters.startDate || ''}
              min={new Date().toISOString().split('T')[0]}
              onChange={(e) => onFilterChange({ startDate: e.target.value || undefined, page: 0 })}
              className="input-field !text-xs !py-1.5 !px-2.5"
            />
          </div>
          <div>
            <span className="text-[10px] text-rentora-slate block">End Date</span>
            <input
              type="date"
              value={filters.endDate || ''}
              min={filters.startDate || new Date().toISOString().split('T')[0]}
              onChange={(e) => onFilterChange({ endDate: e.target.value || undefined, page: 0 })}
              className="input-field !text-xs !py-1.5 !px-2.5"
            />
          </div>
        </div>
      </div>

    </div>
  );
};
