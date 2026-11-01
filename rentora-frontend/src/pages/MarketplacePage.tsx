import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { ProductSummary, ProductSearchParams, PagedResult } from '../types/product';
import { api } from '../services/api';
import { ProductCard } from '../components/marketplace/ProductCard';
import { FilterSidebar } from '../components/marketplace/FilterSidebar';
import { 
  Search, 
  SlidersHorizontal, 
  ChevronLeft, 
  ChevronRight,
  PackageOpen
} from 'lucide-react';

export const MarketplacePage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();

  // Read initial filters from URL
  const [filters, setFilters] = useState<ProductSearchParams>(() => {
    return {
      q: searchParams.get('q') || undefined,
      category: searchParams.get('category') || undefined,
      minPrice: searchParams.get('minPrice') ? Number(searchParams.get('minPrice')) : undefined,
      maxPrice: searchParams.get('maxPrice') ? Number(searchParams.get('maxPrice')) : undefined,
      condition: searchParams.get('condition') || undefined,
      city: searchParams.get('city') || undefined,
      sortBy: searchParams.get('sortBy') || 'relevance',
      page: searchParams.get('page') ? Number(searchParams.get('page')) : 0,
      size: 12,
    };
  });

  const [result, setResult] = useState<PagedResult<ProductSummary> | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState<boolean>(false);
  const [searchInput, setSearchInput] = useState<string>(filters.q || '');

  // Fetch listings on filter change
  useEffect(() => {
    setLoading(true);
    api.searchProducts(filters)
      .then((data) => {
        setResult(data);
      })
      .catch((err) => {
        console.error("Failed to load products:", err);
      })
      .finally(() => setLoading(false));

    // Sync to URL
    const params = new URLSearchParams();
    if (filters.q) params.set('q', filters.q);
    if (filters.category) params.set('category', filters.category);
    if (filters.minPrice !== undefined) params.set('minPrice', filters.minPrice.toString());
    if (filters.maxPrice !== undefined) params.set('maxPrice', filters.maxPrice.toString());
    if (filters.condition) params.set('condition', filters.condition);
    if (filters.city) params.set('city', filters.city);
    if (filters.sortBy && filters.sortBy !== 'relevance') params.set('sortBy', filters.sortBy);
    if (filters.page && filters.page > 0) params.set('page', filters.page.toString());
    setSearchParams(params, { replace: true });
  }, [filters, setSearchParams]);

  const handleFilterChange = (newFilters: Partial<ProductSearchParams>) => {
    setFilters((prev) => ({ ...prev, ...newFilters }));
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    handleFilterChange({ q: searchInput.trim() || undefined, page: 0 });
  };

  const handleResetFilters = () => {
    setSearchInput('');
    setFilters({
      page: 0,
      size: 12,
      sortBy: 'relevance',
    });
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      
      {/* Top Search & Controls Bar */}
      <div className="card !p-4 flex flex-col md:flex-row items-center justify-between gap-4">
        
        {/* Search Input */}
        <form onSubmit={handleSearchSubmit} className="w-full md:max-w-md relative flex items-center">
          <Search className="w-4 h-4 text-rentora-slate absolute left-3 pointer-events-none" />
          <input
            type="text"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Search items, cameras, tools, tech..."
            className="input-field !pl-9 !py-2 !text-sm"
          />
          {searchInput && (
            <button
              type="button"
              onClick={() => { setSearchInput(''); handleFilterChange({ q: undefined, page: 0 }); }}
              className="absolute right-3 text-xs text-rentora-slate hover:text-rentora-midnight"
            >
              Clear
            </button>
          )}
        </form>

        {/* Right side controls: Count, Mobile filter button, Sort */}
        <div className="flex items-center justify-between w-full md:w-auto gap-3">
          
          <button
            onClick={() => setMobileDrawerOpen(true)}
            className="lg:hidden btn-secondary text-xs !py-2 !px-3"
          >
            <SlidersHorizontal className="w-3.5 h-3.5 text-rentora-indigo" />
            Filters
          </button>

          <span className="text-xs text-rentora-slate whitespace-nowrap">
            {result ? `${result.totalElements} items found` : 'Searching...'}
          </span>

          <div className="flex items-center gap-2">
            <span className="text-xs text-rentora-slate hidden sm:inline">Sort:</span>
            <select
              value={filters.sortBy || 'relevance'}
              onChange={(e) => handleFilterChange({ sortBy: e.target.value, page: 0 })}
              className="input-field !w-auto !py-1.5 !px-3 !text-xs font-medium cursor-pointer"
            >
              <option value="relevance">Relevance</option>
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
              <option value="newest">Newest First</option>
            </select>
          </div>

        </div>

      </div>

      {/* Main Grid Layout: Sidebar + Products */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 items-start">
        
        {/* Desktop Sticky Sidebar */}
        <div className="hidden lg:block lg:col-span-1 sticky top-24">
          <FilterSidebar
            filters={filters}
            onFilterChange={handleFilterChange}
            onReset={handleResetFilters}
          />
        </div>

        {/* Product Grid Area */}
        <div className="lg:col-span-3 space-y-6">
          
          {loading ? (
            /* Skeleton Loading Grid */
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {[...Array(6)].map((_, i) => (
                <div key={i} className="card p-0 overflow-hidden animate-pulse">
                  <div className="aspect-[4/3] bg-gray-200"></div>
                  <div className="p-4 space-y-3">
                    <div className="h-3 bg-gray-200 rounded w-1/3"></div>
                    <div className="h-5 bg-gray-200 rounded w-4/5"></div>
                    <div className="h-3 bg-gray-200 rounded w-1/2"></div>
                    <div className="h-6 bg-gray-200 rounded w-1/4 mt-4"></div>
                  </div>
                </div>
              ))}
            </div>
          ) : result && result.content.length > 0 ? (
            /* Loaded Products Grid */
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                {result.content.map((product) => (
                  <ProductCard key={product.productId} product={product} />
                ))}
              </div>

              {/* Pagination Controls */}
              {result.totalPages > 1 && (
                <div className="card !p-4 flex items-center justify-between">
                  <button
                    disabled={result.page === 0}
                    onClick={() => handleFilterChange({ page: result.page - 1 })}
                    className="btn-secondary !text-xs !py-1.5 !px-3 disabled:opacity-40"
                  >
                    <ChevronLeft className="w-4 h-4" />
                    Previous
                  </button>

                  <span className="text-xs text-rentora-slate font-medium">
                    Page <strong>{result.page + 1}</strong> of <strong>{result.totalPages}</strong>
                  </span>

                  <button
                    disabled={result.last}
                    onClick={() => handleFilterChange({ page: result.page + 1 })}
                    className="btn-secondary !text-xs !py-1.5 !px-3 disabled:opacity-40"
                  >
                    Next
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              )}
            </>
          ) : (
            /* Empty State */
            <div className="card text-center py-16 space-y-4">
              <div className="w-16 h-16 rounded-2xl bg-rentora-cloud flex items-center justify-center text-rentora-slate mx-auto">
                <PackageOpen className="w-8 h-8 text-rentora-slate" />
              </div>
              <div className="space-y-1">
                <h3 className="text-lg font-bold text-rentora-midnight">No matching listings found</h3>
                <p className="text-sm text-rentora-slate max-w-md mx-auto">
                  Try adjusting your search keywords, broadening price ranges, or removing specific condition filters.
                </p>
              </div>
              <button onClick={handleResetFilters} className="btn-secondary text-xs mx-auto">
                Reset All Filters
              </button>
            </div>
          )}

        </div>

      </div>

      {/* Mobile Filter Drawer Modal */}
      {mobileDrawerOpen && (
        <div className="fixed inset-0 z-50 flex">
          <div className="fixed inset-0 bg-black/40 backdrop-blur-sm" onClick={() => setMobileDrawerOpen(false)}></div>
          <div className="relative ml-auto w-full max-w-xs bg-white h-full shadow-2xl flex flex-col z-10 overflow-y-auto">
            <FilterSidebar
              filters={filters}
              onFilterChange={(newF) => { handleFilterChange(newF); }}
              onReset={handleResetFilters}
              isMobileDrawer={true}
              onCloseMobile={() => setMobileDrawerOpen(false)}
            />
            <div className="p-4 border-t border-gray-100 bg-gray-50 mt-auto">
              <button
                onClick={() => setMobileDrawerOpen(false)}
                className="btn-primary w-full text-xs"
              >
                Show Results
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
