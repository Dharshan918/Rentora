import React from 'react';
import { Sparkles, Shield, HeartHandshake, Leaf } from 'lucide-react';

export const Footer: React.FC = () => {
  return (
    <footer className="bg-rentora-midnight text-white pt-12 pb-20 md:pb-12 border-t border-gray-800 mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
          
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-rentora-indigo flex items-center justify-center text-white">
                <Sparkles className="w-4 h-4 text-rentora-teal" />
              </div>
              <span className="text-xl font-bold tracking-tight">Rentora</span>
            </div>
            <p className="text-sm text-rentora-slate">
              Next-generation AI-powered peer-to-peer rental marketplace. Access what you need, earn from what you own.
            </p>
          </div>

          <div>
            <h4 className="text-sm font-semibold text-white uppercase tracking-wider mb-4">Core Guarantees</h4>
            <ul className="space-y-2 text-sm text-rentora-slate">
              <li className="flex items-center gap-2">
                <Shield className="w-4 h-4 text-rentora-teal" />
                <span>Verified Users & Payments</span>
              </li>
              <li className="flex items-center gap-2">
                <HeartHandshake className="w-4 h-4 text-rentora-teal" />
                <span>Security Deposit Protection</span>
              </li>
              <li className="flex items-center gap-2">
                <Leaf className="w-4 h-4 text-rentora-teal" />
                <span>Sustainable Sharing Economy</span>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="text-sm font-semibold text-white uppercase tracking-wider mb-4">Categories</h4>
            <ul className="space-y-2 text-sm text-rentora-slate">
              <li>Electronics & Gadgets</li>
              <li>Photography & Cameras</li>
              <li>Power Tools & Equipment</li>
              <li>Sports & Outdoor Adventure</li>
            </ul>
          </div>

          <div>
            <h4 className="text-sm font-semibold text-white uppercase tracking-wider mb-4">Project Info</h4>
            <p className="text-sm text-rentora-slate mb-2">
              Final-year B.E. CSE Project. Built with React, Spring Boot 3, FastAPI, and PostgreSQL.
            </p>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium bg-rentora-indigo/20 text-rentora-lavender border border-rentora-indigo/30">
              <span className="w-1.5 h-1.5 rounded-full bg-rentora-teal animate-pulse"></span>
              Phase 1: Foundation & Identity Active
            </div>
          </div>
        </div>

        <div className="pt-8 border-t border-gray-800 flex flex-col md:flex-row justify-between items-center text-xs text-rentora-slate gap-4">
          <p>© 2026 Rentora Marketplace. All rights reserved.</p>
          <div className="flex gap-6">
            <span>Terms of Service</span>
            <span>Privacy Policy</span>
            <span>Community Guidelines</span>
          </div>
        </div>
      </div>
    </footer>
  );
};
