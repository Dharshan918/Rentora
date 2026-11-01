import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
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
  Calendar
} from 'lucide-react';

export const Navbar: React.FC = () => {
  const { user, profile, isAuthenticated, activeRole, setActiveRole, logout } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  const [roleDropdownOpen, setRoleDropdownOpen] = useState(false);
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const isOwner = profile?.roles.some(r => r.includes('OWNER'));
  const isAdmin = profile?.roles.some(r => r.includes('ADMIN'));

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-gray-100 shadow-sm transition-all">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          
          {/* Logo & Brand */}
          <div className="flex items-center gap-8">
            <Link to="/" className="flex items-center gap-2 group">
              <div className="w-10 h-10 rounded-xl bg-rentora-indigo flex items-center justify-center text-white shadow-md shadow-rentora-indigo/20 group-hover:scale-105 transition-transform">
                <Sparkles className="w-5 h-5 text-rentora-teal" />
              </div>
              <div className="flex flex-col">
                <span className="text-xl font-bold tracking-tight text-rentora-midnight font-sans">
                  Rent<span className="text-rentora-indigo">ora</span>
                </span>
                <span className="text-[10px] uppercase tracking-wider font-semibold text-rentora-slate -mt-1">
                  P2P Rentals
                </span>
              </div>
            </Link>

            {/* Desktop Navigation Links */}
            <nav className="hidden md:flex items-center gap-6">
              <Link to="/marketplace" className="text-sm font-medium text-rentora-midnight hover:text-rentora-indigo transition-colors flex items-center gap-1.5">
                <Compass className="w-4 h-4 text-rentora-slate" />
                Browse Market
              </Link>
              {isAuthenticated && (
                <Link to="/bookings" className="text-sm font-medium text-rentora-midnight hover:text-rentora-indigo transition-colors flex items-center gap-1.5">
                  <Calendar className="w-4 h-4 text-rentora-slate" />
                  My Bookings
                </Link>
              )}
              {isAuthenticated && isOwner && (
                <>
                  <Link to="/owner/listings" className="text-sm font-medium text-rentora-midnight hover:text-rentora-indigo transition-colors flex items-center gap-1.5">
                    <Package className="w-4 h-4 text-rentora-slate" />
                    My Listings
                  </Link>
                  <Link to="/listings/new" className="text-sm font-medium text-rentora-indigo hover:text-rentora-midnight transition-colors flex items-center gap-1.5 font-semibold">
                    <PlusCircle className="w-4 h-4 text-rentora-teal" />
                    List an Item
                  </Link>
                </>
              )}
              {isAuthenticated && isAdmin && (
                <Link to="/admin/moderation" className="text-sm font-medium text-rentora-coral hover:text-rentora-midnight transition-colors flex items-center gap-1.5 font-semibold">
                  <ShieldCheck className="w-4 h-4 text-rentora-coral" />
                  Moderation Queue
                </Link>
              )}
            </nav>
          </div>

          {/* Right Section: Role Switcher & Auth */}
          <div className="flex items-center gap-4">
            
            {isAuthenticated ? (
              <div className="flex items-center gap-3">
                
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

                {/* Profile Link */}
                <Link
                  to="/profile"
                  className="flex items-center gap-2 px-3 py-1.5 rounded-xl border border-gray-200 hover:border-rentora-lavender bg-white transition-all text-sm font-medium text-rentora-midnight"
                >
                  <div className="w-7 h-7 rounded-full bg-rentora-lavender/30 flex items-center justify-center text-rentora-indigo font-bold text-xs">
                    {user?.name ? user.name.charAt(0).toUpperCase() : 'U'}
                  </div>
                  <span className="hidden md:inline max-w-[120px] truncate">{user?.name}</span>
                </Link>

                {/* Logout Button */}
                <button
                  onClick={handleLogout}
                  title="Sign out"
                  className="p-2 rounded-xl text-rentora-slate hover:text-rentora-coral hover:bg-rentora-cloud transition-colors"
                >
                  <LogOut className="w-5 h-5" />
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-3">
                <Link
                  to="/login"
                  className="text-sm font-semibold text-rentora-midnight hover:text-rentora-indigo px-4 py-2 rounded-xl hover:bg-rentora-cloud transition-colors min-h-[44px] flex items-center"
                >
                  Sign In
                </Link>
                <Link
                  to="/register"
                  className="btn-primary text-sm px-4 py-2"
                >
                  Get Started
                </Link>
              </div>
            )}

            {/* Mobile hamburger button */}
            <button
              onClick={() => setMenuOpen(!menuOpen)}
              className="md:hidden p-2 rounded-xl text-rentora-slate hover:bg-rentora-cloud"
              aria-label="Toggle Menu"
            >
              {menuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile dropdown menu */}
      {menuOpen && (
        <div className="md:hidden bg-white border-b border-gray-100 px-4 pt-2 pb-4 space-y-2">
          <Link
            to="/marketplace"
            onClick={() => setMenuOpen(false)}
            className="block px-3 py-2 rounded-xl text-base font-medium text-rentora-midnight hover:bg-rentora-cloud"
          >
            Browse Marketplace
          </Link>
          {isAuthenticated ? (
            <>
              {isOwner && (
                <>
                  <Link
                    to="/owner/listings"
                    onClick={() => setMenuOpen(false)}
                    className="block px-3 py-2 rounded-xl text-base font-medium text-rentora-midnight hover:bg-rentora-cloud"
                  >
                    My Listings Dashboard
                  </Link>
                  <Link
                    to="/listings/new"
                    onClick={() => setMenuOpen(false)}
                    className="block px-3 py-2 rounded-xl text-base font-medium text-rentora-indigo hover:bg-rentora-cloud font-semibold"
                  >
                    + Create New Listing
                  </Link>
                </>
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
                to="/bookings"
                onClick={() => setMenuOpen(false)}
                className="block px-3 py-2 rounded-xl text-base font-medium text-rentora-midnight hover:bg-rentora-cloud"
              >
                My Bookings & Reservations
              </Link>
              <Link
                to="/profile"
                onClick={() => setMenuOpen(false)}
                className="block px-3 py-2 rounded-xl text-base font-medium text-rentora-midnight hover:bg-rentora-cloud"
              >
                My Profile & Addresses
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
  );
};
