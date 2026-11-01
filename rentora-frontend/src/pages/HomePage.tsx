import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { 
  Sparkles, 
  Search, 
  ShieldCheck, 
  Camera, 
  Wrench, 
  Laptop, 
  Bike, 
  ArrowRight,
  UserCheck,
  CheckCircle,
  Clock,
  RotateCcw
} from 'lucide-react';
import { api } from '../services/api';
import { ProductSummary } from '../types/product';
import { ProductCard } from '../components/marketplace/ProductCard';

export const HomePage: React.FC = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');
  const [featuredProducts, setFeaturedProducts] = useState<ProductSummary[]>([]);
  const [recommendedProducts, setRecommendedProducts] = useState<ProductSummary[]>([]);
  const [recommendationReason, setRecommendationReason] = useState<string>('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchFeatured = async () => {
      try {
        const [res, recRes] = await Promise.all([
          api.getProducts({ page: 0, size: 4, sortBy: 'newest' }),
          api.getAiRecommendations().catch(() => ({ recommendations: [], recommendationReason: '', provider: '' }))
        ]);
        setFeaturedProducts(res.content || []);
        if (recRes && recRes.recommendations) {
          setRecommendedProducts(recRes.recommendations.slice(0, 4));
          setRecommendationReason(recRes.recommendationReason || 'Popular verified equipment near you');
        }
      } catch (err) {
        console.error('Failed to fetch products:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchFeatured();
  }, []);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/marketplace?q=${encodeURIComponent(searchQuery.trim())}`);
    } else {
      navigate('/marketplace');
    }
  };

  const handleQuickDemoLogin = async (email: string, pass: string) => {
    try {
      await login(email, pass);
      navigate('/marketplace');
    } catch (err) {
      console.error("Demo login error:", err);
    }
  };

  const categories = [
    { name: 'Photography', slug: 'photography', icon: Camera, desc: 'Cameras, lenses, lighting' },
    { name: 'Power Tools', slug: 'tools', icon: Wrench, desc: 'Drills, saws, pressure washers' },
    { name: 'Electronics', slug: 'electronics', icon: Laptop, desc: 'Laptops, consoles, VR' },
    { name: 'Sports & Gear', slug: 'sports', icon: Bike, desc: 'Cycles, camping, outdoor' },
  ];

  return (
    <div className="space-y-16 pb-16">
      
      {/* Hero Section */}
      <section className="relative overflow-hidden pt-12 pb-20 bg-gradient-to-b from-white via-white to-rentora-cloud border-b border-gray-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto space-y-6">
            
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-xs font-semibold bg-rentora-indigo/10 text-rentora-indigo border border-rentora-indigo/20">
              <Sparkles className="w-3.5 h-3.5 text-rentora-teal" />
              <span>Smart AI-Assisted P2P Rental Marketplace</span>
            </div>

            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-rentora-midnight tracking-tight">
              Rent anything from <span className="text-rentora-indigo">trusted locals</span> nearby
            </h1>

            <p className="text-base sm:text-lg text-rentora-slate">
              Occasional use shouldn't mean full price. Rent professional cameras, tools, tech, and gear on-demand with guaranteed deposit security.
            </p>

            {/* Live Search Bar */}
            <form onSubmit={handleSearchSubmit} className="bg-white p-2 rounded-2xl shadow-elevated border border-gray-100 flex flex-col sm:flex-row items-center gap-2 max-w-2xl mx-auto">
              <div className="flex items-center gap-3 px-4 py-2.5 flex-1 w-full">
                <Search className="w-5 h-5 text-rentora-slate shrink-0" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="What are you looking to rent? (e.g. Sony A7 IV, Drill, Drone)"
                  className="w-full bg-transparent text-sm focus:outline-none text-rentora-midnight placeholder-rentora-slate"
                />
              </div>
              <button 
                type="submit"
                className="btn-primary w-full sm:w-auto px-6 py-3 text-sm shrink-0"
              >
                Find Rentals
              </button>
            </form>

            {/* Quick Demo Access Bar */}
            <div className="pt-4">
              <div className="text-xs uppercase tracking-wider font-bold text-rentora-slate mb-3">
                ⚡ Quick Demo Persona Switcher (One-Click Sign In)
              </div>
              <div className="flex flex-wrap items-center justify-center gap-3">
                <button
                  onClick={() => handleQuickDemoLogin('renter@rentora.local', 'RentoraPass123!')}
                  className="px-3.5 py-2 rounded-xl bg-white border border-gray-200 text-xs font-semibold text-rentora-midnight hover:border-rentora-indigo hover:text-rentora-indigo transition-all shadow-sm flex items-center gap-1.5 min-h-[44px]"
                >
                  <UserCheck className="w-3.5 h-3.5 text-rentora-indigo" />
                  <span>Renter (Rahul Sharma)</span>
                </button>
                <button
                  onClick={() => handleQuickDemoLogin('owner@rentora.local', 'RentoraPass123!')}
                  className="px-3.5 py-2 rounded-xl bg-white border border-gray-200 text-xs font-semibold text-rentora-midnight hover:border-rentora-teal hover:text-rentora-teal transition-all shadow-sm flex items-center gap-1.5 min-h-[44px]"
                >
                  <UserCheck className="w-3.5 h-3.5 text-rentora-teal" />
                  <span>Owner (Priya Patel)</span>
                </button>
                <button
                  onClick={() => handleQuickDemoLogin('admin@rentora.local', 'RentoraAdmin123!')}
                  className="px-3.5 py-2 rounded-xl bg-white border border-gray-200 text-xs font-semibold text-rentora-midnight hover:border-rentora-coral hover:text-rentora-coral transition-all shadow-sm flex items-center gap-1.5 min-h-[44px]"
                >
                  <ShieldCheck className="w-3.5 h-3.5 text-rentora-coral" />
                  <span>Admin (Vikram Singh)</span>
                </button>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* Featured Categories */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h2 className="text-2xl font-bold text-rentora-midnight">Popular Categories</h2>
            <p className="text-sm text-rentora-slate">Explore high-demand rental items across top departments</p>
          </div>
          <Link to="/marketplace" className="text-sm font-semibold text-rentora-indigo hover:underline flex items-center gap-1">
            Browse All <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {categories.map((cat) => {
            const Icon = cat.icon;
            return (
              <Link
                key={cat.slug}
                to={`/marketplace?category=${cat.slug}`}
                className="bg-white rounded-card p-6 border border-gray-100 shadow-card hover:shadow-elevated transition-all group flex flex-col items-center text-center hover:-translate-y-1"
              >
                <div className="w-14 h-14 rounded-2xl bg-rentora-cloud group-hover:bg-rentora-indigo/10 flex items-center justify-center text-rentora-indigo mb-4 transition-colors">
                  <Icon className="w-7 h-7" />
                </div>
                <h3 className="font-bold text-rentora-midnight group-hover:text-rentora-indigo transition-colors">
                  {cat.name}
                </h3>
                <p className="text-xs text-rentora-slate mt-1">{cat.desc}</p>
              </Link>
            );
          })}
        </div>
      </section>

      {/* AI Recommendations (FR-19, UC-14) */}
      {recommendedProducts.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between mb-8">
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-2xl font-bold text-rentora-midnight">Recommended For You</h2>
                <span className="px-2.5 py-0.5 text-[10px] font-bold bg-[#22C7B8]/15 text-[#0F8A7D] rounded-full border border-[#22C7B8]/30 flex items-center gap-1">
                  <Sparkles className="w-3 h-3 text-[#22C7B8]" />
                  AI Curated
                </span>
              </div>
              <p className="text-sm text-rentora-slate">{recommendationReason}</p>
            </div>
            <Link to="/marketplace" className="text-sm font-semibold text-rentora-indigo hover:underline flex items-center gap-1">
              Explore All <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {recommendedProducts.map(p => (
              <ProductCard key={p.productId} product={p} />
            ))}
          </div>
        </section>
      )}

      {/* Featured / Trending Listings */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h2 className="text-2xl font-bold text-rentora-midnight">Available Near You</h2>
            <p className="text-sm text-rentora-slate">Recently listed verified items ready for rental</p>
          </div>
          <Link to="/marketplace" className="text-sm font-semibold text-rentora-indigo hover:underline flex items-center gap-1">
            View All ({featuredProducts.length > 0 ? '20+' : '0'}) <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[1, 2, 3, 4].map(n => (
              <div key={n} className="bg-white rounded-card p-4 space-y-4 animate-pulse border border-gray-100">
                <div className="h-48 bg-gray-200 rounded-xl"></div>
                <div className="h-4 bg-gray-200 rounded w-3/4"></div>
                <div className="h-3 bg-gray-200 rounded w-1/2"></div>
              </div>
            ))}
          </div>
        ) : featuredProducts.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {featuredProducts.map(p => (
              <ProductCard key={p.productId} product={p} />
            ))}
          </div>
        ) : (
          <div className="text-center py-12 bg-white rounded-card border border-gray-100 p-8">
            <p className="text-rentora-slate">No active listings available yet.</p>
          </div>
        )}
      </section>

      {/* How Trust Works */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-white rounded-3xl p-8 sm:p-12 border border-gray-100 shadow-card">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <h2 className="text-2xl sm:text-3xl font-bold text-rentora-midnight">
              How Trust & Security Works on Rentora
            </h2>
            <p className="text-sm sm:text-base text-rentora-slate mt-2">
              Every rental is safeguarded by strict authentication, escrow deposit holding, and tamper-evident audit logs.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="flex flex-col items-center text-center space-y-3">
              <div className="w-12 h-12 rounded-2xl bg-rentora-teal/10 text-rentora-teal flex items-center justify-center">
                <CheckCircle className="w-6 h-6" />
              </div>
              <h3 className="font-bold text-rentora-midnight">Verified Owners & Renters</h3>
              <p className="text-xs text-rentora-slate leading-relaxed">
                Govt ID, email and phone verifications ensure genuine neighborhood members. No anonymous rentals.
              </p>
            </div>

            <div className="flex flex-col items-center text-center space-y-3">
              <div className="w-12 h-12 rounded-2xl bg-rentora-indigo/10 text-rentora-indigo flex items-center justify-center">
                <RotateCcw className="w-6 h-6" />
              </div>
              <h3 className="font-bold text-rentora-midnight">Escrow-Backed Deposits</h3>
              <p className="text-xs text-rentora-slate leading-relaxed">
                Security deposits are held in escrow and automatically released upon hassle-free return of undamaged items.
              </p>
            </div>

            <div className="flex flex-col items-center text-center space-y-3">
              <div className="w-12 h-12 rounded-2xl bg-rentora-amber/10 text-rentora-amber flex items-center justify-center">
                <Clock className="w-6 h-6" />
              </div>
              <h3 className="font-bold text-rentora-midnight">Real-Time Availability</h3>
              <p className="text-xs text-rentora-slate leading-relaxed">
                Guaranteed no double-booking via database-level daterange constraints and live calendar sync.
              </p>
            </div>
          </div>
        </div>
      </section>

    </div>
  );
};
