import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { 
  PlusCircle, 
  ShieldCheck, 
  Sparkles, 
  CheckCircle2, 
  ArrowRight, 
  Camera, 
  Gamepad2, 
  Wrench, 
  Compass, 
  Tv, 
  Mic2,
  Lock,
  BadgeCheck
} from 'lucide-react';

interface CategoryEarningPreset {
  id: string;
  name: string;
  icon: any;
  defaultDailyPrice: number;
}

const PRESETS: CategoryEarningPreset[] = [
  { id: 'cameras', name: 'Cameras & Lenses', icon: Camera, defaultDailyPrice: 1200 },
  { id: 'drones', name: 'Drones & Action Cams', icon: Compass, defaultDailyPrice: 1500 },
  { id: 'gaming', name: 'Gaming Consoles & VR', icon: Gamepad2, defaultDailyPrice: 750 },
  { id: 'tools', name: 'Power Tools & Machines', icon: Wrench, defaultDailyPrice: 450 },
  { id: 'audio', name: 'Microphones & Audio', icon: Mic2, defaultDailyPrice: 650 },
  { id: 'projectors', name: 'Projectors & Screens', icon: Tv, defaultDailyPrice: 850 },
];

export const LendLandingPage: React.FC = () => {
  const [selectedCategory, setSelectedCategory] = useState<CategoryEarningPreset>(PRESETS[0]);
  const [daysPerMonth, setDaysPerMonth] = useState<number>(8);

  // Owners keep 90% of the rent; Rentora takes a 10% platform fee
  const dailyIncome = Math.round(selectedCategory.defaultDailyPrice * 0.90);
  const monthlyEarnings = dailyIncome * daysPerMonth;
  const annualEarnings = monthlyEarnings * 12;

  return (
    <div className="space-y-16 pb-16">
      
      {/* Hero Section */}
      <section className="bg-gradient-to-b from-rentora-indigo/10 via-rentora-cloud/40 to-white py-16 sm:py-24 border-b border-gray-100">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-6">
          <div className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full text-xs font-bold bg-rentora-indigo text-white shadow-md shadow-rentora-indigo/25">
            <Sparkles className="w-3.5 h-3.5 text-rentora-teal" />
            <span>Lend with Rentora</span>
          </div>

          <h1 className="text-3xl sm:text-5xl font-black text-rentora-midnight tracking-tight max-w-3xl mx-auto leading-tight">
            Turn your idle gear into <span className="text-rentora-indigo">passive monthly income</span>
          </h1>

          <p className="text-sm sm:text-base text-rentora-slate max-w-2xl mx-auto leading-relaxed">
            Your camera, drone, gaming console, and power tools don't have to sit in a closet collecting dust. Rent them safely to verified community members with 100% security deposits and digital handover inspection.
          </p>

          <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3">
            <Link
              to="/listings/new"
              className="btn-primary py-3.5 px-8 text-sm font-bold shadow-lg shadow-rentora-indigo/30 flex items-center gap-2 group w-full sm:w-auto justify-center"
            >
              <PlusCircle className="w-4 h-4 text-rentora-teal group-hover:rotate-90 transition-transform" />
              <span>List Your First Item to Rent</span>
            </Link>
            <a
              href="#calculator"
              className="btn-secondary py-3.5 px-6 text-sm font-semibold w-full sm:w-auto text-center"
            >
              Calculate Your Earnings
            </a>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-6 pt-4 text-xs font-semibold text-rentora-slate">
            <span className="flex items-center gap-1.5 text-emerald-700 bg-emerald-50 px-3 py-1 rounded-full">
              <CheckCircle2 className="w-3.5 h-3.5" />
              Zero Listing Fees
            </span>
            <span className="flex items-center gap-1.5 text-rentora-indigo bg-rentora-indigo/5 px-3 py-1 rounded-full">
              <ShieldCheck className="w-3.5 h-3.5" />
              100% Refundable Security Deposit
            </span>
            <span className="flex items-center gap-1.5 text-rentora-midnight bg-gray-100 px-3 py-1 rounded-full">
              <Lock className="w-3.5 h-3.5" />
              Verified Renters Only
            </span>
          </div>
        </div>
      </section>

      {/* Interactive Earnings Calculator */}
      <section id="calculator" className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="card p-6 sm:p-10 border-gray-200 shadow-elevated space-y-8 bg-white">
          <div className="text-center space-y-2">
            <h2 className="text-2xl sm:text-3xl font-extrabold text-rentora-midnight">
              How much could you earn?
            </h2>
            <p className="text-xs sm:text-sm text-rentora-slate">
              Select your gear category and estimated rental days to see your projected net payout.
            </p>
          </div>

          {/* Category Selector Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
            {PRESETS.map((preset) => {
              const Icon = preset.icon;
              const isSelected = selectedCategory.id === preset.id;
              return (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => setSelectedCategory(preset)}
                  className={`p-3.5 rounded-2xl border text-center transition-all flex flex-col items-center gap-2 ${
                    isSelected
                      ? 'border-rentora-indigo bg-rentora-indigo/5 text-rentora-indigo ring-2 ring-rentora-indigo/20 shadow-sm'
                      : 'border-gray-200 hover:border-gray-300 text-rentora-slate bg-white'
                  }`}
                >
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                    isSelected ? 'bg-rentora-indigo text-white' : 'bg-rentora-cloud text-rentora-midnight'
                  }`}>
                    <Icon className="w-5 h-5" />
                  </div>
                  <span className="text-xs font-bold leading-tight">{preset.name}</span>
                </button>
              );
            })}
          </div>

          {/* Rental Days Slider */}
          <div className="space-y-3 p-5 rounded-2xl bg-rentora-cloud/50 border border-gray-200">
            <div className="flex justify-between items-center text-xs font-bold text-rentora-midnight">
              <span>Estimated Rental Days per Month</span>
              <span className="text-base text-rentora-indigo font-extrabold">{daysPerMonth} Days / Month</span>
            </div>
            <input
              type="range"
              min="1"
              max="28"
              value={daysPerMonth}
              onChange={(e) => setDaysPerMonth(Number(e.target.value))}
              className="w-full accent-rentora-indigo cursor-pointer h-2 bg-gray-200 rounded-lg"
            />
            <div className="flex justify-between text-[10px] text-rentora-slate font-medium">
              <span>Casual Weekend (2-4 days)</span>
              <span>Active Week (7-10 days)</span>
              <span>Full Month (20+ days)</span>
            </div>
          </div>

          {/* Earnings Projection Result Card */}
          <div className="p-6 rounded-2xl bg-gradient-to-r from-rentora-midnight to-rentora-indigo text-white flex flex-col sm:flex-row items-center justify-between gap-6 shadow-lg">
            <div className="space-y-1 text-center sm:text-left">
              <span className="text-[11px] font-bold uppercase tracking-wider text-rentora-teal">
                Projected Monthly Net Take-Home
              </span>
              <div className="text-4xl sm:text-5xl font-black">
                ₹{monthlyEarnings.toLocaleString('en-IN')}
                <span className="text-xs font-normal text-white/70 ml-1.5">/ month</span>
              </div>
              <p className="text-xs text-white/80 pt-1">
                Estimated Annual Income: <strong className="text-rentora-teal font-extrabold">₹{annualEarnings.toLocaleString('en-IN')}</strong> (Owner keeps 90% of rent)
              </p>
            </div>

            <Link
              to="/listings/new"
              className="py-3.5 px-6 rounded-xl bg-rentora-teal text-rentora-midnight font-bold text-xs hover:bg-rentora-teal/90 transition-all shadow-md shrink-0 flex items-center gap-1.5"
            >
              <span>Start Earning Now</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* 3 Simple Steps Flow (FR-38) */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        <div className="text-center space-y-2">
          <h2 className="text-2xl sm:text-3xl font-extrabold text-rentora-midnight">
            How Lending Works on Rentora
          </h2>
          <p className="text-xs sm:text-sm text-rentora-slate max-w-lg mx-auto">
            From listing to payout, our transparent peer-to-peer system protects your gear at every step.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Step 1 */}
          <div className="card p-6 border-gray-200 space-y-4 hover:border-rentora-indigo/40 transition-all bg-white">
            <div className="w-12 h-12 rounded-2xl bg-rentora-indigo/10 text-rentora-indigo flex items-center justify-center font-black text-lg">
              1
            </div>
            <h3 className="text-base font-bold text-rentora-midnight">List in 2 Minutes</h3>
            <p className="text-xs text-rentora-slate leading-relaxed">
              Upload photos from your phone, set your daily price and security deposit, and choose whether to offer optional local delivery or self-pickup.
            </p>
          </div>

          {/* Step 2 */}
          <div className="card p-6 border-gray-200 space-y-4 hover:border-rentora-teal/40 transition-all bg-white">
            <div className="w-12 h-12 rounded-2xl bg-rentora-teal/10 text-rentora-teal flex items-center justify-center font-black text-lg">
              2
            </div>
            <h3 className="text-base font-bold text-rentora-midnight">Review Verified Renters</h3>
            <p className="text-xs text-rentora-slate leading-relaxed">
              Accept rental requests only from renters with verified Government photo IDs (KYC) and active security holds held in platform escrow.
            </p>
          </div>

          {/* Step 3 */}
          <div className="card p-6 border-gray-200 space-y-4 hover:border-emerald-200 transition-all bg-white">
            <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center font-black text-lg">
              3
            </div>
            <h3 className="text-base font-bold text-rentora-midnight">Hand Over & Get Paid</h3>
            <p className="text-xs text-rentora-slate leading-relaxed">
              Capture digital inspection photos at handover. Payouts are transferred automatically to your bank account within 24 hours of successful handover.
            </p>
          </div>
        </div>
      </section>

      {/* Safety & Guarantee Pillars */}
      <section className="bg-rentora-cloud/60 py-12 border-y border-gray-200">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <div className="text-center space-y-1">
            <h3 className="text-xl font-bold text-rentora-midnight">Your Gear is Protected</h3>
            <p className="text-xs text-rentora-slate">Three layers of defense guarantee peace of mind for every listing.</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 text-xs text-rentora-slate">
            <div className="flex items-start gap-3">
              <div className="w-8 h-8 rounded-lg bg-emerald-100 text-emerald-800 flex items-center justify-center shrink-0">
                <ShieldCheck className="w-4 h-4" />
              </div>
              <div>
                <h4 className="font-bold text-rentora-midnight">100% Security Escrow</h4>
                <p className="mt-0.5">Renters deposit the full security hold before you ever meet. If damage occurs, repair funds are deducted directly from the deposit.</p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <div className="w-8 h-8 rounded-lg bg-rentora-indigo/10 text-rentora-indigo flex items-center justify-center shrink-0">
                <BadgeCheck className="w-4 h-4" />
              </div>
              <div>
                <h4 className="font-bold text-rentora-midnight">Verified Digital Inspection</h4>
                <p className="mt-0.5">Timestamped photos before and after the rental eliminate "he said, she said" disputes. Rentora moderators resolve claims within 48 hours.</p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <div className="w-8 h-8 rounded-lg bg-rentora-teal/10 text-rentora-teal flex items-center justify-center shrink-0">
                <Lock className="w-4 h-4" />
              </div>
              <div>
                <h4 className="font-bold text-rentora-midnight">Identity Verified Community</h4>
                <p className="mt-0.5">Every renter must complete Aadhaar or Driving License verification before their first high-value booking.</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Final CTA Banner */}
      <section className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-4">
        <h2 className="text-2xl sm:text-3xl font-extrabold text-rentora-midnight">
          Ready to turn idle items into income?
        </h2>
        <p className="text-xs sm:text-sm text-rentora-slate max-w-md mx-auto">
          Join thousands of creators, gamers, and makers across India who lend with Rentora.
        </p>
        <Link
          to="/listings/new"
          className="btn-primary py-3.5 px-8 text-xs sm:text-sm font-bold inline-flex items-center gap-2 shadow-lg shadow-rentora-indigo/30"
        >
          <PlusCircle className="w-4 h-4 text-rentora-teal" />
          <span>Create Your Listing Now</span>
        </Link>
      </section>

    </div>
  );
};
