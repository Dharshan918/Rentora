import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Home, Compass, PlusCircle, Package } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export const BottomNav: React.FC = () => {
  const location = useLocation();
  const { isAuthenticated } = useAuth();

  const navItems = [
    { label: 'Home', path: '/', icon: Home },
    { label: 'Rent', path: '/marketplace', icon: Compass },
    { label: 'Lend', path: '/listings/new', icon: PlusCircle, isHighlight: true },
    { label: 'My Rentals', path: isAuthenticated ? '/orders' : '/login', icon: Package },
  ];

  return (
    <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-white/95 backdrop-blur-md border-t border-gray-100 z-40 py-1.5 px-4 flex justify-around items-center shadow-lg">
      {navItems.map((item) => {
        const Icon = item.icon;
        const isActive = location.pathname === item.path;

        return (
          <Link
            key={item.label}
            to={item.path}
            className={`flex flex-col items-center gap-0.5 min-w-[60px] min-h-[44px] justify-center transition-colors ${
              item.isHighlight 
                ? 'text-rentora-indigo' 
                : isActive 
                ? 'text-rentora-indigo font-bold' 
                : 'text-rentora-slate hover:text-rentora-midnight'
            }`}
          >
            <div className={item.isHighlight ? 'w-8 h-8 rounded-full bg-rentora-indigo/10 flex items-center justify-center' : ''}>
              <Icon className={`w-5 h-5 ${isActive ? 'stroke-[2.5]' : 'stroke-2'}`} />
            </div>
            <span className="text-[10px] tracking-tight">{item.label}</span>
          </Link>
        );
      })}
    </nav>
  );
};
