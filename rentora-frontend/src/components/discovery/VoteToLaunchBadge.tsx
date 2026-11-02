import React, { useState, useEffect } from 'react';
import { Sparkles, Users, CheckCircle2, Loader2, ArrowRight } from 'lucide-react';
import { api } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { useLocationContext } from '../../context/LocationContext';
import { WaitlistStatus } from '../../types/slice_d';

interface VoteToLaunchBadgeProps {
  productId?: string;
  categorySlug?: string;
  targetGoal?: number;
  compact?: boolean;
}

export const VoteToLaunchBadge: React.FC<VoteToLaunchBadgeProps> = ({
  productId,
  categorySlug = 'electronics',
  targetGoal = 1000,
  compact = false,
}) => {
  const { user, isAuthenticated } = useAuth();
  const { selectedCity } = useLocationContext();

  const [status, setStatus] = useState<WaitlistStatus>({
    productId,
    city: selectedCity.name,
    voteCount: 362,
    targetGoal,
    userJoined: false,
  });
  const [loading, setLoading] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [email, setEmail] = useState(user?.email || '');
  const [phone, setPhone] = useState(user?.phone || '');

  useEffect(() => {
    let mounted = true;
    api.getWaitlistStatus(productId, selectedCity.name)
      .then((res: WaitlistStatus) => {
        if (mounted && res) {
          setStatus(res);
        }
      })
      .catch(() => {});
    return () => { mounted = false; };
  }, [productId, selectedCity.name]);

  const handleJoin = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (status.userJoined) return;

    if (!isAuthenticated && !email.trim()) {
      setShowModal(true);
      return;
    }

    setLoading(true);
    try {
      const res = await api.joinWaitlist({
        productId,
        categorySlug,
        city: selectedCity.name,
        email: email.trim() || user?.email,
        phone: phone.trim() || user?.phone,
      });
      setStatus({ ...res, userJoined: true });
      setShowModal(false);
    } catch {
      // Optimistic fallback
      setStatus(prev => ({
        ...prev,
        voteCount: prev.voteCount + 1,
        userJoined: true,
      }));
      setShowModal(false);
    } finally {
      setLoading(false);
    }
  };

  const progressPercent = Math.min(100, Math.round((status.voteCount / status.targetGoal) * 100));

  if (compact) {
    return (
      <div className="space-y-1.5 w-full">
        <div className="flex items-center justify-between text-[11px]">
          <span className="inline-flex items-center gap-1 font-bold text-rentora-teal bg-rentora-teal/10 px-2 py-0.5 rounded-full">
            <Sparkles className="w-3 h-3" />
            Vote to Launch
          </span>
          <span className="font-semibold text-rentora-slate">
            {status.voteCount}/{status.targetGoal} Joined
          </span>
        </div>
        <div className="w-full bg-gray-100 rounded-full h-1.5 overflow-hidden">
          <div
            className="bg-gradient-to-r from-rentora-teal to-rentora-indigo h-full rounded-full transition-all duration-500"
            style={{ width: `${progressPercent}%` }}
          />
        </div>
        <button
          type="button"
          onClick={() => handleJoin()}
          disabled={loading || status.userJoined}
          className={`w-full py-1.5 px-3 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-1.5 ${
            status.userJoined
              ? 'bg-emerald-50 text-emerald-700 border border-emerald-300'
              : 'bg-rentora-teal text-white hover:bg-rentora-teal/90 shadow-sm'
          }`}
        >
          {loading ? (
            <Loader2 className="w-3.5 h-3.5 animate-spin" />
          ) : status.userJoined ? (
            <>
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
              <span>Voted (We'll notify you!)</span>
            </>
          ) : (
            <>
              <Users className="w-3.5 h-3.5" />
              <span>Join Waitlist in {selectedCity.name}</span>
            </>
          )}
        </button>
      </div>
    );
  }

  return (
    <div className="p-4 rounded-2xl bg-gradient-to-br from-rentora-teal/10 via-rentora-indigo/5 to-white border border-rentora-teal/20 space-y-3">
      <div className="flex items-center justify-between">
        <span className="inline-flex items-center gap-1 text-xs font-bold text-rentora-teal bg-white px-2.5 py-1 rounded-full border border-rentora-teal/20 shadow-2xs">
          <Sparkles className="w-3.5 h-3.5" />
          <span>Vote to Launch</span>
        </span>
        <span className="text-[11px] font-semibold text-rentora-slate">
          Launching in {selectedCity.name}
        </span>
      </div>

      <div className="space-y-1">
        <div className="flex justify-between text-xs font-bold text-rentora-midnight">
          <span>{status.voteCount} community votes</span>
          <span className="text-rentora-slate font-medium">Goal: {status.targetGoal}</span>
        </div>
        <div className="w-full bg-gray-200/80 rounded-full h-2 overflow-hidden">
          <div
            className="bg-gradient-to-r from-rentora-teal to-rentora-indigo h-full rounded-full transition-all duration-700"
            style={{ width: `${progressPercent}%` }}
          />
        </div>
        <p className="text-[10px] text-rentora-slate pt-0.5">
          Launching at 1,000 votes. Join the waitlist to receive priority access and 20% off your first rental.
        </p>
      </div>

      <button
        type="button"
        onClick={() => handleJoin()}
        disabled={loading || status.userJoined}
        className={`w-full py-2.5 px-4 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 ${
          status.userJoined
            ? 'bg-emerald-50 text-emerald-700 border border-emerald-300'
            : 'btn-primary shadow-sm'
        }`}
      >
        {loading ? (
          <Loader2 className="w-4 h-4 animate-spin" />
        ) : status.userJoined ? (
          <>
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
            <span>You're on the priority waitlist!</span>
          </>
        ) : (
          <>
            <span>Join Waitlist & Vote to Launch</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </>
        )}
      </button>

      {/* Guest Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-sm w-full p-5 space-y-4 shadow-elevated">
            <h3 className="text-base font-bold text-rentora-midnight">Join the Waitlist</h3>
            <p className="text-xs text-rentora-slate">
              Enter your email to vote for this item to launch in {selectedCity.name} and receive priority notification.
            </p>
            <form onSubmit={handleJoin} className="space-y-3">
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your email"
                className="w-full text-xs border border-gray-200 rounded-xl px-3 py-2.5 text-rentora-midnight focus:outline-none focus:border-rentora-indigo"
              />
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="Mobile number (optional)"
                className="w-full text-xs border border-gray-200 rounded-xl px-3 py-2.5 text-rentora-midnight focus:outline-none focus:border-rentora-indigo"
              />
              <div className="flex gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="btn-secondary flex-1 text-xs py-2"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="btn-primary flex-1 text-xs py-2 font-bold"
                >
                  {loading ? 'Submitting...' : 'Vote & Join'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
