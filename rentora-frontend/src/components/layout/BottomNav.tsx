import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Compass, Calendar, MessageSquare, User } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export const BottomNav: React.FC = () => {
  const location = useLocation();
  const { isAuthenticated } = useAuth();

  const navItems = [
    { label: 'Explore', path: '/', icon: Compass },
    { label: 'Bookings', path: isAuthenticated ? '/bookings' : '/login', icon: Calendar },
    { label: 'Messages', path: isAuthenticated ? '/messages' : '/login', icon: MessageSquare },
    { label: 'Profile', path: isAuthenticated ? '/profile' : '/login', icon: User },
  ];

  return (
    <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-white/95 backdrop-blur-md border-t border-gray-100 z-40 py-2 px-6 flex justify-around items-center shadow-lg">
      {navItems.map((item) => {
        const Icon = item.icon;
        const isActive = location.pathname === item.path;

        return (
          <Link
            key={item.label}
            to={item.path}
            className={`flex flex-col items-center gap-1 min-w-[50px] min-h-[44px] justify-center transition-colors ${
              isActive ? 'text-rentora-indigo font-semibold' : 'text-rentora-slate hover:text-rentora-midnight'
            }`}
          >
            <Icon className={`w-5 h-5 ${isActive ? 'stroke-[2.5]' : 'stroke-2'}`} />
            <span className="text-[11px]">{item.label}</span>
          </Link>
        );
      })}
    </nav>
  );
};
