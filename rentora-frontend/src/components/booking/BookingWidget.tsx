import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ProductDetail, AvailabilityRange } from '../../types/product';
import { PriceQuote } from '../../types/booking';
import { ProductVariant, ProductPricingTier } from '../../types/cart';
import { api } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { RentalDatePickerModal } from './RentalDatePickerModal';
import { 
  ShieldCheck, 
  AlertCircle, 
  Loader2, 
  CheckCircle2, 
  ArrowRight,
  Info,
  Calendar,
  ShoppingCart,
  Sparkles,
  Layers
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
  const [variants, setVariants] = useState<ProductVariant[]>([]);
  const [selectedVariantId, setSelectedVariantId] = useState<string | undefined>(undefined);
  const [pricingTiers, setPricingTiers] = useState<ProductPricingTier[]>([]);
  const [availability, setAvailability] = useState<AvailabilityRange[]>([]);
  const [damageProtection, setDamageProtection] = useState(false);

  const [quote, setQuote] = useState<PriceQuote | null>(null);
  const [calculating, setCalculating] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [addingToCart, setAddingToCart] = useState(false);
  const [addedToCart, setAddedToCart] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successBookingId, setSuccessBookingId] = useState<string | null>(null);
  const [isDatePickerOpen, setIsDatePickerOpen] = useState(false);

  const isOwner = user?.userId === product.owner.ownerId;

  // Load variants, tiers, and availability
  useEffect(() => {
    let mounted = true;
    api.getProductVariants(product.productId)
      .then(vars => {
        if (mounted && vars && vars.length > 0) {
          setVariants(vars);
          setSelectedVariantId(vars[0].variantId);
        }
      })
      .catch(() => {});

    api.getProductPricingTiers(product.productId)
      .then(tiers => {
        if (mounted && tiers) setPricingTiers(tiers);
      })
      .catch(() => {});

    api.getAvailability(product.productId)
      .then(ranges => {
        if (mounted && ranges) setAvailability(ranges);
      })
      .catch(() => {});

    return () => { mounted = false; };
  }, [product.productId]);

  // Calculate quote dynamically on any parameter change
  useEffect(() => {
    if (!startDate || !endDate || startDate >= endDate) {
      setQuote(null);
      return;
    }

    setCalculating(true);
    setError(null);

    const timer = setTimeout(() => {
      api.getQuote(product.productId, startDate, endDate, selectedVariantId, damageProtection)
        .then((q) => {
          setQuote(q);
        })
        .catch((err) => {
          setError(err.message || 'Unable to calculate price for selected dates');
          setQuote(null);
        })
        .finally(() => setCalculating(false));
    }, 200);

    return () => clearTimeout(timer);
  }, [product.productId, startDate, endDate, selectedVariantId, damageProtection]);

  // Quick tenure helper
  const handleQuickTenure = (days: number) => {
    const start = new Date();
    start.setDate(start.getDate() + 1);
    const end = new Date(start);
    end.setDate(end.getDate() + days);
    setStartDate(start.toISOString().split('T')[0]);
    setEndDate(end.toISOString().split('T')[0]);
  };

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

  const handleAddToCart = async () => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    if (isOwner) {
      setError("You cannot add your own listing to cart");
      return;
    }
    if (!startDate || !endDate || startDate >= endDate) {
      setError("Please select valid rental dates first");
      return;
    }

    setAddingToCart(true);
    setError(null);

    try {
      await api.addToCart({
        productId: product.productId,
        variantId: selectedVariantId,
        startDate,
        endDate,
        damageProtection,
      });
      setAddedToCart(true);
      setTimeout(() => {
        navigate('/cart');
      }, 600);
    } catch (err: any) {
      setError(err.message || 'Failed to add item to cart');
    } finally {
      setAddingToCart(false);
    }
  };

  // Active pricing display
  const activeVariant = variants.find(v => v.variantId === selectedVariantId);
  const displayDailyPrice = activeVariant ? activeVariant.dailyPrice : product.dailyPrice;

  return (
    <div className="card space-y-5 sticky top-24 border-rentora-indigo/20 shadow-elevated bg-white">
      
      {/* Price Header */}
      <div className="flex items-baseline justify-between border-b border-gray-100 pb-3">
        <div>
          <div className="flex items-baseline gap-1.5">
            <span className="text-3xl font-extrabold text-rentora-midnight">
              ₹{displayDailyPrice.toLocaleString('en-IN')}
            </span>
            <span className="text-xs font-semibold text-rentora-slate">/ day</span>
          </div>
          <span className="text-[10px] text-emerald-600 font-semibold flex items-center gap-1 mt-0.5">
            <Sparkles className="w-3 h-3" />
            Inclusive of all taxes & insurance option
          </span>
        </div>
        <div className="flex items-center gap-1 text-[11px] text-rentora-teal font-bold bg-rentora-teal/10 px-2.5 py-1 rounded-full">
          <ShieldCheck className="w-3.5 h-3.5" />
          <span>Security Hold</span>
        </div>
      </div>

      {/* Variants / Bundles Selection (FR-30) */}
      {variants.length > 0 && (
        <div className="space-y-2">
          <label className="text-xs font-bold uppercase tracking-wider text-rentora-slate flex items-center gap-1">
            <Layers className="w-3.5 h-3.5 text-rentora-indigo" />
            <span>Select Bundle / Variant</span>
          </label>
          <div className="grid grid-cols-1 gap-2">
            {variants.map((v) => {
              const isSelected = selectedVariantId === v.variantId;
              return (
                <button
                  key={v.variantId}
                  type="button"
                  onClick={() => setSelectedVariantId(v.variantId)}
                  className={`flex items-center justify-between p-2.5 rounded-xl border text-left transition-all ${
                    isSelected
                      ? 'border-rentora-indigo bg-rentora-indigo/5 ring-1 ring-rentora-indigo'
                      : 'border-gray-200 hover:border-gray-300 bg-white'
                  }`}
                >
                  <div>
                    <p className={`text-xs font-bold ${isSelected ? 'text-rentora-indigo' : 'text-rentora-midnight'}`}>
                      {v.variantName}
                    </p>
                    {v.description && (
                      <p className="text-[10px] text-rentora-slate">{v.description}</p>
                    )}
                  </div>
                  <div className="text-right">
                    <span className="text-xs font-extrabold text-rentora-midnight">
                      ₹{v.dailyPrice}/day
                    </span>
                    <span className="block text-[9px] text-rentora-slate">
                      Deposit: ₹{v.deposit}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Quick Tenure Selection (FR-30) */}
      <div className="space-y-1.5">
        <div className="flex items-center justify-between">
          <label className="text-xs font-bold uppercase tracking-wider text-rentora-slate">
            Tenure / Duration
          </label>
          <span className="text-[11px] text-rentora-indigo font-semibold">
            Longer = Cheaper
          </span>
        </div>
        <div className="grid grid-cols-3 gap-2">
          <button
            type="button"
            onClick={() => handleQuickTenure(3)}
            className="py-1.5 px-2 border border-gray-200 hover:border-rentora-indigo rounded-lg text-center transition-all bg-rentora-cloud/30 hover:bg-white"
          >
            <span className="block text-xs font-bold text-rentora-midnight">3 Days</span>
            <span className="text-[10px] text-rentora-slate">Standard</span>
          </button>
          <button
            type="button"
            onClick={() => handleQuickTenure(7)}
            className="py-1.5 px-2 border border-rentora-teal/40 hover:border-rentora-teal rounded-lg text-center transition-all bg-rentora-teal/5 hover:bg-rentora-teal/10"
          >
            <span className="block text-xs font-bold text-rentora-teal">7+ Days</span>
            <span className="text-[10px] font-bold text-emerald-600">8% OFF</span>
          </button>
          <button
            type="button"
            onClick={() => handleQuickTenure(30)}
            className="py-1.5 px-2 border border-rentora-indigo/40 hover:border-rentora-indigo rounded-lg text-center transition-all bg-rentora-indigo/5 hover:bg-rentora-indigo/10"
          >
            <span className="block text-xs font-bold text-rentora-indigo">30+ Days</span>
            <span className="text-[10px] font-bold text-rentora-indigo">15% OFF</span>
          </button>
        </div>

        {pricingTiers.length > 0 && (
          <div className="flex flex-wrap gap-1.5 pt-1">
            {pricingTiers.map((t) => (
              <span key={t.tierId} className="text-[10px] bg-emerald-50 text-emerald-700 px-2 py-0.5 rounded-md font-semibold border border-emerald-200">
                {t.tierLabel}: {t.discountPercentage}% OFF
              </span>
            ))}
          </div>
        )}
      </div>

      {/* Rental Date Picker Trigger Button (FR-29) */}
      <div className="space-y-1.5">
        <label className="text-xs font-bold uppercase tracking-wider text-rentora-slate block">
          Rental Dates
        </label>
        <button
          type="button"
          onClick={() => setIsDatePickerOpen(true)}
          className="w-full flex items-center justify-between p-3 rounded-xl border border-gray-200 hover:border-rentora-indigo bg-rentora-cloud/40 hover:bg-white transition-all text-left group"
        >
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-rentora-indigo/10 flex items-center justify-center text-rentora-indigo group-hover:scale-105 transition-transform">
              <Calendar className="w-4 h-4" />
            </div>
            <div>
              <span className="block text-xs font-bold text-rentora-midnight">
                {startDate} → {endDate}
              </span>
              <span className="text-[10px] text-rentora-slate">
                Click to open calendar & view availability
              </span>
            </div>
          </div>
          <span className="text-xs font-bold text-rentora-indigo hover:underline">
            Change
          </span>
        </button>
      </div>

      {/* Date Picker Modal */}
      <RentalDatePickerModal
        isOpen={isDatePickerOpen}
        onClose={() => setIsDatePickerOpen(false)}
        startDate={startDate}
        endDate={endDate}
        onSelectRange={(start, end) => {
          setStartDate(start);
          setEndDate(end);
        }}
        blockedRanges={availability}
      />

      {/* Damage Protection Add-on Toggle (FR-34 & Screenshot 5) */}
      <div className="p-3 rounded-xl bg-rentora-cloud/60 border border-gray-200 space-y-2">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-rentora-coral/10 flex items-center justify-center text-rentora-coral">
              <ShieldCheck className="w-4 h-4" />
            </div>
            <div>
              <p className="text-xs font-bold text-rentora-midnight">
                Rentora Shield Protection
              </p>
              <p className="text-[10px] text-rentora-slate">
                100% damage waiver add-on for peaceful renting
              </p>
            </div>
          </div>
          <label className="relative inline-flex items-center cursor-pointer">
            <input
              type="checkbox"
              checked={damageProtection}
              onChange={(e) => setDamageProtection(e.target.checked)}
              className="sr-only peer"
            />
            <div className="w-9 h-5 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-rentora-indigo"></div>
          </label>
        </div>
        {damageProtection && (
          <p className="text-[10px] text-emerald-700 font-semibold bg-emerald-50 px-2 py-1 rounded">
            ✓ Added ₹99 protection waiver. Accidental damages covered up to ₹10,000.
          </p>
        )}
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
            <div className="space-y-2 pt-2 border-t border-gray-100 text-xs">
              {/* Discount / Tier Alert */}
              {quote.discountAmount && quote.discountAmount > 0 ? (
                <div className="flex items-center justify-between text-xs font-bold text-emerald-700 bg-emerald-50 px-2.5 py-1.5 rounded-lg border border-emerald-200">
                  <span className="flex items-center gap-1">
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>{quote.appliedTier || 'Duration Discount Applied'}</span>
                  </span>
                  <span>-₹{quote.discountAmount.toLocaleString('en-IN')}</span>
                </div>
              ) : null}

              <div className="flex justify-between text-rentora-slate">
                <span>₹{quote.dailyPrice.toLocaleString('en-IN')} × {quote.rentalDays} {quote.rentalDays === 1 ? 'day' : 'days'}</span>
                <div className="text-right">
                  {quote.originalRentalAmount && quote.originalRentalAmount > quote.rentalAmount && (
                    <span className="line-through text-gray-400 mr-1.5 text-[11px]">
                      ₹{quote.originalRentalAmount.toLocaleString('en-IN')}
                    </span>
                  )}
                  <span className="font-semibold text-rentora-midnight">₹{quote.rentalAmount.toLocaleString('en-IN')}</span>
                </div>
              </div>

              {quote.damageProtectionFee && quote.damageProtectionFee > 0 ? (
                <div className="flex justify-between text-rentora-slate">
                  <span>Rentora Shield Protection</span>
                  <span className="font-semibold text-rentora-midnight">₹{quote.damageProtectionFee.toLocaleString('en-IN')}</span>
                </div>
              ) : null}

              <div className="flex justify-between text-rentora-slate">
                <span className="flex items-center gap-1">
                  Refundable Deposit
                  <span title="Returned upon safe item return">
                    <Info className="w-3 h-3 text-rentora-slate/70" />
                  </span>
                </span>
                <span className="font-semibold text-emerald-700 bg-emerald-50 px-1.5 py-0.5 rounded text-[11px]">
                  ₹{quote.deposit.toLocaleString('en-IN')} (Refundable)
                </span>
              </div>

              <div className="flex justify-between text-rentora-slate">
                <span>Platform Service Fee (10%)</span>
                <span className="font-medium text-rentora-midnight">₹{quote.platformFee.toLocaleString('en-IN')}</span>
              </div>

              <div className="flex justify-between text-rentora-slate">
                <span>GST (18% on fees)</span>
                <span className="font-medium text-rentora-midnight">₹{quote.tax.toLocaleString('en-IN')}</span>
              </div>

              <div className="border-t border-gray-200 pt-3 flex justify-between items-baseline font-bold">
                <div>
                  <span className="text-sm text-rentora-midnight">Total Estimated</span>
                  <span className="block text-[10px] text-rentora-slate font-normal">
                    Includes ₹{quote.deposit.toLocaleString('en-IN')} refundable security
                  </span>
                </div>
                <span className="text-2xl text-rentora-indigo">₹{quote.total.toLocaleString('en-IN')}</span>
              </div>
            </div>
          ) : null}

          {/* Action Buttons: Add to Cart & Rent Now */}
          <div className="pt-2 space-y-2">
            {isOwner ? (
              <button disabled className="btn-secondary w-full opacity-60 cursor-not-allowed text-xs">
                You own this item
              </button>
            ) : (
              <div className="flex gap-2">
                <button
                  onClick={handleAddToCart}
                  disabled={addingToCart || calculating || !quote}
                  className="flex-1 py-3 px-3 rounded-xl border border-rentora-indigo text-rentora-indigo hover:bg-rentora-indigo/5 font-bold text-xs flex items-center justify-center gap-1.5 transition-all shadow-sm disabled:opacity-50"
                >
                  {addingToCart ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : addedToCart ? (
                    <>
                      <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                      <span>Added!</span>
                    </>
                  ) : (
                    <>
                      <ShoppingCart className="w-4 h-4" />
                      <span>Add to Cart</span>
                    </>
                  )}
                </button>

                <button
                  onClick={handleBookNow}
                  disabled={submitting || calculating || !quote}
                  className="flex-1 btn-primary py-3 px-3 text-xs font-bold shadow-lg shadow-rentora-indigo/25 flex items-center justify-center gap-1.5"
                >
                  {submitting ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Reserving...</span>
                    </>
                  ) : (
                    <>
                      <span>Rent Now</span>
                      <ArrowRight className="w-4 h-4" />
                    </>
                  )}
                </button>
              </div>
            )}
            <p className="text-[11px] text-rentora-slate text-center">
              100% Refundable security deposit • Cancellation allowed before pickup
            </p>
          </div>
        </>
      )}

    </div>
  );
};
