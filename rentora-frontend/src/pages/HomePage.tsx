import React from 'react';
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
  UserCheck
} from 'lucide-react';

export const HomePage: React.FC = () => {
  const { isAuthenticated, user, login } = useAuth();
  const navigate = useNavigate();

  const handleQuickDemoLogin = async (email: string, pass: string) => {
    try {
      await login(email, pass);
      navigate('/profile');
    } catch (err) {
      console.error("Demo login error:", err);
    }
  };

  const categories = [
    { name: 'Photography', icon: Camera, count: '12 items' },
    { name: 'Power Tools', icon: Wrench, count: '18 items' },
    { name: 'Electronics', icon: Laptop, count: '24 items' },
    { name: 'Sports & Gear', icon: Bike, count: '15 items' },
  ];

  return (
    <div className="space-y-12 pb-16">
      
      {/* Hero Section */}
      <section className="relative overflow-hidden pt-12 pb-16 bg-gradient-to-b from-white to-rentora-cloud border-b border-gray-100">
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

            {/* Mock Search Bar for Phase 1 */}
            <div className="bg-white p-2 rounded-2xl shadow-elevated border border-gray-100 flex flex-col sm:flex-row items-center gap-2 max-w-2xl mx-auto">
              <div className="flex items-center gap-3 px-4 py-2.5 flex-1 w-full">
                <Search className="w-5 h-5 text-rentora-slate" />
                <input
                  type="text"
                  placeholder="What are you looking to rent? (e.g. Sony A7 IV, Drill)"
                  className="w-full bg-transparent text-sm focus:outline-none text-rentora-midnight placeholder-rentora-slate"
                />
              </div>
              <button 
                onClick={() => navigate('/login')}
                className="btn-primary w-full sm:w-auto px-6 py-3 text-sm shrink-0"
              >
                Find Rentals
              </button>
            </div>

            {/* Quick Demo Access Bar */}
            <div className="pt-6">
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

      {/* Categories Showcase */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-2xl font-bold text-rentora-midnight">Browse Popular Categories</h2>
            <p className="text-sm text-rentora-slate">Everything from cameras to household gear</p>
          </div>
          <Link to="/login" className="text-sm font-semibold text-rentora-indigo hover:underline flex items-center gap-1">
            View all <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {categories.map((cat) => {
            const Icon = cat.icon;
            return (
              <div 
                key={cat.name}
                className="card hover:shadow-elevated transition-all cursor-pointer group flex flex-col items-center text-center p-6"
              >
                <div className="w-14 h-14 rounded-2xl bg-rentora-cloud group-hover:bg-rentora-indigo/10 flex items-center justify-center text-rentora-indigo transition-colors mb-3">
                  <Icon className="w-7 h-7" />
                </div>
                <h3 className="font-semibold text-rentora-midnight text-sm group-hover:text-rentora-indigo transition-colors">
                  {cat.name}
                </h3>
                <span className="text-xs text-rentora-slate mt-1">{cat.count}</span>
              </div>
            );
          })}
        </div>
      </section>

      {/* Trust & Architecture Showcase Banner */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-rentora-midnight rounded-3xl p-8 sm:p-12 text-white relative overflow-hidden">
          <div className="max-w-2xl space-y-4">
            <span className="text-xs uppercase tracking-wider font-bold text-rentora-teal">
              SRS Phase 1 Foundation Verified
            </span>
            <h2 className="text-3xl font-bold">
              Built with zero-compromise architectural standards
            </h2>
            <p className="text-sm sm:text-base text-rentora-slate">
              Spring Boot 3 authoritative security, PostgreSQL row locking with exclusion constraints to prevent double-booking, rotating refresh tokens, and decoupled FastAPI AI adapters.
            </p>
            <div className="pt-2 flex flex-wrap gap-4">
              <Link to={isAuthenticated ? "/profile" : "/register"} className="btn-primary">
                {isAuthenticated ? `Welcome back, ${user?.name}` : "Create Free Account"}
              </Link>
              <a 
                href="/swagger-ui.html" 
                target="_blank" 
                rel="noreferrer"
                className="btn-secondary !bg-transparent !text-white !border-gray-700 hover:!bg-white/10"
              >
                Explore OpenAPI Docs
              </a>
            </div>
          </div>
        </div>
      </section>

    </div>
  );
};
