import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { 
  MapPin, 
  Package, 
  SlidersHorizontal, 
  ChevronRight 
} from 'lucide-react';
import { api } from '../services/api';
import { ProductSummary } from '../types/product';
import { ProductCard } from '../components/marketplace/ProductCard';
import { useLocationContext } from '../context/LocationContext';
import { CmsCity } from '../types/cms';

export const CityLandingPage: React.FC = () => {
  const { citySlug } = useParams<{ citySlug: string }>();
  const { cities, selectCity, selectedCity } = useLocationContext();
  const [products, setProducts] = useState<ProductSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState<string>('');

  const currentCity = cities.find((c: CmsCity) => c.slug.toLowerCase() === citySlug?.toLowerCase()) || {
    cityId: 'custom',
    name: citySlug ? citySlug.charAt(0).toUpperCase() + citySlug.slice(1).replace('-', ' ') : 'Your City',
    slug: citySlug || 'city',
    state: 'India',
    pincode: '560001',
    displayOrder: 1
  };

  useEffect(() => {
    if (citySlug) {
      const match = cities.find((c: CmsCity) => c.slug.toLowerCase() === citySlug.toLowerCase());
      if (match && selectedCity.slug !== match.slug) {
        selectCity(match);
      }
    }
  }, [citySlug, cities]);

  useEffect(() => {
    fetchCityListings();
  }, [citySlug, selectedCategory]);

  const fetchCityListings = async () => {
    setLoading(true);
    try {
      const res = await api.getProducts({
        city: currentCity.name,
        category: selectedCategory || undefined,
        page: 0,
        size: 12,
        sortBy: 'newest'
      });
      setProducts(res.content || []);
    } catch (err) {
      console.error('Failed to load city listings:', err);
    } finally {
      setLoading(false);
    }
  };

  const topCategories = [
    { label: 'All Gear', slug: '' },
    { label: 'Cameras & Lenses', slug: 'camera-and-lenses' },
    { label: 'Power Tools', slug: 'machines-and-tools' },
    { label: 'Gaming Consoles', slug: 'gaming-consoles' },
    { label: 'Home Appliances', slug: 'home-appliance' },
    { label: 'Fitness & Sports', slug: 'fitness-and-sports' },
  ];

  return (
    <div className="space-y-12 pb-16">
      
      {/* City Hero Banner */}
      <section className="bg-gradient-to-r from-rentora-midnight via-[#23294E] to-rentora-midnight text-white py-16 px-4 sm:px-6 lg:px-8 border-b border-gray-800">
        <div className="max-w-7xl mx-auto space-y-6">
          
          <div className="flex items-center gap-2 text-xs text-rentora-lavender">
            <Link to="/" className="hover:underline">Home</Link>
            <ChevronRight className="w-3.5 h-3.5 text-gray-400" />
            <span>Cities</span>
            <ChevronRight className="w-3.5 h-3.5 text-gray-400" />
            <span className="text-white font-medium">{currentCity.name}</span>
          </div>

          <div className="max-w-3xl space-y-4">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold bg-rentora-teal/15 text-rentora-teal border border-rentora-teal/30">
              <MapPin className="w-3.5 h-3.5" />
              <span>Available in {currentCity.name}, {currentCity.state}</span>
            </div>

            <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight">
              Rent Cameras, Tech & Tools in <span className="text-rentora-lavender">{currentCity.name}</span>
            </h1>

            <p className="text-base text-rentora-cloud/80 max-w-2xl leading-relaxed">
              Connect with verified neighborhood owners in {currentCity.name}. Access high-end DSLR cameras, PlayStation consoles, lawn mowers, and medical equipment at a fraction of retail price with secure escrow deposit handling.
            </p>
          </div>

          {/* Quick city trust metrics */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 pt-4 border-t border-gray-800/80 max-w-2xl">
            <div className="space-y-1">
              <div className="text-2xl font-extrabold text-rentora-teal">100%</div>
              <div className="text-xs text-gray-400">Escrow Protected</div>
            </div>
            <div className="space-y-1">
              <div className="text-2xl font-extrabold text-rentora-lavender">Verified</div>
              <div className="text-xs text-gray-400">Local Owners</div>
            </div>
            <div className="space-y-1 col-span-2 sm:col-span-1">
              <div className="text-2xl font-extrabold text-white">24+</div>
              <div className="text-xs text-gray-400">Rental Categories</div>
            </div>
          </div>

        </div>
      </section>

      {/* Main Content Area */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        
        {/* Category Pill Filters */}
        <div className="flex items-center justify-between gap-4 border-b border-gray-200 pb-4 overflow-x-auto">
          <div className="flex items-center gap-2">
            {topCategories.map((cat) => (
              <button
                key={cat.slug}
                onClick={() => setSelectedCategory(cat.slug)}
                className={`px-4 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-all ${
                  selectedCategory === cat.slug
                    ? 'bg-rentora-indigo text-white shadow-sm'
                    : 'bg-white border border-gray-200 text-rentora-midnight hover:border-rentora-indigo'
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>

          <Link
            to={`/marketplace?city=${encodeURIComponent(currentCity.name)}`}
            className="text-xs font-semibold text-rentora-indigo hover:underline flex items-center gap-1 shrink-0 ml-auto"
          >
            <span>All Filters</span>
            <SlidersHorizontal className="w-3.5 h-3.5" />
          </Link>
        </div>

        {/* Listings Grid */}
        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
              <div key={i} className="bg-white rounded-2xl p-4 border border-gray-100 shadow-sm animate-pulse space-y-4">
                <div className="h-44 bg-gray-200 rounded-xl"></div>
                <div className="h-4 bg-gray-200 rounded w-3/4"></div>
                <div className="h-3 bg-gray-200 rounded w-1/2"></div>
              </div>
            ))}
          </div>
        ) : products.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {products.map((p) => (
              <ProductCard key={p.productId} product={p} />
            ))}
          </div>
        ) : (
          <div className="bg-white rounded-2xl border border-gray-100 p-12 text-center space-y-4">
            <div className="w-16 h-16 rounded-2xl bg-rentora-cloud mx-auto flex items-center justify-center text-rentora-indigo">
              <Package className="w-8 h-8 opacity-60" />
            </div>
            <h3 className="text-lg font-bold text-rentora-midnight">
              No active listings found in {currentCity.name}
            </h3>
            <p className="text-sm text-rentora-slate max-w-sm mx-auto">
              Be the first owner in {currentCity.name} to list equipment and start earning passive rental income!
            </p>
            <div className="pt-2 flex flex-wrap items-center justify-center gap-3">
              <Link to="/listings/new" className="btn-primary text-sm px-5 py-2.5">
                List an Item in {currentCity.name}
              </Link>
              <Link to="/marketplace" className="btn-secondary text-sm px-5 py-2.5">
                Browse All Locations
              </Link>
            </div>
          </div>
        )}

      </section>

    </div>
  );
};
