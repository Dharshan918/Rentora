import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { ApiError } from '../types/auth';
import { Sparkles, AlertCircle, Loader2, CheckCircle2 } from 'lucide-react';

export const RegisterPage: React.FC = () => {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [phone, setPhone] = useState('');
  const [role, setRole] = useState<'BOTH' | 'RENTER' | 'OWNER'>('BOTH');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<ApiError | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError(null);

    try {
      const selectedRole = role === 'BOTH' ? 'ROLE_RENTER,ROLE_OWNER' : role === 'RENTER' ? 'ROLE_RENTER' : 'ROLE_OWNER';
      await register(name, email, password, phone, selectedRole);
      navigate('/profile');
    } catch (err: unknown) {
      setError(err as ApiError);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-[85vh] flex items-center justify-center px-4 py-12">
      <div className="max-w-md w-full space-y-6">
        
        {/* Header */}
        <div className="text-center space-y-2">
          <div className="w-12 h-12 rounded-2xl bg-rentora-indigo flex items-center justify-center text-white mx-auto shadow-md shadow-rentora-indigo/20">
            <Sparkles className="w-6 h-6 text-rentora-teal" />
          </div>
          <h2 className="text-3xl font-extrabold text-rentora-midnight tracking-tight">
            Create your Rentora account
          </h2>
          <p className="text-sm text-rentora-slate">
            Join the peer-to-peer rental network today
          </p>
        </div>

        {/* Error Alert */}
        {error && (
          <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-rentora-coral text-sm flex items-start gap-3">
            <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
            <div className="space-y-1">
              <div className="font-semibold">{error.message || 'Registration failed'}</div>
              {error.fieldErrors && error.fieldErrors.length > 0 && (
                <ul className="list-disc list-inside text-xs space-y-0.5 pt-1">
                  {error.fieldErrors.map((fe, idx) => (
                    <li key={idx}><strong>{fe.field}:</strong> {fe.message}</li>
                  ))}
                </ul>
              )}
              {error.traceId && (
                <div className="text-xs text-rentora-slate">Trace ID: {error.traceId}</div>
              )}
            </div>
          </div>
        )}

        {/* Registration Card */}
        <div className="card space-y-4">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-rentora-midnight uppercase tracking-wider mb-1.5">
                Full Name
              </label>
              <input
                type="text"
                required
                minLength={2}
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Ananya Roy"
                className="input-field"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-rentora-midnight uppercase tracking-wider mb-1.5">
                Email Address
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="ananya@example.com"
                className="input-field"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-rentora-midnight uppercase tracking-wider mb-1.5">
                Password (min. 8 characters)
              </label>
              <input
                type="password"
                required
                minLength={8}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="input-field"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-rentora-midnight uppercase tracking-wider mb-1.5">
                Phone Number (Optional)
              </label>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+91 98765 43210"
                className="input-field"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-rentora-midnight uppercase tracking-wider mb-1.5">
                Primary Goal
              </label>
              <div className="grid grid-cols-3 gap-2">
                {[
                  { id: 'BOTH', label: 'Rent & Lend' },
                  { id: 'RENTER', label: 'Rent Only' },
                  { id: 'OWNER', label: 'Lend Only' },
                ].map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setRole(opt.id as any)}
                    className={`px-3 py-2 text-xs font-semibold rounded-xl border transition-all min-h-[44px] flex items-center justify-center gap-1.5 ${
                      role === opt.id
                        ? 'border-rentora-indigo bg-rentora-indigo/10 text-rentora-indigo'
                        : 'border-gray-200 bg-white text-rentora-midnight hover:bg-rentora-cloud'
                    }`}
                  >
                    {role === opt.id && <CheckCircle2 className="w-3.5 h-3.5 text-rentora-indigo" />}
                    <span>{opt.label}</span>
                  </button>
                ))}
              </div>
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="btn-primary w-full py-3 mt-2"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  <span>Creating Account...</span>
                </>
              ) : (
                <span>Create Account</span>
              )}
            </button>
          </form>

          <div className="pt-2 text-center text-sm text-rentora-slate">
            Already have an account?{' '}
            <Link to="/login" className="font-semibold text-rentora-indigo hover:underline">
              Sign In
            </Link>
          </div>
        </div>

      </div>
    </div>
  );
};
