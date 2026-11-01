import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { ApiError } from '../types/auth';
import { Sparkles, AlertCircle, Loader2, UserCheck, ShieldCheck } from 'lucide-react';

export const LoginPage: React.FC = () => {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<ApiError | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError(null);

    try {
      await login(email, password);
      navigate('/profile');
    } catch (err: unknown) {
      setError(err as ApiError);
    } finally {
      setIsSubmitting(false);
    }
  };

  const fillDemoCredentials = (demoEmail: string, demoPass: string) => {
    setEmail(demoEmail);
    setPassword(demoPass);
    setError(null);
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4 py-12">
      <div className="max-w-md w-full space-y-6">
        
        {/* Header */}
        <div className="text-center space-y-2">
          <div className="w-12 h-12 rounded-2xl bg-rentora-indigo flex items-center justify-center text-white mx-auto shadow-md shadow-rentora-indigo/20">
            <Sparkles className="w-6 h-6 text-rentora-teal" />
          </div>
          <h2 className="text-3xl font-extrabold text-rentora-midnight tracking-tight">
            Sign in to Rentora
          </h2>
          <p className="text-sm text-rentora-slate">
            Enter your credentials or choose a demo persona below
          </p>
        </div>

        {/* Quick Demo Personas Box */}
        <div className="bg-white border border-rentora-lavender/40 rounded-card p-4 shadow-subtle space-y-3">
          <div className="text-xs uppercase font-bold text-rentora-indigo tracking-wider text-center">
            ⚡ Quick Demo Accounts
          </div>
          <div className="grid grid-cols-3 gap-2">
            <button
              type="button"
              onClick={() => fillDemoCredentials('renter@rentora.local', 'RentoraPass123!')}
              className="px-2 py-2 text-xs rounded-xl border border-gray-200 hover:border-rentora-indigo hover:bg-rentora-cloud font-medium text-rentora-midnight transition-colors flex flex-col items-center gap-1 min-h-[44px] justify-center"
            >
              <UserCheck className="w-4 h-4 text-rentora-indigo" />
              <span>Renter</span>
            </button>
            <button
              type="button"
              onClick={() => fillDemoCredentials('owner@rentora.local', 'RentoraPass123!')}
              className="px-2 py-2 text-xs rounded-xl border border-gray-200 hover:border-rentora-teal hover:bg-rentora-cloud font-medium text-rentora-midnight transition-colors flex flex-col items-center gap-1 min-h-[44px] justify-center"
            >
              <UserCheck className="w-4 h-4 text-rentora-teal" />
              <span>Owner</span>
            </button>
            <button
              type="button"
              onClick={() => fillDemoCredentials('admin@rentora.local', 'RentoraAdmin123!')}
              className="px-2 py-2 text-xs rounded-xl border border-gray-200 hover:border-rentora-coral hover:bg-rentora-cloud font-medium text-rentora-midnight transition-colors flex flex-col items-center gap-1 min-h-[44px] justify-center"
            >
              <ShieldCheck className="w-4 h-4 text-rentora-coral" />
              <span>Admin</span>
            </button>
          </div>
        </div>

        {/* Error Alert */}
        {error && (
          <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-rentora-coral text-sm flex items-start gap-3">
            <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
            <div className="space-y-1">
              <div className="font-semibold">{error.message || 'Authentication failed'}</div>
              {error.traceId && (
                <div className="text-xs text-rentora-slate">Trace ID: {error.traceId}</div>
              )}
            </div>
          </div>
        )}

        {/* Form */}
        <div className="card space-y-4">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-rentora-midnight uppercase tracking-wider mb-1.5">
                Email Address
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@example.com"
                className="input-field"
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="block text-xs font-semibold text-rentora-midnight uppercase tracking-wider">
                  Password
                </label>
              </div>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="input-field"
              />
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="btn-primary w-full py-3"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  <span>Signing In...</span>
                </>
              ) : (
                <span>Sign In</span>
              )}
            </button>
          </form>

          <div className="pt-2 text-center text-sm text-rentora-slate">
            Don't have an account?{' '}
            <Link to="/register" className="font-semibold text-rentora-indigo hover:underline">
              Create an account
            </Link>
          </div>
        </div>

      </div>
    </div>
  );
};
