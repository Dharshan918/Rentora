import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Heart, Package, ArrowRight, Trash2, RefreshCw } from 'lucide-react';
import { api } from '../services/api';
import { ProductSummary } from '../types/product';
import { useWishlist } from '../context/WishlistContext';

export const WishlistPage: React.FC = () => {
  const { toggleWishlist } = useWishlist();
  const [items, setItems] = useState<ProductSummary[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadWishlist();
  }, []);

  const loadWishlist = async () => {
    setLoading(true);
    try {
      const data = await api.getWishlist();
      setItems(data || []);
    } catch (err) {
      console.error('Failed to load wishlist:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleRemove = async (productId: string) => {
    await toggleWishlist(productId);
    setItems((prev) => prev.filter((item) => item.productId !== productId));
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl sm:text-3xl font-extrabold text-rentora-midnight tracking-tight">
              My Wishlist
            </h1>
            <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-rose-50 text-rose-600 border border-rose-200 flex items-center gap-1">
              <Heart className="w-3 h-3 fill-rose-500 text-rose-500" />
              {items.length} Saved
            </span>
          </div>
          <p className="text-sm text-rentora-slate mt-1">
            Keep track of gear you want to rent for upcoming projects, shoots, or weekend trips
          </p>
        </div>

        <button
          onClick={loadWishlist}
          className="p-2 rounded-xl border border-gray-200 text-rentora-slate hover:text-rentora-midnight hover:bg-white self-start sm:self-auto transition-colors"
          title="Refresh Wishlist"
        >
          <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
        </button>
      </div>

      {/* Content */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="bg-white rounded-2xl p-4 border border-gray-100 shadow-sm animate-pulse space-y-4">
              <div className="h-44 bg-gray-200 rounded-xl"></div>
              <div className="h-4 bg-gray-200 rounded w-3/4"></div>
              <div className="h-3 bg-gray-200 rounded w-1/2"></div>
            </div>
          ))}
        </div>
      ) : items.length === 0 ? (
        <div className="bg-white rounded-3xl border border-gray-100 p-12 text-center space-y-4 shadow-sm max-w-xl mx-auto">
          <div className="w-16 h-16 rounded-2xl bg-rose-50 mx-auto flex items-center justify-center text-rose-500">
            <Heart className="w-8 h-8" />
          </div>
          <h3 className="text-xl font-bold text-rentora-midnight">Your wishlist is empty</h3>
          <p className="text-sm text-rentora-slate leading-relaxed">
            Explore thousands of DSLR cameras, drones, PlayStation consoles, and power tools available nearby. Click the heart icon on any card to save it here!
          </p>
          <div className="pt-2">
            <Link to="/marketplace" className="btn-primary inline-flex items-center gap-2 text-sm px-6 py-3">
              <span>Explore Marketplace</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {items.map((product) => (
            <div
              key={product.productId}
              className="bg-white rounded-2xl border border-gray-100 shadow-sm hover:shadow-md transition-shadow overflow-hidden flex flex-col group"
            >
              <div className="relative aspect-4/3 bg-gray-100 overflow-hidden">
                {product.primaryImageUrl ? (
                  <img
                    src={product.primaryImageUrl}
                    alt={product.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-gray-400">
                    <Package className="w-12 h-12 stroke-1" />
                  </div>
                )}

                <button
                  onClick={() => handleRemove(product.productId)}
                  className="absolute top-2.5 right-2.5 p-2 rounded-full bg-white/90 hover:bg-white text-rose-500 shadow-md transition-transform hover:scale-110"
                  title="Remove from wishlist"
                >
                  <Trash2 className="w-4 h-4" />
                </button>

                <div className="absolute bottom-2 left-2 px-2.5 py-1 rounded-md text-[10px] font-bold bg-black/60 text-white backdrop-blur-xs">
                  {product.categoryName || 'Equipment'}
                </div>
              </div>

              <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
                <div>
                  <h3 className="font-bold text-sm text-rentora-midnight line-clamp-2 leading-snug group-hover:text-rentora-indigo transition-colors">
                    {product.title}
                  </h3>
                  <div className="text-xs text-rentora-slate mt-1">
                    📍 {product.city} {product.area ? `• ${product.area}` : ''}
                  </div>
                </div>

                <div className="pt-2 border-t border-gray-100 flex items-center justify-between">
                  <div>
                    <span className="text-xs text-gray-400">Rent for 1 day</span>
                    <div className="text-base font-extrabold text-rentora-midnight">
                      ₹{product.dailyPrice}
                      <span className="text-[10px] font-normal text-gray-500 ml-1">Incl. GST</span>
                    </div>
                  </div>

                  <Link
                    to={`/products/${product.productId}`}
                    className="btn-primary text-xs px-3.5 py-2 flex items-center gap-1"
                  >
                    <span>Rent Now</span>
                  </Link>
                </div>
              </div>

            </div>
          ))}
        </div>
      )}

    </div>
  );
};
