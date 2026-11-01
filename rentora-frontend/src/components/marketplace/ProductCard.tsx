import React from 'react';
import { Link } from 'react-router-dom';
import { ProductSummary } from '../../types/product';
import { MapPin, ShieldCheck, Sparkles } from 'lucide-react';

interface ProductCardProps {
  product: ProductSummary;
}

export const ProductCard: React.FC<ProductCardProps> = ({ product }) => {
  const conditionColors: Record<string, string> = {
    NEW: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    LIKE_NEW: 'bg-rentora-teal/15 text-teal-800 border-rentora-teal/30',
    GOOD: 'bg-blue-50 text-blue-700 border-blue-200',
    FAIR: 'bg-amber-50 text-amber-700 border-amber-200',
  };

  return (
    <Link
      to={`/products/${product.productId}`}
      className="card group hover:shadow-elevated transition-all flex flex-col justify-between overflow-hidden p-0 border border-gray-100 bg-white"
    >
      {/* Thumbnail Container */}
      <div className="relative aspect-[4/3] w-full bg-rentora-midnight overflow-hidden">
        {product.primaryImageUrl ? (
          <img
            src={product.primaryImageUrl}
            alt={product.title}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
            loading="lazy"
          />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center text-rentora-slate bg-rentora-midnight/90 p-4 text-center">
            <Sparkles className="w-8 h-8 text-rentora-teal mb-2" />
            <span className="text-xs text-rentora-lavender font-medium">Rentora Verified Item</span>
          </div>
        )}

        {/* Condition Badge */}
        <div className="absolute top-3 left-3">
          <span className={`px-2.5 py-1 rounded-full text-[11px] font-bold border backdrop-blur-md shadow-sm ${conditionColors[product.condition] || 'bg-white text-gray-700'}`}>
            {product.condition.replace('_', ' ')}
          </span>
        </div>

        {/* Verified Badge */}
        <div className="absolute top-3 right-3">
          <span className="w-7 h-7 rounded-full bg-white/90 backdrop-blur-md flex items-center justify-center text-rentora-teal shadow-sm" title="Verified Owner Listing">
            <ShieldCheck className="w-4 h-4" />
          </span>
        </div>
      </div>

      {/* Card Content */}
      <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
        <div>
          <div className="text-[11px] uppercase tracking-wider font-bold text-rentora-indigo">
            {product.categoryName}
          </div>
          <h3 className="font-semibold text-rentora-midnight text-base leading-snug line-clamp-2 mt-0.5 group-hover:text-rentora-indigo transition-colors">
            {product.title}
          </h3>
        </div>

        {/* Location & Proximity */}
        <div className="flex items-center justify-between text-xs text-rentora-slate pt-1 border-t border-gray-50">
          <div className="flex items-center gap-1 truncate">
            <MapPin className="w-3.5 h-3.5 text-rentora-slate shrink-0" />
            <span className="truncate">{product.area ? `${product.area}, ${product.city}` : product.city}</span>
          </div>
          {product.distanceKm !== undefined && (
            <span className="text-[11px] font-medium text-rentora-indigo shrink-0">
              ~{product.distanceKm} km away
            </span>
          )}
        </div>

        {/* Pricing */}
        <div className="flex items-baseline justify-between pt-2 border-t border-gray-100">
          <div>
            <span className="text-xs text-rentora-slate">Rent for</span>
            <div className="text-lg font-bold text-rentora-midnight tracking-tight">
              ₹{Number(product.dailyPrice).toLocaleString('en-IN')}{' '}
              <span className="text-xs font-normal text-rentora-slate">/ day</span>
            </div>
          </div>
          <div className="text-right">
            <span className="text-[10px] text-rentora-slate block">Deposit</span>
            <span className="text-xs font-semibold text-rentora-midnight">
              ₹{Number(product.deposit).toLocaleString('en-IN')}
            </span>
          </div>
        </div>
      </div>
    </Link>
  );
};
