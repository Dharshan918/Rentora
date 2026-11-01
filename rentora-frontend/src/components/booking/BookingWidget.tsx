import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ProductDetail } from '../../types/product';
import { PriceQuote } from '../../types/booking';
import { api } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { 
  ShieldCheck, 
  AlertCircle, 
  Loader2, 
  CheckCircle2, 
  ArrowRight,
  Info
} from 'lucide-react';

interface BookingWidgetProps {
  product: ProductDetail;
}

export const BookingWidget: React.FC<BookingWidgetProps> = ({ product }) => {
  const { isAuthenticated, user } = useAuth();
  const navigate = useNavigate();

  // Tomorrow as default start, +3 days as default end
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  const defaultStart = tomorrow.toISOString().split('T')[0];

  const inThreeDays = new Date();
  inThreeDays.setDate(inThreeDays.getDate() + 4);
  const defaultEnd = inThreeDays.toISOString().split('T')[0];

  const [startDate, setStartDate] = useState(defaultStart);
  const [endDate, setEndDate] = useState(defaultEnd);
  const [quote, setQuote] = useState<PriceQuote | null>(null);
  const [calculating, setCalculating] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successBookingId, setSuccessBookingId] = useState<string | null>(null);

  const isOwner = user?.userId === product.owner.ownerId;

  useEffect(() => {
    if (!startDate || !endDate || startDate >= endDate) {
      setQuote(null);
      return;
    }

    setCalculating(true);
    setError(null);

    const timer = setTimeout(() => {
      api.getQuote(product.productId, startDate, endDate)
        .then((q) => {
          setQuote(q);
        })
        .catch((err) => {
          setError(err.message || 'Unable to calculate price for selected dates');
          setQuote(null);
        })
        .finally(() => setCalculating(false));
    }, 250);

    return () => clearTimeout(timer);
  }, [product.productId, startDate, endDate]);

  const handleBookNow = async () => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    if (isOwner) {
      setError("You cannot rent your own listing");
      return;
    }
    if (!startDate || !endDate || startDate >= endDate) {
      setError("Please pick valid rental start and end dates");
      return;
    }

    setSubmitting(true);
    setError(null);

    try {
      const booking = await api.createBooking(product.productId, startDate, endDate);
      setSuccessBookingId(booking.bookingId);
    } catch (err: any) {
      setError(err.message || 'Booking conflict: dates are unavailable');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="card space-y-6 sticky top-24 border-rentora-indigo/20 shadow-elevated">
      
      {/* Price Header */}
      <div className="flex items-baseline justify-between border-b border-gray-100 pb-4">
        <div>
          <span className="text-3xl font-extrabold text-rentora-midnight">
            ₹{product.dailyPrice.toLocaleString('en-IN')}
          </span>
          <span className="text-xs font-semibold text-rentora-slate ml-1">/ day</span>
        </div>
        <div className="flex items-center gap-1.5 text-xs text-rentora-teal font-bold bg-rentora-teal/10 px-2.5 py-1 rounded-full">
          <ShieldCheck className="w-3.5 h-3.5" />
          <span>Security Guaranteed</span>
        </div>
      </div>

      {/* Date Pickers */}
      <div className="space-y-3">
        <label className="text-xs font-bold uppercase tracking-wider text-rentora-slate block">
          Rental Duration
        </label>
        <div className="grid grid-cols-2 gap-2">
          <div className="border border-gray-200 rounded-xl p-2.5 focus-within:border-rentora-indigo bg-rentora-cloud/40 transition-colors">
            <span className="block text-[10px] uppercase font-bold text-rentora-slate">Start Date</span>
            <input
              type="date"
              value={startDate}
              min={new Date().toISOString().split('T')[0]}
              onChange={(e) => setStartDate(e.target.value)}
              className="w-full bg-transparent text-xs font-semibold text-rentora-midnight focus:outline-none mt-0.5"
            />
          </div>
          <div className="border border-gray-200 rounded-xl p-2.5 focus-within:border-rentora-indigo bg-rentora-cloud/40 transition-colors">
            <span className="block text-[10px] uppercase font-bold text-rentora-slate">End Date</span>
            <input
              type="date"
              value={endDate}
              min={startDate || new Date().toISOString().split('T')[0]}
              onChange={(e) => setEndDate(e.target.value)}
              className="w-full bg-transparent text-xs font-semibold text-rentora-midnight focus:outline-none mt-0.5"
            />
          </div>
        </div>
      </div>

      {/* Error Banner */}
      {error && (
        <div className="p-3 rounded-xl bg-rentora-coral/10 border border-rentora-coral/20 text-xs text-rentora-coral flex items-start gap-2">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      {/* Success Modal / State */}
      {successBookingId ? (
        <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 space-y-3 animate-in fade-in">
          <div className="flex items-center gap-2 text-emerald-800 font-bold text-sm">
            <CheckCircle2 className="w-5 h-5 text-emerald-600" />
            <span>Booking Request Submitted!</span>
          </div>
          <p className="text-xs text-emerald-700 leading-relaxed">
            Your rental hold has been created. The owner will review your request, after which you can complete the secure payment hold.
          </p>
          <div className="pt-2 flex flex-col gap-2">
            <button
              onClick={() => navigate('/bookings')}
              className="btn-primary w-full text-xs py-2.5 flex items-center justify-center gap-1.5"
            >
              <span>View My Bookings</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => setSuccessBookingId(null)}
              className="text-xs text-rentora-slate hover:text-rentora-midnight text-center py-1"
            >
              Book different dates
            </button>
          </div>
        </div>
      ) : (
        <>
          {/* Price Breakdown Calculation */}
          {calculating ? (
            <div className="py-6 flex flex-col items-center justify-center gap-2 text-rentora-slate text-xs">
              <Loader2 className="w-5 h-5 animate-spin text-rentora-indigo" />
              <span>Calculating transparent quote...</span>
            </div>
          ) : quote ? (
            <div className="space-y-2.5 pt-2 border-t border-gray-100 text-xs">
              <div className="flex justify-between text-rentora-slate">
                <span>₹{quote.dailyPrice.toLocaleString('en-IN')} × {quote.rentalDays} {quote.rentalDays === 1 ? 'day' : 'days'}</span>
                <span className="font-medium text-rentora-midnight">₹{quote.rentalAmount.toLocaleString('en-IN')}</span>
              </div>
              <div className="flex justify-between text-rentora-slate">
                <span className="flex items-center gap-1">
                  Refundable Deposit
                  <span title="Returned upon safe item return">
                    <Info className="w-3 h-3 text-rentora-slate/70" />
                  </span>
                </span>
                <span className="font-medium text-rentora-midnight">₹{quote.deposit.toLocaleString('en-IN')}</span>
              </div>
              <div className="flex justify-between text-rentora-slate">
                <span>Platform Service Fee (10%)</span>
                <span className="font-medium text-rentora-midnight">₹{quote.platformFee.toLocaleString('en-IN')}</span>
              </div>
              <div className="flex justify-between text-rentora-slate">
                <span>GST / Tax (18%)</span>
                <span className="font-medium text-rentora-midnight">₹{quote.tax.toLocaleString('en-IN')}</span>
              </div>

              <div className="border-t border-gray-200 pt-3 flex justify-between items-baseline font-bold">
                <span className="text-sm text-rentora-midnight">Total Estimated</span>
                <span className="text-xl text-rentora-indigo">₹{quote.total.toLocaleString('en-IN')}</span>
              </div>
              <p className="text-[10px] text-rentora-slate text-center pt-1">
                Security deposit of ₹{quote.deposit.toLocaleString('en-IN')} is refunded upon return.
              </p>
            </div>
          ) : null}

          {/* Action Button */}
          <div className="pt-2">
            {isOwner ? (
              <button disabled className="btn-secondary w-full opacity-60 cursor-not-allowed text-xs">
                You own this item
              </button>
            ) : (
              <button
                onClick={handleBookNow}
                disabled={submitting || calculating || !quote}
                className="btn-primary w-full text-sm py-3.5 font-bold shadow-lg shadow-rentora-indigo/25 flex items-center justify-center gap-2"
              >
                {submitting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Reserving Hold...</span>
                  </>
                ) : (
                  <>
                    <span>Request Rental</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            )}
            <p className="text-[11px] text-rentora-slate text-center mt-2.5">
              You won't be charged until the owner approves.
            </p>
          </div>
        </>
      )}

    </div>
  );
};
