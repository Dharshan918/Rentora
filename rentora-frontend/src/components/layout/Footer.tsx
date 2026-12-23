import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Sparkles, Shield, HeartHandshake, Leaf, Download, MapPin } from 'lucide-react';
import { useLocationContext } from '../../context/LocationContext';
import { FEATURES } from '../../config/features';

export const Footer: React.FC = () => {
  const { cities } = useLocationContext();
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);

  useEffect(() => {
    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    return () => window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
  }, []);

  const handleInstallClick = async () => {
    if (!deferredPrompt) {
      alert('To install Rentora, use your browser\'s menu (Share -> Add to Home Screen, or Install App icon).');
      return;
    }
    deferredPrompt.prompt();
    await deferredPrompt.userChoice;
    setDeferredPrompt(null);
  };

  const topCities = cities.slice(0, 6);

  return (
    <footer className="bg-rentora-midnight text-white pt-16 pb-24 md:pb-14 border-t border-gray-800 mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Main 4-column footer */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-8 mb-12">
          
          {/* Brand info */}
          <div className="lg:col-span-2 space-y-4">
            <Link to="/" className="flex items-center gap-2 group">
              <div className="w-8 h-8 rounded-lg bg-rentora-indigo flex items-center justify-center text-white">
                <Sparkles className="w-4 h-4 text-rentora-teal" />
              </div>
              <span className="text-xl font-bold tracking-tight">Rentora</span>
            </Link>
            <p className="text-sm text-rentora-slate leading-relaxed max-w-sm">
              {FEATURES.AI_ENABLED
                ? 'Next-generation AI-assisted peer-to-peer rental marketplace. Access premium equipment, save up to 90% of buying costs, and earn passive income safely with verified escrow security deposits.'
                : 'Next-generation peer-to-peer rental marketplace. Access premium equipment, save up to 90% of buying costs, and earn passive income safely with verified escrow security deposits.'}
            </p>

            {/* PWA Install Button (FR-26) */}
            <div className="pt-2">
              <button
                type="button"
                onClick={handleInstallClick}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white/10 hover:bg-white/15 text-white border border-white/20 text-xs font-semibold transition-all hover:scale-105"
              >
                <Download className="w-4 h-4 text-rentora-teal" />
                <span>Install Rentora PWA</span>
              </button>
            </div>
          </div>

          {/* Cities (FR-23) */}
          <div>
            <h4 className="text-xs font-bold text-rentora-lavender uppercase tracking-wider mb-4 flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5 text-rentora-teal" />
              <span>Available Cities</span>
            </h4>
            <ul className="space-y-2 text-xs text-rentora-slate">
              {topCities.map((city: any) => (
                <li key={city.slug}>
                  <Link
                    to={`/c/${city.slug}`}
                    className="hover:text-white transition-colors"
                  >
                    Rent in {city.name}
                  </Link>
                </li>
              ))}
              <li>
                <Link to="/marketplace" className="text-rentora-indigo hover:underline font-medium">
                  + View all locations
                </Link>
              </li>
            </ul>
          </div>

          {/* Categories */}
          <div>
            <h4 className="text-xs font-bold text-rentora-lavender uppercase tracking-wider mb-4">
              Top Categories
            </h4>
            <ul className="space-y-2 text-xs text-rentora-slate">
              <li>
                <Link to="/marketplace?category=camera-and-lenses" className="hover:text-white transition-colors">
                  Cameras & Photography
                </Link>
              </li>
              <li>
                <Link to="/marketplace?category=machines-and-tools" className="hover:text-white transition-colors">
                  Power Tools & Machines
                </Link>
              </li>
              <li>
                <Link to="/marketplace?category=gaming-consoles" className="hover:text-white transition-colors">
                  Gaming Consoles & VR
                </Link>
              </li>
              <li>
                <Link to="/marketplace?category=home-appliance" className="hover:text-white transition-colors">
                  Home Appliances
                </Link>
              </li>
              <li>
                <Link to="/marketplace?category=fitness-and-sports" className="hover:text-white transition-colors">
                  Fitness & Outdoor Gear
                </Link>
              </li>
            </ul>
          </div>

          {/* Trust Guarantees */}
          <div>
            <h4 className="text-xs font-bold text-rentora-lavender uppercase tracking-wider mb-4">
              Guarantees & Trust
            </h4>
            <ul className="space-y-2.5 text-xs text-rentora-slate">
              <li className="flex items-center gap-2">
                <Shield className="w-3.5 h-3.5 text-rentora-teal shrink-0" />
                <span>100% Escrow Protection</span>
              </li>
              <li className="flex items-center gap-2">
                <HeartHandshake className="w-3.5 h-3.5 text-rentora-teal shrink-0" />
                <span>Govt ID Verified Peers</span>
              </li>
              <li className="flex items-center gap-2">
                <Leaf className="w-3.5 h-3.5 text-rentora-teal shrink-0" />
                <span>Sustainable Sharing Economy</span>
              </li>
              <li className="pt-2">
                <Link to="/lend-with-rentora" className="text-rentora-teal hover:underline font-bold block">
                  → Lend Gear & Earn
                </Link>
                <Link to="/help" className="text-rentora-lavender hover:underline block pt-1">
                  → Help Center & FAQ
                </Link>
              </li>
            </ul>
          </div>

        </div>

        {/* Bottom copyright and legal */}
        <div className="pt-8 border-t border-gray-800 flex flex-col md:flex-row justify-between items-center text-xs text-rentora-slate gap-4">
          <p>© 2026 Rentora Marketplace. All rights reserved. Peer-to-Peer Rental Network.</p>
          <div className="flex flex-wrap gap-5">
            <span className="hover:text-white cursor-pointer">Terms of Service</span>
            <span className="hover:text-white cursor-pointer">Privacy Policy</span>
            <span className="hover:text-white cursor-pointer">Deposit Escrow Terms</span>
            <span className="hover:text-white cursor-pointer">Community Guidelines</span>
          </div>
        </div>

      </div>
    </footer>
  );
};
