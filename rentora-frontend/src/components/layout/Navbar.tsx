import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useLocationContext } from '../../context/LocationContext';
import { useWishlist } from '../../context/WishlistContext';
import { SearchOverlay } from '../search/SearchOverlay';
import { NotificationBell } from '../notifications/NotificationBell';
import { 
  Sparkles, 
  User as UserIcon, 
  LogOut, 
  ShieldCheck, 
  Menu, 
  X,
  Compass,
  PlusCircle,
  Package,
  Calendar,
  MapPin,
  ChevronDown,
  Search,
  Heart,
  ShoppingCart,
  UserCheck,
  HelpCircle
} from 'lucide-react';

export const Navbar: React.FC = () => {
  const { user, profile, isAuthenticated, activeRole, setActiveRole, logout } = useAuth();
  const { selectedCity, pincode, openLocationModal } = useLocationContext();
  const { wishlistIds } = useWishlist();
  const [menuOpen, setMenuOpen] = useState(false);
  const [roleDropdownOpen, setRoleDropdownOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const navigate = useNavigate();

  // Keyboard shortcut (⌘K or Ctrl+K) to open search overlay
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        setIsSearchOpen(prev => !prev);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const isOwner = profile?.roles.some(r => r.includes('OWNER'));
  const isAdmin = profile?.roles.some(r => r.includes('ADMIN'));

  return (
    <>
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-gray-100 shadow-sm transition-all">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16 gap-3">
            
            {/* Logo & Brand */}
            <div className="flex items-center gap-3 sm:gap-6 shrink-0">
              <Link to="/" className="flex items-center gap-2 group">
                <div className="w-9 h-9 rounded-xl bg-rentora-indigo flex items-center justify-center text-white shadow-md shadow-rentora-indigo/20 group-hover:scale-105 transition-transform">
                  <Sparkles className="w-5 h-5 text-rentora-teal" />
                </div>
                <div className="flex flex-col">
                  <span className="text-xl font-bold tracking-tight text-rentora-midnight font-sans">
                    Rent<span className="text-rentora-indigo">ora</span>
                  </span>
                  <span className="text-[9px] uppercase tracking-wider font-semibold text-rentora-slate -mt-1 hidden sm:inline">
                    P2P Rentals
                  </span>
                </div>
              </Link>

              {/* Location Selector Trigger (FR-23) */}
              <button
                type="button"
                onClick={openLocationModal}
                className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-full bg-rentora-cloud/80 hover:bg-rentora-cloud border border-gray-200 text-xs font-semibold text-rentora-midnight transition-colors group"
                title="Change location"
              >
                <MapPin className="w-3.5 h-3.5 text-rentora-teal shrink-0 group-hover:scale-110 transition-transform" />
                <span className="truncate max-w-[90px] sm:max-w-[120px]">{selectedCity.name}</span>
                {pincode && (
                  <span className="text-[10px] text-rentora-slate hidden md:inline">({pincode})</span>
                )}
                <ChevronDown className="w-3 h-3 text-rentora-slate" />
              </button>
            </div>

            {/* Live Search Trigger Pill (FR-27) */}
            <div className="flex-1 max-w-md hidden md:block">
              <button
                type="button"
                onClick={() => setIsSearchOpen(true)}
                className="w-full flex items-center justify-between px-3.5 py-2 rounded-xl bg-rentora-cloud/70 hover:bg-rentora-cloud border border-gray-200/80 text-xs text-rentora-slate transition-all group"
              >
                <div className="flex items-center gap-2 truncate">
                  <Search className="w-4 h-4 text-rentora-slate group-hover:text-rentora-indigo transition-colors shrink-0" />
                  <span className="truncate">Search cameras, drones, tools, consoles...</span>
                </div>
                <kbd className="hidden lg:inline-flex items-center gap-0.5 px-1.5 py-0.5 text-[10px] font-mono font-medium text-rentora-slate bg-white border border-gray-200 rounded shadow-2xs">
                  ⌘K
                </kbd>
              </button>
            </div>

            {/* Desktop Navigation Links */}
            <nav className="hidden lg:flex items-center gap-5 shrink-0">
              <Link 
                to="/marketplace" 
                className="text-sm font-medium text-rentora-midnight hover:text-rentora-indigo transition-colors flex items-center gap-1.5"
              >
                <Compass className="w-4 h-4 text-rentora-slate" />
                <span>Browse</span>
              </Link>

              <Link 
                to="/orders" 
                className="text-sm font-medium text-rentora-midnight hover:text-rentora-indigo transition-colors flex items-center gap-1.5"
              >
                <Calendar className="w-4 h-4 text-rentora-slate" />
                <span>My Rentals</span>
              </Link>

              <Link 
                to="/wishlist" 
                className="text-sm font-medium text-rentora-midnight hover:text-rentora-indigo transition-colors flex items-center gap-1.5 relative"
                title="Saved Wishlist"
              >
                <Heart className="w-4 h-4 text-rose-500" />
                <span>Wishlist</span>
                {wishlistIds.size > 0 && (
                  <span className="w-4 h-4 rounded-full bg-rose-500 text-white text-[10px] font-bold flex items-center justify-center -ml-0.5">
                    {wishlistIds.size}
                  </span>
                )}
              </Link>

              <Link 
                to="/cart" 
                className="text-sm font-medium text-rentora-midnight hover:text-rentora-indigo transition-colors flex items-center gap-1.5 relative"
                title="Rental Cart"
              >
                <ShoppingCart className="w-4 h-4 text-rentora-slate hover:text-rentora-indigo" />
                <span>Cart</span>
              </Link>

              <Link 
                to="/lend-with-rentora" 
                className="text-sm font-semibold text-rentora-indigo hover:text-rentora-midnight transition-colors flex items-center gap-1.5"
                title="Lend & Earn"
              >
                <PlusCircle className="w-4 h-4 text-rentora-teal" />
                <span>+ Lend Gear</span>
              </Link>

              <Link
                to="/help"
                className="text-sm font-medium text-rentora-slate hover:text-rentora-midnight transition-colors flex items-center gap-1"
                title="Help & FAQ"
              >
                <HelpCircle className="w-4 h-4" />
                <span className="hidden xl:inline">Help</span>
              </Link>
            </nav>

            {/* Right Section: Mobile search button, Role Switcher & Auth */}
            <div className="flex items-center gap-2 sm:gap-3 shrink-0">
              
              {/* Mobile Search Button */}
              <button
                type="button"
                onClick={() => setIsSearchOpen(true)}
                className="md:hidden p-2 rounded-xl text-rentora-slate hover:bg-rentora-cloud transition-colors"
                aria-label="Open search"
              >
                <Search className="w-5 h-5" />
              </button>

              {isAuthenticated ? (
                <div className="flex items-center gap-2 sm:gap-3">
                  
                  {/* Active Role Badge & Switcher */}
                  <div className="relative">
                    <button 
                      onClick={() => setRoleDropdownOpen(!roleDropdownOpen)}
                      className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold bg-rentora-cloud border border-gray-200 text-rentora-midnight hover:bg-gray-100 transition-colors"
                    >
                      <span className="w-2 h-2 rounded-full bg-rentora-teal"></span>
                      <span>Mode: <strong className="text-rentora-indigo">{activeRole}</strong></span>
                    </button>

                    {roleDropdownOpen && (
                      <div className="absolute right-0 mt-2 w-48 bg-white rounded-card shadow-elevated border border-gray-100 py-1 z-50 animate-in fade-in slide-in-from-top-1">
                        <div className="px-3 py-2 text-xs font-semibold text-rentora-slate border-b border-gray-100">
                          Switch Mode
                        </div>
                        <button
                          onClick={() => { setActiveRole('RENTER'); setRoleDropdownOpen(false); }}
                          className={`w-full text-left px-3 py-2 text-sm flex items-center gap-2 hover:bg-rentora-cloud ${activeRole === 'RENTER' ? 'font-semibold text-rentora-indigo' : 'text-rentora-midnight'}`}
                        >
                          <UserIcon className="w-4 h-4" />
                          Renter Mode
                        </button>
                        {isOwner && (
                          <button
                            onClick={() => { setActiveRole('OWNER'); setRoleDropdownOpen(false); }}
                            className={`w-full text-left px-3 py-2 text-sm flex items-center gap-2 hover:bg-rentora-cloud ${activeRole === 'OWNER' ? 'font-semibold text-rentora-indigo' : 'text-rentora-midnight'}`}
                          >
                            <Package className="w-4 h-4 text-rentora-indigo" />
                            Owner Mode
                          </button>
                        )}
                        {isAdmin && (
                          <button
                            onClick={() => { setActiveRole('ADMIN'); setRoleDropdownOpen(false); }}
                            className={`w-full text-left px-3 py-2 text-sm flex items-center gap-2 hover:bg-rentora-cloud ${activeRole === 'ADMIN' ? 'font-semibold text-rentora-indigo' : 'text-rentora-midnight'}`}
                          >
                            <ShieldCheck className="w-4 h-4 text-rentora-coral" />
                            Admin Console
                          </button>
                        )}
                      </div>
                    )}
                  </div>

                  {/* Notification Center Popover (FR-15) */}
                  <NotificationBell />

                  {/* Profile Link */}
                  <Link
                    to="/profile"
                    className="flex items-center gap-2 px-2.5 sm:px-3 py-1.5 rounded-xl border border-gray-200 hover:border-rentora-lavender bg-white transition-all text-sm font-medium text-rentora-midnight"
                  >
                    <div className="w-7 h-7 rounded-full bg-rentora-lavender/30 flex items-center justify-center text-rentora-indigo font-bold text-xs">
                      {user?.name ? user.name.charAt(0).toUpperCase() : 'U'}
                    </div>
                    <span className="hidden sm:inline max-w-[100px] truncate">{user?.name}</span>
                  </Link>

                  {/* Logout Button */}
                  <button
                    onClick={handleLogout}
                    title="Sign out"
                    className="p-2 rounded-xl text-rentora-slate hover:text-rentora-coral hover:bg-rentora-cloud transition-colors"
                  >
                    <LogOut className="w-4 h-4 sm:w-5 sm:h-5" />
                  </button>
                </div>
              ) : (
                <div className="flex items-center gap-2 sm:gap-3">
                  <Link
                    to="/login"
                    className="text-xs sm:text-sm font-semibold text-rentora-midnight hover:text-rentora-indigo px-3 sm:px-4 py-2 rounded-xl hover:bg-rentora-cloud transition-colors flex items-center"
                  >
                    Sign In
                  </Link>
                  <Link
                    to="/register"
                    className="btn-primary text-xs sm:text-sm px-3 sm:px-4 py-2"
                  >
                    Get Started
                  </Link>
                </div>
              )}

              {/* Mobile hamburger button */}
              <button
                onClick={() => setMenuOpen(!menuOpen)}
                className="lg:hidden p-2 rounded-xl text-rentora-slate hover:bg-rentora-cloud"
                aria-label="Toggle Menu"
              >
                {menuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile dropdown menu */}
        {menuOpen && (
          <div className="lg:hidden bg-white border-b border-gray-100 px-4 pt-2 pb-4 space-y-2">
            <Link
              to="/marketplace"
              onClick={() => setMenuOpen(false)}
              className="block px-3 py-2 rounded-xl text-base font-medium text-rentora-midnight hover:bg-rentora-cloud"
            >
              Browse Marketplace
            </Link>
            <Link
              to="/orders"
              onClick={() => setMenuOpen(false)}
              className="block px-3 py-2 rounded-xl text-base font-medium text-rentora-midnight hover:bg-rentora-cloud"
            >
              My Rentals & Orders
            </Link>
            <Link
              to="/cart"
              onClick={() => setMenuOpen(false)}
              className="flex items-center gap-2 px-3 py-2 rounded-xl text-base font-medium text-rentora-midnight hover:bg-rentora-cloud"
            >
              <ShoppingCart className="w-4 h-4 text-rentora-slate" />
              <span>Rental Cart</span>
            </Link>
            <Link
              to="/kyc"
              onClick={() => setMenuOpen(false)}
              className="flex items-center gap-2 px-3 py-2 rounded-xl text-base font-medium text-rentora-midnight hover:bg-rentora-cloud"
            >
              <UserCheck className="w-4 h-4 text-rentora-indigo" />
              <span>KYC Identity Verification</span>
            </Link>
            <Link
              to="/wishlist"
              onClick={() => setMenuOpen(false)}
              className="flex items-center justify-between px-3 py-2 rounded-xl text-base font-medium text-rentora-midnight hover:bg-rentora-cloud"
            >
              <div className="flex items-center gap-2">
                <Heart className="w-4 h-4 text-rose-500" />
                <span>My Wishlist</span>
              </div>
              {wishlistIds.size > 0 && (
                <span className="px-2 py-0.5 rounded-full text-xs font-bold bg-rose-100 text-rose-600">
                  {wishlistIds.size}
                </span>
              )}
            </Link>
            <Link
              to="/lend-with-rentora"
              onClick={() => setMenuOpen(false)}
              className="block px-3 py-2 rounded-xl text-base font-medium text-rentora-indigo hover:bg-rentora-cloud font-semibold"
            >
              + Lend Gear & Earn
            </Link>
            <Link
              to="/help"
              onClick={() => setMenuOpen(false)}
              className="flex items-center gap-2 px-3 py-2 rounded-xl text-base font-medium text-rentora-midnight hover:bg-rentora-cloud"
            >
              <HelpCircle className="w-4 h-4 text-rentora-slate" />
              <span>Help Center & FAQ</span>
            </Link>
            {isAuthenticated ? (
              <>
                {isOwner && (
                  <Link
                    to="/owner/listings"
                    onClick={() => setMenuOpen(false)}
                    className="block px-3 py-2 rounded-xl text-base font-medium text-rentora-midnight hover:bg-rentora-cloud"
                  >
                    Owner Dashboard
                  </Link>
                )}
                {isAdmin && (
                  <Link
                    to="/admin/moderation"
                    onClick={() => setMenuOpen(false)}
                    className="block px-3 py-2 rounded-xl text-base font-medium text-rentora-coral hover:bg-rentora-cloud font-semibold"
                  >
                    🛡️ Admin Moderation Queue
                  </Link>
                )}
                <Link
                  to="/profile"
                  onClick={() => setMenuOpen(false)}
                  className="block px-3 py-2 rounded-xl text-base font-medium text-rentora-midnight hover:bg-rentora-cloud"
                >
                  My Profile & Settings
                </Link>
                <button
                  onClick={() => { handleLogout(); setMenuOpen(false); }}
                  className="w-full text-left px-3 py-2 rounded-xl text-base font-medium text-rentora-coral hover:bg-red-50 flex items-center gap-2"
                >
                  <LogOut className="w-5 h-5" />
                  Sign Out
                </button>
              </>
            ) : (
              <div className="pt-2 flex flex-col gap-2">
                <Link
                  to="/login"
                  onClick={() => setMenuOpen(false)}
                  className="w-full btn-secondary text-center"
                >
                  Sign In
                </Link>
                <Link
                  to="/register"
                  onClick={() => setMenuOpen(false)}
                  className="w-full btn-primary text-center"
                >
                  Get Started
                </Link>
              </div>
            )}
          </div>
        )}
      </header>

      {/* Global Search Overlay Modal (FR-27) */}
      <SearchOverlay 
        isOpen={isSearchOpen} 
        onClose={() => setIsSearchOpen(false)} 
      />
    </>
  );
};
