import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useLocationContext } from '../context/LocationContext';
import { 
  Sparkles, 
  ShieldCheck, 
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  CheckCircle,
  Clock,
  RotateCcw,
  PlusCircle,
  HelpCircle,
  MessageCircle,
  Tag,
  Laptop,
  Camera,
  Tv,
  Gamepad2,
  Wrench,
  Dumbbell,
  Music,
  Car,
  Tent,
  Baby,
  Activity,
  Zap,
  Volume2,
  Coffee,
  Armchair,
  Shirt,
  Building2,
  Layers,
  Sparkle
} from 'lucide-react';
import { api } from '../services/api';
import { ProductSummary } from '../types/product';
import { CmsHomeResponse } from '../types/cms';
import { ProductCard } from '../components/marketplace/ProductCard';
import { FEATURES } from '../config/features';

export const HomePage: React.FC = () => {
  const { selectedCity } = useLocationContext();

  // CMS state
  const [cmsData, setCmsData] = useState<CmsHomeResponse | null>(null);
  const [currentBannerIndex, setCurrentBannerIndex] = useState(0);

  // Products state
  const [trendingProducts, setTrendingProducts] = useState<ProductSummary[]>([]);
  const [recentProducts, setRecentProducts] = useState<ProductSummary[]>([]);
  const [recentlyViewedProducts, setRecentlyViewedProducts] = useState<ProductSummary[]>([]);
  const [loading, setLoading] = useState(true);

  // FAQ accordion state
  const [expandedFaq, setExpandedFaq] = useState<string | null>(null);

  useEffect(() => {
    loadHomeData();
  }, [selectedCity]);

  // Auto-scroll hero banner carousel every 6 seconds
  useEffect(() => {
    if (!cmsData?.banners || cmsData.banners.length <= 1) return;
    const interval = setInterval(() => {
      setCurrentBannerIndex((prev) => (prev + 1) % cmsData.banners.length);
    }, 6000);
    return () => clearInterval(interval);
  }, [cmsData?.banners]);

  const loadHomeData = async () => {
    setLoading(true);
    try {
      const [cmsRes, trendRes, recentRes] = await Promise.all([
        api.getHomeCms().catch(() => ({ banners: [], faqs: [], cities: [] })),
        api.getProducts({ page: 0, size: 4, sortBy: 'relevance' }).catch(() => ({ content: [] })),
        api.getProducts({ page: 0, size: 4, sortBy: 'newest' }).catch(() => ({ content: [] }))
      ]);

      setCmsData(cmsRes);
      setTrendingProducts(trendRes.content || []);
      setRecentProducts(recentRes.content || []);

      // Load Recently Viewed (FR-28)
      try {
        const viewedIdsRaw = localStorage.getItem('rentora_recently_viewed');
        if (viewedIdsRaw) {
          const ids: string[] = JSON.parse(viewedIdsRaw).slice(0, 4);
          if (ids.length > 0) {
            const fetched = await Promise.all(
              ids.map(id => api.getProduct(id).then(p => ({
                productId: p.productId,
                title: p.title,
                categoryName: p.category.name,
                categorySlug: p.category.slug,
                condition: p.condition,
                dailyPrice: p.dailyPrice,
                deposit: p.deposit,
                currency: p.currency,
                city: p.city,
                area: p.area,
                status: p.status,
                createdAt: p.createdAt,
                primaryImageUrl: p.images && p.images.length > 0 ? p.images[0].url : undefined
              })).catch(() => null))
            );
            const validItems: ProductSummary[] = [];
            for (const item of fetched) {
              if (item) {
                validItems.push(item as unknown as ProductSummary);
              }
            }
            setRecentlyViewedProducts(validItems);
          }
        }
      } catch {
        // Ignore
      }
    } catch (err) {
      console.error('Failed to load home page content:', err);
    } finally {
      setLoading(false);
    }
  };

  const handlePrevBanner = () => {
    if (!cmsData?.banners.length) return;
    setCurrentBannerIndex((prev) => (prev === 0 ? cmsData.banners.length - 1 : prev - 1));
  };

  const handleNextBanner = () => {
    if (!cmsData?.banners.length) return;
    setCurrentBannerIndex((prev) => (prev + 1) % cmsData.banners.length);
  };

  const toggleFaq = (id: string) => {
    setExpandedFaq(expandedFaq === id ? null : id);
  };

  // 24 Top Rented Categories per FR-39 & Inspiration screenshot
  const categoryTiles = [
    { name: 'Home Appliance', slug: 'home-appliance', icon: Zap, color: 'text-amber-500 bg-amber-50' },
    { name: 'Furniture', slug: 'furniture', icon: Armchair, color: 'text-rose-500 bg-rose-50' },
    { name: 'Musical Instruments', slug: 'musical-instruments', icon: Music, color: 'text-purple-500 bg-purple-50' },
    { name: 'Medical Equipments', slug: 'medical-equipments', icon: Activity, color: 'text-emerald-500 bg-emerald-50' },
    { name: 'Laptops / Computers', slug: 'laptops-computers', icon: Laptop, color: 'text-blue-500 bg-blue-50' },
    { name: 'Electronics', slug: 'electronics', icon: Tv, color: 'text-indigo-500 bg-indigo-50' },
    { name: 'Fitness & Sports', slug: 'fitness-and-sports', icon: Dumbbell, color: 'text-red-500 bg-red-50' },
    { name: 'Camera & Lenses', slug: 'camera-and-lenses', icon: Camera, color: 'text-sky-500 bg-sky-50' },
    { name: 'Kids Utilities & Toys', slug: 'kids-utilities-and-toys', icon: Baby, color: 'text-yellow-500 bg-yellow-50' },
    { name: 'Biking & Hiking Gears', slug: 'biking-and-hiking-gears', icon: Tent, color: 'text-teal-500 bg-teal-50' },
    { name: 'Drones', slug: 'drones', icon: Sparkles, color: 'text-violet-500 bg-violet-50' },
    { name: 'Gaming Consoles', slug: 'gaming-consoles', icon: Gamepad2, color: 'text-indigo-600 bg-indigo-50' },
    { name: 'Wedding & Events', slug: 'wedding-and-events', icon: Sparkle, color: 'text-pink-500 bg-pink-50' },
    { name: 'Generators', slug: 'generators', icon: Zap, color: 'text-orange-500 bg-orange-50' },
    { name: 'Automobiles', slug: 'automobiles', icon: Car, color: 'text-blue-600 bg-blue-50' },
    { name: 'Vending Machines', slug: 'vending-machines', icon: Coffee, color: 'text-stone-500 bg-stone-50' },
    { name: 'Mobile Washrooms', slug: 'mobile-washrooms', icon: Building2, color: 'text-cyan-500 bg-cyan-50' },
    { name: 'Machines & Tools', slug: 'machines-and-tools', icon: Wrench, color: 'text-emerald-600 bg-emerald-50' },
    { name: 'Party & Sound', slug: 'party-and-sound', icon: Volume2, color: 'text-fuchsia-500 bg-fuchsia-50' },
    { name: 'Construction & Ladders', slug: 'construction-and-ladders', icon: Layers, color: 'text-amber-600 bg-amber-50' },
    { name: 'Water Dispensers', slug: 'water-dispensers', icon: Zap, color: 'text-sky-600 bg-sky-50' },
    { name: 'Office Equipment', slug: 'office-equipment', icon: Laptop, color: 'text-slate-600 bg-slate-50' },
    { name: 'Projectors & AV', slug: 'projectors-and-av', icon: Tv, color: 'text-violet-600 bg-violet-50' },
    { name: 'Costumes & Apparel', slug: 'costumes-and-apparel', icon: Shirt, color: 'text-rose-600 bg-rose-50' },
  ];

  const currentBanner = cmsData?.banners && cmsData.banners.length > 0 
    ? cmsData.banners[currentBannerIndex] 
    : {
        bannerId: 'fallback',
        title: 'Rent Cameras, Tech & Tools Nearby',
        subtitle: 'Occasional use should not mean full price. Rent verified equipment with 100% refundable escrow deposit.',
        imageUrl: 'https://images.unsplash.com/photo-1516035069371-29a1b244cc32?auto=format&fit=crop&w=1400&q=80',
        ctaText: 'Explore Marketplace',
        ctaLink: '/marketplace',
        promoCode: 'RENTORA100'
      };

  return (
    <div className="space-y-16 pb-16">
      
      {/* Hero Banner Carousel (Reference Inspiration & FR-25) */}
      <section className="relative overflow-hidden pt-4 pb-4">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          
          <div className="relative rounded-3xl overflow-hidden shadow-2xl bg-gradient-to-r from-rentora-midnight via-[#202545] to-[#121424] min-h-[380px] sm:min-h-[440px] flex items-center border border-gray-800">
            
            {/* Banner Background Image with Gradient Overlay */}
            <div className="absolute inset-0">
              <img
                src={currentBanner.imageUrl}
                alt={currentBanner.title}
                className="w-full h-full object-cover object-center opacity-30 sm:opacity-40 transition-opacity duration-700"
              />
              <div className="absolute inset-0 bg-gradient-to-r from-rentora-midnight via-rentora-midnight/80 to-transparent"></div>
            </div>

            {/* Banner Content */}
            <div className="relative z-10 p-6 sm:p-12 lg:p-16 max-w-2xl space-y-4">
              
              {currentBanner.promoCode && (
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-rentora-amber/20 text-rentora-amber border border-rentora-amber/40">
                  <Tag className="w-3.5 h-3.5" />
                  <span>Use Code: <strong>{currentBanner.promoCode}</strong></span>
                </div>
              )}

              <h1 className="text-3xl sm:text-5xl font-extrabold text-white tracking-tight leading-tight">
                {currentBanner.title}
              </h1>

              <p className="text-sm sm:text-base text-gray-200 leading-relaxed max-w-xl">
                {currentBanner.subtitle}
              </p>

              {/* Guarantees banner line */}
              <div className="pt-2 flex flex-wrap items-center gap-4 text-xs font-medium text-rentora-lavender">
                <span className="flex items-center gap-1">
                  <ShieldCheck className="w-4 h-4 text-rentora-teal" />
                  100% Refundable Escrow Deposit
                </span>
                <span className="hidden sm:inline">•</span>
                <span className="flex items-center gap-1">
                  <CheckCircle className="w-4 h-4 text-rentora-teal" />
                  Verified Peer Owners
                </span>
              </div>

              {/* CTA Button */}
              <div className="pt-4">
                <Link
                  to={currentBanner.ctaLink || '/marketplace'}
                  className="inline-flex items-center gap-2 bg-rentora-amber hover:bg-amber-600 text-rentora-midnight font-bold px-7 py-3 rounded-xl shadow-lg transition-all hover:scale-105"
                >
                  <span>{currentBanner.ctaText || 'Rent Now'}</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>

            </div>

            {/* Navigation Arrows */}
            {cmsData?.banners && cmsData.banners.length > 1 && (
              <>
                <button
                  onClick={handlePrevBanner}
                  className="absolute left-4 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/20 hover:bg-white/40 backdrop-blur-md text-white flex items-center justify-center transition-all z-20"
                  aria-label="Previous Banner"
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>
                <button
                  onClick={handleNextBanner}
                  className="absolute right-4 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/20 hover:bg-white/40 backdrop-blur-md text-white flex items-center justify-center transition-all z-20"
                  aria-label="Next Banner"
                >
                  <ChevronRight className="w-5 h-5" />
                </button>
                
                {/* Dots indicator */}
                <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex items-center gap-2 z-20">
                  {cmsData.banners.map((_, idx) => (
                    <button
                      key={idx}
                      onClick={() => setCurrentBannerIndex(idx)}
                      className={`h-2 rounded-full transition-all ${
                        currentBannerIndex === idx ? 'w-8 bg-rentora-amber' : 'w-2 bg-white/40'
                      }`}
                      aria-label={`Slide ${idx + 1}`}
                    />
                  ))}
                </div>
              </>
            )}

          </div>

        </div>
      </section>

      {/* Top Rented Categories (FR-39 & Reference Screenshot match) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-rentora-midnight tracking-tight">
              Top Rented Categories
            </h2>
            <p className="text-sm text-rentora-slate mt-1">
              Select a category to view instant availability in {selectedCity.name}
            </p>
          </div>
          <Link
            to="/marketplace"
            className="px-4 py-2 rounded-xl border border-gray-200 text-xs font-bold text-rentora-midnight hover:border-rentora-indigo hover:text-rentora-indigo transition-all shadow-sm"
          >
            All Categories
          </Link>
        </div>

        {/* 24-Tile Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4 sm:gap-5">
          {categoryTiles.map((cat) => {
            const Icon = cat.icon;
            return (
              <Link
                key={cat.slug}
                to={`/marketplace?category=${cat.slug}`}
                className="bg-white rounded-2xl p-4 border border-gray-100 shadow-sm hover:shadow-elevated transition-all flex flex-col items-center text-center group hover:-translate-y-1"
              >
                <div className={`w-16 h-16 rounded-2xl flex items-center justify-center mb-3 transition-transform group-hover:scale-110 ${cat.color}`}>
                  <Icon className="w-8 h-8" />
                </div>
                <h3 className="font-bold text-xs sm:text-sm text-rentora-midnight group-hover:text-rentora-indigo transition-colors line-clamp-1">
                  {cat.name}
                </h3>
                <span className="text-[10px] text-rentora-slate mt-0.5">Explore gear</span>
              </Link>
            );
          })}
        </div>
      </section>

      {/* "List Your Item & Start Earning" CTA Banner */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-gradient-to-r from-rentora-indigo via-[#494ED9] to-rentora-indigo text-white rounded-3xl p-8 sm:p-12 shadow-xl flex flex-col md:flex-row items-center justify-between gap-8">
          <div className="space-y-3 text-center md:text-left max-w-xl">
            <span className="px-3 py-1 rounded-full text-xs font-bold bg-white/20 text-white backdrop-blur-md">
              Earn from Idle Items
            </span>
            <h2 className="text-2xl sm:text-4xl font-extrabold tracking-tight">
              Have gear lying around? Start earning up to ₹25,000/month
            </h2>
            <p className="text-sm text-rentora-lavender leading-relaxed">
              List your DSLR cameras, tools, projectors, and camping tents on Rentora. Every rental is verified, insured by escrow deposit, and tamper-logged.
            </p>
          </div>

          <div className="shrink-0 flex flex-col sm:flex-row items-center gap-3">
            <Link
              to="/listings/new"
              className="bg-white text-rentora-indigo hover:bg-rentora-cloud font-bold px-6 py-3.5 rounded-xl shadow-lg transition-transform hover:scale-105 flex items-center gap-2 text-sm"
            >
              <PlusCircle className="w-5 h-5 text-rentora-teal" />
              <span>List Your Item Today</span>
            </Link>
          </div>
        </div>
      </section>

      {/* Trending Listings Rail */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold text-rentora-midnight tracking-tight">
              Trending Equipment Near You
            </h2>
            <p className="text-sm text-rentora-slate">
              Most in-demand peer listings with verified 5-star reliability
            </p>
          </div>
          <Link
            to="/marketplace?sortBy=relevance"
            className="text-sm font-semibold text-rentora-indigo hover:underline flex items-center gap-1"
          >
            <span>View All</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[1, 2, 3, 4].map(n => (
              <div key={n} className="bg-white rounded-2xl p-4 space-y-4 animate-pulse border border-gray-100">
                <div className="h-48 bg-gray-200 rounded-xl"></div>
                <div className="h-4 bg-gray-200 rounded w-3/4"></div>
                <div className="h-3 bg-gray-200 rounded w-1/2"></div>
              </div>
            ))}
          </div>
        ) : trendingProducts.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {trendingProducts.map(p => (
              <ProductCard key={p.productId} product={p} />
            ))}
          </div>
        ) : (
          <div className="text-center py-10 bg-white rounded-2xl border border-gray-100 p-8">
            <p className="text-rentora-slate">No trending items in this area currently.</p>
          </div>
        )}
      </section>

      {/* Recently Added Listings Rail */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold text-rentora-midnight tracking-tight">
              Recently Listed Gear
            </h2>
            <p className="text-sm text-rentora-slate">
              Fresh additions ready for immediate pickup or delivery
            </p>
          </div>
          <Link
            to="/marketplace?sortBy=newest"
            className="text-sm font-semibold text-rentora-indigo hover:underline flex items-center gap-1"
          >
            <span>View All</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[1, 2, 3, 4].map(n => (
              <div key={n} className="bg-white rounded-2xl p-4 space-y-4 animate-pulse border border-gray-100">
                <div className="h-48 bg-gray-200 rounded-xl"></div>
                <div className="h-4 bg-gray-200 rounded w-3/4"></div>
                <div className="h-3 bg-gray-200 rounded w-1/2"></div>
              </div>
            ))}
          </div>
        ) : recentProducts.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {recentProducts.map(p => (
              <ProductCard key={p.productId} product={p} />
            ))}
          </div>
        ) : null}
      </section>

      {/* Recently Viewed Rail (FR-28) */}
      {recentlyViewedProducts.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-bold text-rentora-midnight tracking-tight">
                Recently Viewed by You
              </h2>
              <p className="text-sm text-rentora-slate">
                Quickly jump back to equipment you recently checked out
              </p>
            </div>
            <Link
              to="/marketplace"
              className="text-sm font-semibold text-rentora-indigo hover:underline flex items-center gap-1"
            >
              <span>Explore More</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {recentlyViewedProducts.map(p => (
              <ProductCard key={p.productId} product={p} />
            ))}
          </div>
        </section>
      )}

      {/* How Trust Works */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-white rounded-3xl p-8 sm:p-12 border border-gray-100 shadow-sm">
          <div className="text-center max-w-2xl mx-auto mb-10">
            <h2 className="text-2xl sm:text-3xl font-bold text-rentora-midnight">
              How Trust & Safety Works on Rentora
            </h2>
            <p className="text-sm text-rentora-slate mt-2">
              Peer rentals built on transparent verification, escrow deposit holding, and zero double-booking guarantees.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="flex flex-col items-center text-center space-y-3">
              <div className="w-14 h-14 rounded-2xl bg-rentora-teal/15 text-rentora-teal flex items-center justify-center">
                <CheckCircle className="w-7 h-7" />
              </div>
              <h3 className="font-bold text-rentora-midnight">Verified Peer Community</h3>
              <p className="text-xs text-rentora-slate leading-relaxed">
                Govt ID, email, and mobile OTP verifications guarantee you interact with verified neighbors.
              </p>
            </div>

            <div className="flex flex-col items-center text-center space-y-3">
              <div className="w-14 h-14 rounded-2xl bg-rentora-indigo/15 text-rentora-indigo flex items-center justify-center">
                <RotateCcw className="w-7 h-7" />
              </div>
              <h3 className="font-bold text-rentora-midnight">100% Escrow Security Deposits</h3>
              <p className="text-xs text-rentora-slate leading-relaxed">
                Security deposits remain untouched in escrow and are automatically released after return inspection.
              </p>
            </div>

            <div className="flex flex-col items-center text-center space-y-3">
              <div className="w-14 h-14 rounded-2xl bg-rentora-amber/15 text-rentora-amber flex items-center justify-center">
                <Clock className="w-7 h-7" />
              </div>
              <h3 className="font-bold text-rentora-midnight">Zero Double-Booking</h3>
              <p className="text-xs text-rentora-slate leading-relaxed">
                Atomic database row locks prevent overlapping reservations. The dates you book are guaranteed.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ Accordion with "Still have a question?" card (FR-25 & FR-37) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* FAQ Accordion */}
          <div className="lg:col-span-2 space-y-4">
            <div>
              <h2 className="text-2xl font-bold text-rentora-midnight tracking-tight">
                Frequently Asked Questions
              </h2>
              <p className="text-sm text-rentora-slate mt-1">
                Everything you need to know about peer rentals, deposits, and returns
              </p>
            </div>

            <div className="space-y-3 pt-2">
              {cmsData?.faqs && cmsData.faqs.length > 0 ? (
                cmsData.faqs.map((faq) => {
                  const isOpen = expandedFaq === faq.faqId;
                  return (
                    <div
                      key={faq.faqId}
                      className="bg-white rounded-2xl border border-gray-100 overflow-hidden shadow-sm transition-all"
                    >
                      <button
                        onClick={() => toggleFaq(faq.faqId)}
                        className="w-full text-left p-5 flex items-center justify-between gap-4 font-bold text-sm text-rentora-midnight hover:text-rentora-indigo transition-colors"
                      >
                        <span>{faq.question}</span>
                        <ChevronRight className={`w-4 h-4 text-rentora-slate transition-transform ${isOpen ? 'rotate-90' : ''}`} />
                      </button>
                      {isOpen && (
                        <div className="px-5 pb-5 pt-1 text-xs sm:text-sm text-rentora-slate leading-relaxed border-t border-gray-50">
                          {FEATURES.AI_ENABLED
                            ? faq.answer
                            : faq.answer.replace(' (or let our Gemini AI draft it from bullet points)', '')}
                        </div>
                      )}
                    </div>
                  );
                })
              ) : (
                <div className="bg-white rounded-2xl p-6 text-sm text-rentora-slate">
                  Loading common FAQs...
                </div>
              )}
            </div>
          </div>

          {/* "Still Have Questions?" Support Card */}
          <div className="bg-gradient-to-br from-white to-rentora-cloud rounded-3xl p-6 sm:p-8 border border-gray-200/80 shadow-sm flex flex-col justify-between space-y-6">
            <div className="space-y-3">
              <div className="w-12 h-12 rounded-2xl bg-rentora-indigo/10 text-rentora-indigo flex items-center justify-center">
                <HelpCircle className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-bold text-rentora-midnight">
                Still have questions?
              </h3>
              <p className="text-xs sm:text-sm text-rentora-slate leading-relaxed">
                Can't find what you are looking for? Chat directly with our customer support and verification team on WhatsApp during business hours (9 AM – 9 PM IST).
              </p>
            </div>

            <div className="space-y-3">
              <a
                href="https://wa.me/919876543210?text=Hello%20Rentora%20Support!%20I%20have%20a%20question%20about%20renting%20or%20listing."
                target="_blank"
                rel="noopener noreferrer"
                className="w-full bg-[#25D366] hover:bg-[#1EBE5D] text-white font-bold py-3 px-4 rounded-xl shadow-md flex items-center justify-center gap-2 text-sm transition-all"
              >
                <MessageCircle className="w-4 h-4" />
                <span>Chat on WhatsApp</span>
              </a>

              <div className="text-center text-[11px] text-rentora-slate">
                ⚡ Typical response time: under 15 minutes
              </div>
            </div>
          </div>

        </div>
      </section>

    </div>
  );
};
