import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Search, 
  X, 
  TrendingUp, 
  Clock, 
  ChevronRight, 
  Tag, 
  PackagePlus, 
  CheckCircle,
  Loader2 
} from 'lucide-react';
import { api } from '../../services/api';
import { ProductSummary, Category } from '../../types/product';

interface SearchOverlayProps {
  isOpen: boolean;
  onClose: () => void;
}

export const SearchOverlay: React.FC<SearchOverlayProps> = ({ isOpen, onClose }) => {
  const navigate = useNavigate();
  const inputRef = useRef<HTMLInputElement>(null);

  const [query, setQuery] = useState('');
  const [popularSearches, setPopularSearches] = useState<string[]>([]);
  const [recentSearches, setRecentSearches] = useState<string[]>(() => {
    try {
      return JSON.parse(localStorage.getItem('rentora_recent_searches') || '[]');
    } catch {
      return [];
    }
  });

  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [matchedCategories, setMatchedCategories] = useState<Category[]>([]);
  const [matchedProducts, setMatchedProducts] = useState<ProductSummary[]>([]);
  const [isSearching, setIsSearching] = useState(false);

  // Suggest a Product Modal State
  const [isSuggestModalOpen, setIsSuggestModalOpen] = useState(false);
  const [suggestName, setSuggestName] = useState('');
  const [suggestCat, setSuggestCat] = useState('');
  const [suggestNotes, setSuggestNotes] = useState('');
  const [isSubmittingSuggest, setIsSubmittingSuggest] = useState(false);
  const [suggestSubmitted, setSuggestSubmitted] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setTimeout(() => inputRef.current?.focus(), 50);
      api.getPopularSearches()
        .then(setPopularSearches)
        .catch(() => {
          setPopularSearches(["DSLR Camera", "PlayStation 5", "Camping Tent", "Power Drill", "MacBook Pro", "Projector"]);
        });
    } else {
      setQuery('');
      setSuggestions([]);
      setMatchedCategories([]);
      setMatchedProducts([]);
    }
  }, [isOpen]);

  useEffect(() => {
    if (!query.trim() || query.trim().length < 2) {
      setSuggestions([]);
      setMatchedCategories([]);
      setMatchedProducts([]);
      return;
    }

    const timer = setTimeout(async () => {
      setIsSearching(true);
      try {
        const res = await api.getSearchSuggestions(query.trim());
        setSuggestions(res.keywordSuggestions || []);
        setMatchedCategories(res.matchedCategories || []);
        setMatchedProducts(res.matchedProducts || []);
      } catch (e) {
        console.error("Typeahead error:", e);
      } finally {
        setIsSearching(false);
      }
    }, 200);

    return () => clearTimeout(timer);
  }, [query]);

  if (!isOpen) return null;

  const saveRecentSearch = (text: string) => {
    const trimmed = text.trim();
    if (!trimmed) return;
    const updated = [trimmed, ...recentSearches.filter(s => s.toLowerCase() !== trimmed.toLowerCase())].slice(0, 6);
    setRecentSearches(updated);
    localStorage.setItem('rentora_recent_searches', JSON.stringify(updated));
  };

  const clearRecentSearches = () => {
    setRecentSearches([]);
    localStorage.removeItem('rentora_recent_searches');
  };

  const handleSelectQuery = (text: string) => {
    saveRecentSearch(text);
    onClose();
    navigate(`/marketplace?q=${encodeURIComponent(text)}`);
  };

  const handleSelectProduct = (productId: string) => {
    saveRecentSearch(query || 'Viewed Product');
    onClose();
    navigate(`/products/${productId}`);
  };

  const handleSelectCategory = (slug: string) => {
    onClose();
    navigate(`/marketplace?category=${slug}`);
  };

  const handleSubmitSuggestion = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!suggestName.trim()) return;
    setIsSubmittingSuggest(true);
    try {
      await api.submitProductSuggestion({
        productName: suggestName,
        categoryHint: suggestCat,
        notes: suggestNotes
      });
      setSuggestSubmitted(true);
      setTimeout(() => {
        setIsSuggestModalOpen(false);
        setSuggestSubmitted(false);
        setSuggestName('');
        setSuggestCat('');
        setSuggestNotes('');
      }, 1500);
    } catch {
      alert("Failed to save suggestion. Please try again.");
    } finally {
      setIsSubmittingSuggest(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex flex-col justify-start items-center p-3 sm:p-6 animate-in fade-in duration-200">
      <div 
        className="w-full max-w-3xl bg-white rounded-3xl shadow-2xl overflow-hidden border border-gray-100 flex flex-col max-h-[90vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Search Bar Input */}
        <div className="p-4 sm:p-5 border-b border-gray-100 flex items-center gap-3 bg-[#F5F6FC]">
          <Search className="w-5 h-5 text-[#5B5FEF] shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && query.trim()) {
                handleSelectQuery(query);
              }
            }}
            placeholder="Search cameras, tents, power tools, consoles..."
            className="flex-1 bg-transparent text-sm sm:text-base font-semibold text-[#171A2F] focus:outline-none placeholder-[#697087]"
          />
          {query && (
            <button 
              onClick={() => setQuery('')}
              className="p-1 text-[#697087] hover:text-[#171A2F] rounded-lg transition"
            >
              <X className="w-4 h-4" />
            </button>
          )}
          {isSearching && <Loader2 className="w-4 h-4 animate-spin text-[#5B5FEF]" />}
          <button
            onClick={onClose}
            className="px-3 py-1.5 text-xs font-semibold text-[#697087] hover:text-[#171A2F] rounded-xl hover:bg-gray-200 transition"
          >
            ESC
          </button>
        </div>

        {/* Content Container */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-6">
          {/* If query entered: show live typeahead matches */}
          {query.trim().length >= 2 ? (
            <div className="space-y-6">
              {/* Category Matches */}
              {matchedCategories.length > 0 && (
                <div>
                  <h4 className="text-xs font-bold text-[#697087] uppercase tracking-wider mb-2.5 flex items-center gap-1.5">
                    <Tag className="w-3.5 h-3.5 text-[#5B5FEF]" />
                    Matching Categories
                  </h4>
                  <div className="flex flex-wrap gap-2">
                    {matchedCategories.map((c) => (
                      <button
                        key={c.categoryId}
                        onClick={() => handleSelectCategory(c.slug)}
                        className="px-3 py-1.5 rounded-xl bg-[#F5F6FC] hover:bg-[#5B5FEF] hover:text-white text-xs font-semibold text-[#171A2F] border border-gray-200 transition"
                      >
                        {c.name}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Product Matches */}
              {matchedProducts.length > 0 && (
                <div>
                  <h4 className="text-xs font-bold text-[#697087] uppercase tracking-wider mb-2.5">
                    Matching Available Products
                  </h4>
                  <div className="space-y-2">
                    {matchedProducts.map((p) => (
                      <div
                        key={p.productId}
                        onClick={() => handleSelectProduct(p.productId)}
                        className="p-3 rounded-2xl hover:bg-[#F5F6FC] cursor-pointer transition flex items-center gap-3 border border-transparent hover:border-gray-200 group"
                      >
                        <img 
                          src={p.primaryImageUrl || 'https://images.unsplash.com/photo-1516035069371-29a1b244cc32?w=100'}
                          alt={p.title}
                          className="w-12 h-12 rounded-xl object-cover bg-gray-100 shrink-0"
                        />
                        <div className="flex-1 min-w-0">
                          <div className="font-bold text-xs sm:text-sm text-[#171A2F] truncate group-hover:text-[#5B5FEF] transition">
                            {p.title}
                          </div>
                          <div className="text-xs text-[#697087] mt-0.5">
                            {p.city} • <span className="font-semibold text-[#171A2F]">₹{p.dailyPrice}</span>/day
                          </div>
                        </div>
                        <ChevronRight className="w-4 h-4 text-gray-400 group-hover:text-[#5B5FEF] group-hover:translate-x-0.5 transition shrink-0" />
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Keyword autocomplete suggestions */}
              {suggestions.length > 0 && (
                <div>
                  <h4 className="text-xs font-bold text-[#697087] uppercase tracking-wider mb-2.5">
                    Keywords
                  </h4>
                  <div className="divide-y divide-gray-100">
                    {suggestions.map((s, idx) => (
                      <button
                        key={idx}
                        onClick={() => handleSelectQuery(s)}
                        className="w-full py-2.5 text-left text-xs sm:text-sm font-medium text-[#171A2F] hover:text-[#5B5FEF] flex items-center justify-between group"
                      >
                        <span>{s}</span>
                        <ChevronRight className="w-3.5 h-3.5 text-gray-400 group-hover:translate-x-0.5 transition" />
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Zero matches state */}
              {matchedCategories.length === 0 && matchedProducts.length === 0 && suggestions.length === 0 && !isSearching && (
                <div className="text-center py-8 space-y-3">
                  <p className="text-sm text-[#697087]">
                    No immediate rentals found matching "<span className="font-semibold text-[#171A2F]">{query}</span>"
                  </p>
                  <button
                    onClick={() => {
                      setSuggestName(query);
                      setIsSuggestModalOpen(true);
                    }}
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#5B5FEF] text-white text-xs font-semibold hover:bg-[#464AD6] transition shadow-xs"
                  >
                    <PackagePlus className="w-4 h-4" />
                    <span>Suggest this item to our community</span>
                  </button>
                </div>
              )}
            </div>
          ) : (
            /* Default: Recent & Popular Searches */
            <div className="space-y-6">
              {/* Recent Searches */}
              {recentSearches.length > 0 && (
                <div>
                  <div className="flex items-center justify-between mb-2.5">
                    <h4 className="text-xs font-bold text-[#697087] uppercase tracking-wider flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5 text-[#5B5FEF]" />
                      Recent Searches
                    </h4>
                    <button
                      onClick={clearRecentSearches}
                      className="text-[11px] font-semibold text-[#697087] hover:text-[#E66B70] transition"
                    >
                      Clear
                    </button>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {recentSearches.map((s, idx) => (
                      <button
                        key={idx}
                        onClick={() => handleSelectQuery(s)}
                        className="px-3 py-1.5 rounded-xl bg-[#F5F6FC] hover:bg-[#5B5FEF]/10 hover:text-[#5B5FEF] text-xs font-semibold text-[#171A2F] border border-gray-200 transition"
                      >
                        {s}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Popular Searches */}
              <div>
                <h4 className="text-xs font-bold text-[#697087] uppercase tracking-wider mb-2.5 flex items-center gap-1.5">
                  <TrendingUp className="w-3.5 h-3.5 text-[#22C7B8]" />
                  Popular Rental Searches
                </h4>
                <div className="flex flex-wrap gap-2">
                  {popularSearches.map((p, idx) => (
                    <button
                      key={idx}
                      onClick={() => handleSelectQuery(p)}
                      className="px-3 py-1.5 rounded-xl bg-[#F5F6FC] hover:bg-[#5B5FEF] hover:text-white text-xs font-semibold text-[#171A2F] border border-gray-200 transition"
                    >
                      {p}
                    </button>
                  ))}
                </div>
              </div>

              {/* Suggest a Product Card */}
              <div className="p-4 rounded-2xl bg-gradient-to-r from-[#5B5FEF]/10 via-[#22C7B8]/10 to-transparent border border-[#5B5FEF]/20 flex items-center justify-between">
                <div>
                  <h4 className="text-xs font-bold text-[#171A2F]">Looking for something rare?</h4>
                  <p className="text-[11px] text-[#697087]">Tell us what equipment you need and we will notify owners nearby</p>
                </div>
                <button
                  onClick={() => setIsSuggestModalOpen(true)}
                  className="px-3 py-2 bg-[#171A2F] hover:bg-[#5B5FEF] text-white text-xs font-semibold rounded-xl transition shrink-0"
                >
                  Suggest Item
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Suggest Item Sub-Modal */}
      {isSuggestModalOpen && (
        <div className="fixed inset-0 z-60 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 space-y-4 shadow-2xl border border-gray-100">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-extrabold text-[#171A2F]">Suggest a Rental Product</h3>
              <button onClick={() => setIsSuggestModalOpen(false)} className="p-1 text-gray-400 hover:text-gray-700">
                <X className="w-5 h-5" />
              </button>
            </div>

            {suggestSubmitted ? (
              <div className="py-6 text-center space-y-2">
                <CheckCircle className="w-10 h-10 text-[#22C7B8] mx-auto" />
                <h4 className="font-bold text-sm text-[#171A2F]">Thank You!</h4>
                <p className="text-xs text-[#697087]">Your suggestion has been logged. We will notify you when supply becomes available.</p>
              </div>
            ) : (
              <form onSubmit={handleSubmitSuggestion} className="space-y-3">
                <div>
                  <label className="block text-xs font-bold uppercase text-[#171A2F] mb-1">Product Name *</label>
                  <input
                    type="text"
                    required
                    value={suggestName}
                    onChange={(e) => setSuggestName(e.target.value)}
                    placeholder="e.g. Blackmagic Pocket Cinema Camera 6K"
                    className="w-full px-3.5 py-2.5 bg-[#F5F6FC] rounded-xl text-xs border border-gray-200 focus:outline-none focus:border-[#5B5FEF]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase text-[#171A2F] mb-1">Category (Optional)</label>
                  <input
                    type="text"
                    value={suggestCat}
                    onChange={(e) => setSuggestCat(e.target.value)}
                    placeholder="e.g. Cameras & Lenses"
                    className="w-full px-3.5 py-2.5 bg-[#F5F6FC] rounded-xl text-xs border border-gray-200 focus:outline-none focus:border-[#5B5FEF]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase text-[#171A2F] mb-1">Notes / Target Budget</label>
                  <textarea
                    rows={2}
                    value={suggestNotes}
                    onChange={(e) => setSuggestNotes(e.target.value)}
                    placeholder="e.g. Needed for a 3-day short film shoot in Indiranagar"
                    className="w-full px-3.5 py-2 bg-[#F5F6FC] rounded-xl text-xs border border-gray-200 focus:outline-none focus:border-[#5B5FEF] resize-none"
                  ></textarea>
                </div>
                <button
                  type="submit"
                  disabled={isSubmittingSuggest}
                  className="w-full py-3 bg-[#5B5FEF] text-white rounded-xl text-xs font-bold hover:bg-[#464AD6] transition shadow-xs disabled:opacity-50"
                >
                  {isSubmittingSuggest ? "Submitting..." : "Submit Suggestion"}
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
