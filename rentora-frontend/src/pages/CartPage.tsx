import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api } from '../services/api';
import { CartResponse, CartItem } from '../types/cart';
import { useAuth } from '../context/AuthContext';
import { 
  ShoppingCart, 
  Trash2, 
  ShieldCheck, 
  Sparkles, 
  ArrowRight, 
  Loader2, 
  AlertCircle, 
  Calendar, 
  CheckCircle2, 
  Tag, 
  Clock, 
  Info,
  BadgeCheck,
  ChevronRight
} from 'lucide-react';

export const CartPage: React.FC = () => {
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const [cart, setCart] = useState<CartResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [checkingOut, setCheckingOut] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [promoCode, setPromoCode] = useState('');
  const [promoApplied, setPromoApplied] = useState(false);
  const [checkoutComplete, setCheckoutComplete] = useState(false);

  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/login?redirect=/cart');
      return;
    }
    loadCart();
  }, [isAuthenticated]);

  const loadCart = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await api.getCart();
      setCart(data);
    } catch (err: any) {
      setError(err.message || 'Failed to load your cart');
    } finally {
      setLoading(false);
    }
  };

  const handleRemoveItem = async (cartItemId: string) => {
    try {
      setUpdatingId(cartItemId);
      await api.removeCartItem(cartItemId);
      await loadCart();
    } catch (err: any) {
      setError(err.message || 'Failed to remove item');
    } finally {
      setUpdatingId(null);
    }
  };

  const handleClearCart = async () => {
    try {
      setLoading(true);
      await api.clearCart();
      await loadCart();
    } catch (err: any) {
      setError(err.message || 'Failed to clear cart');
    } finally {
      setLoading(false);
    }
  };

  const handleToggleProtection = async (cartItemId: string, currentVal: boolean) => {
    try {
      setUpdatingId(cartItemId);
      const updated = await api.updateCartItem(cartItemId, { damageProtection: !currentVal });
      setCart(updated);
    } catch (err: any) {
      setError(err.message || 'Failed to update protection');
    } finally {
      setUpdatingId(null);
    }
  };

  const handleApplyPromo = (e: React.FormEvent) => {
    e.preventDefault();
    if (!promoCode.trim()) return;
    if (promoCode.trim().toUpperCase() === 'RENTORA10' || promoCode.trim().toUpperCase() === 'WELCOME50') {
      setPromoApplied(true);
      setError(null);
    } else {
      setError('Invalid coupon code. Try WELCOME50 or RENTORA10');
    }
  };

  const handleProceedToCheckout = async () => {
    if (!cart || cart.items.length === 0) return;

    setCheckingOut(true);
    setError(null);

    try {
      // Create bookings for all cart items
      for (const item of cart.items) {
        await api.createBooking(item.product.productId, item.startDate, item.endDate);
      }
      // Clear cart
      await api.clearCart();
      setCheckoutComplete(true);
      setTimeout(() => {
        navigate('/bookings');
      }, 1500);
    } catch (err: any) {
      setError(err.message || 'Error processing reservation for cart items');
      setCheckingOut(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center gap-3">
        <Loader2 className="w-8 h-8 animate-spin text-rentora-indigo" />
        <p className="text-sm font-semibold text-rentora-slate">Loading your rental cart...</p>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Breadcrumbs */}
      <nav className="flex items-center gap-2 text-xs text-rentora-slate mb-6">
        <Link to="/" className="hover:text-rentora-midnight">Home</Link>
        <ChevronRight className="w-3.5 h-3.5" />
        <span className="text-rentora-midnight font-bold">Cart</span>
      </nav>

      {/* Checkout Success Banner */}
      {checkoutComplete && (
        <div className="mb-6 p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 flex items-center gap-3 animate-in fade-in">
          <CheckCircle2 className="w-6 h-6 text-emerald-600 shrink-0" />
          <div>
            <h4 className="font-bold text-sm">Reservations Requested Successfully!</h4>
            <p className="text-xs text-emerald-700">Redirecting to your Bookings dashboard to finalize holds...</p>
          </div>
        </div>
      )}

      {/* Error alert */}
      {error && (
        <div className="mb-6 p-4 rounded-xl bg-rentora-coral/10 border border-rentora-coral/20 text-xs text-rentora-coral flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {!cart || cart.items.length === 0 ? (
        /* Empty Cart State */
        <div className="card text-center py-16 max-w-lg mx-auto space-y-4">
          <div className="w-16 h-16 rounded-full bg-rentora-cloud mx-auto flex items-center justify-center text-rentora-slate">
            <ShoppingCart className="w-8 h-8" />
          </div>
          <div>
            <h3 className="text-xl font-bold text-rentora-midnight">Your Rental Cart is Empty</h3>
            <p className="text-xs text-rentora-slate mt-1 max-w-xs mx-auto">
              Explore thousands of verified peer-to-peer items for rent with zero long-term commitments.
            </p>
          </div>
          <Link
            to="/marketplace"
            className="btn-primary inline-flex items-center gap-2 text-xs py-3 px-6 shadow-md shadow-rentora-indigo/20"
          >
            <span>Explore Marketplace</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      ) : (
        /* Active Cart Layout (Reference Screenshot 5) */
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* Left Column: Your Rentals */}
          <div className="lg:col-span-8 space-y-5">
            <div className="flex items-center justify-between pb-2 border-b border-gray-200">
              <h1 className="text-2xl font-extrabold text-rentora-midnight flex items-center gap-2">
                <span>Your Rentals</span>
                <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-rentora-indigo/10 text-rentora-indigo">
                  {cart.items.length} {cart.items.length === 1 ? 'item' : 'items'}
                </span>
              </h1>
              <button
                onClick={handleClearCart}
                className="text-xs text-rentora-slate hover:text-rentora-coral font-medium transition-colors"
              >
                Clear all
              </button>
            </div>

            {/* Cart Items List */}
            <div className="space-y-4">
              {cart.items.map((item: CartItem) => {
                const isUpdating = updatingId === item.cartItemId;
                return (
                  <div
                    key={item.cartItemId}
                    className={`card p-4 sm:p-5 border border-gray-200 hover:border-rentora-indigo/30 transition-all ${
                      isUpdating ? 'opacity-50 pointer-events-none' : ''
                    }`}
                  >
                    <div className="flex flex-col sm:flex-row gap-4">
                      {/* Product Thumbnail */}
                      <Link
                        to={`/products/${item.product.productId}`}
                        className="w-full sm:w-28 h-28 rounded-xl overflow-hidden bg-rentora-cloud shrink-0 border border-gray-100 block"
                      >
                        {item.product.primaryImageUrl ? (
                          <img
                            src={item.product.primaryImageUrl}
                            alt={item.product.title}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-rentora-slate/40 text-xs">
                            Rentora
                          </div>
                        )}
                      </Link>

                      {/* Product Info */}
                      <div className="flex-1 space-y-2">
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <Link
                              to={`/products/${item.product.productId}`}
                              className="font-bold text-sm sm:text-base text-rentora-midnight hover:text-rentora-indigo transition-colors"
                            >
                              {item.product.title}
                            </Link>
                            {item.variant && (
                              <p className="text-xs text-rentora-indigo font-semibold mt-0.5">
                                Variant: {item.variant.variantName}
                              </p>
                            )}
                            <p className="text-[11px] text-rentora-slate flex items-center gap-1.5 mt-1">
                              <Calendar className="w-3.5 h-3.5 text-rentora-slate/70" />
                              <span>{item.startDate} to {item.endDate}</span>
                              <span className="font-bold text-rentora-midnight">({item.rentalDays} days)</span>
                            </p>
                          </div>

                          {/* Delete Item */}
                          <button
                            onClick={() => handleRemoveItem(item.cartItemId)}
                            className="text-rentora-slate hover:text-rentora-coral p-1.5 rounded-lg hover:bg-rentora-coral/10 transition-colors"
                            title="Remove from cart"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>

                        {/* Financial Line */}
                        <div className="flex flex-wrap items-baseline gap-4 pt-2 border-t border-gray-100 text-xs">
                          <div>
                            <span className="text-[11px] text-rentora-slate block">Rent</span>
                            <span className="font-bold text-rentora-midnight">
                              ₹{item.quote.rentalAmount.toLocaleString('en-IN')}
                            </span>
                            {item.quote.discountAmount && item.quote.discountAmount > 0 ? (
                              <span className="text-[10px] text-emerald-600 font-semibold ml-1.5">
                                (Saved ₹{item.quote.discountAmount})
                              </span>
                            ) : null}
                          </div>
                          <div>
                            <span className="text-[11px] text-rentora-slate block">Refundable Deposit</span>
                            <span className="font-bold text-emerald-700 bg-emerald-50 px-1.5 py-0.5 rounded text-[11px]">
                              ₹{item.quote.deposit.toLocaleString('en-IN')}
                            </span>
                          </div>
                          <div>
                            <span className="text-[11px] text-rentora-slate block">Platform Fee + GST</span>
                            <span className="font-medium text-rentora-midnight">
                              ₹{(item.quote.platformFee + item.quote.tax).toLocaleString('en-IN')}
                            </span>
                          </div>
                        </div>

                        {/* Damage Protection Waiver Row */}
                        <div className="flex items-center justify-between pt-2 mt-1 border-t border-gray-100 text-xs">
                          <div className="flex items-center gap-1.5 text-rentora-slate">
                            <ShieldCheck className="w-3.5 h-3.5 text-rentora-coral" />
                            <span>Rentora Shield Protection (+₹99)</span>
                          </div>
                          <button
                            onClick={() => handleToggleProtection(item.cartItemId, item.damageProtection)}
                            className={`text-[11px] font-bold px-2 py-0.5 rounded-md border transition-colors ${
                              item.damageProtection
                                ? 'bg-emerald-50 text-emerald-700 border-emerald-300'
                                : 'bg-gray-50 text-rentora-slate border-gray-200 hover:border-gray-300'
                            }`}
                          >
                            {item.damageProtection ? 'Active (Remove)' : '+ Add Shield'}
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Quality & Trust Banner */}
            <div className="p-4 rounded-2xl bg-gradient-to-r from-rentora-indigo/5 to-rentora-teal/5 border border-rentora-indigo/10 flex items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-rentora-teal/15 flex items-center justify-center text-rentora-teal shrink-0">
                  <BadgeCheck className="w-6 h-6" />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-rentora-midnight">Verified Peer Inspection Guarantee</h4>
                  <p className="text-[11px] text-rentora-slate">
                    Both parties record timestamped condition photos before handover. Deposits held securely in escrow.
                  </p>
                </div>
              </div>
              <div className="hidden sm:flex items-center gap-1.5 text-[10px] font-bold text-rentora-indigo bg-white px-2.5 py-1 rounded-full border border-rentora-indigo/20">
                <Sparkles className="w-3 h-3" />
                <span>100% Genuine</span>
              </div>
            </div>
          </div>

          {/* Right Column: Order Summary & Checkout (Screenshot 5) */}
          <div className="lg:col-span-4 space-y-4 sticky top-24">
            
            {/* Delivery & KYC Eligibility Notice */}
            <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 space-y-2">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-800">
                  <Clock className="w-4 h-4 text-emerald-600" />
                  <span>Next Day Handover</span>
                </div>
                <span className="text-[10px] font-bold bg-emerald-200 text-emerald-800 px-2 py-0.5 rounded-full">
                  Fast Track
                </span>
              </div>
              <p className="text-[11px] text-emerald-700 leading-relaxed">
                Place reservation hold & complete digital KYC verification anytime before item pickup.
              </p>
              <Link
                to="/kyc"
                className="text-[11px] font-bold text-emerald-800 hover:underline flex items-center gap-1 pt-1"
              >
                <span>Verify KYC now</span>
                <ChevronRight className="w-3 h-3" />
              </Link>
            </div>

            {/* Order Summary Card */}
            <div className="card p-5 space-y-5 border-gray-200 shadow-sm bg-white">
              <h2 className="text-base font-extrabold text-rentora-midnight border-b border-gray-100 pb-3">
                Order Summary
              </h2>

              {/* Promo Code Input */}
              <form onSubmit={handleApplyPromo} className="space-y-1.5">
                <label className="text-[11px] font-bold uppercase tracking-wider text-rentora-slate block">
                  Have a Promo Code?
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={promoCode}
                    onChange={(e) => setPromoCode(e.target.value)}
                    placeholder="e.g. WELCOME50"
                    disabled={promoApplied}
                    className="flex-1 text-xs border border-gray-200 rounded-xl px-3 py-2 uppercase font-semibold text-rentora-midnight focus:outline-none focus:border-rentora-indigo"
                  />
                  <button
                    type="submit"
                    disabled={promoApplied}
                    className="btn-secondary text-xs px-3 py-2 font-bold"
                  >
                    {promoApplied ? 'Applied' : 'Apply'}
                  </button>
                </div>
                {promoApplied && (
                  <p className="text-[10px] text-emerald-600 font-semibold flex items-center gap-1">
                    <Tag className="w-3 h-3" />
                    Promo code applied: ₹50 discount on platform fee!
                  </p>
                )}
              </form>

              {/* Payable Now Breakdown */}
              <div className="space-y-2 pt-2 border-t border-gray-100 text-xs">
                <div className="text-[11px] font-bold uppercase tracking-wider text-rentora-midnight pb-1">
                  Payable Now (Security Hold)
                </div>

                <div className="flex justify-between text-rentora-slate">
                  <span className="flex items-center gap-1">
                    <span>100% Refundable Deposit</span>
                    <span title="Returned immediately upon safe return of items">
                      <Info className="w-3 h-3 text-rentora-slate/70" />
                    </span>
                  </span>
                  <span className="font-semibold text-emerald-700 bg-emerald-50 px-1.5 py-0.5 rounded text-[11px]">
                    ₹{cart.totalDeposit.toLocaleString('en-IN')}
                  </span>
                </div>

                <div className="flex justify-between text-rentora-slate">
                  <span>Platform Fee + Taxes</span>
                  <span className="font-medium text-rentora-midnight">
                    ₹{(cart.totalPlatformFee + cart.totalTax - (promoApplied ? 50 : 0)).toLocaleString('en-IN')}
                  </span>
                </div>

                <div className="flex justify-between items-baseline font-bold pt-2 border-t border-gray-100">
                  <span className="text-rentora-midnight">Total Security Hold Now</span>
                  <span className="text-lg text-rentora-indigo">
                    ₹{(cart.totalPayableNow - (promoApplied ? 50 : 0)).toLocaleString('en-IN')}
                  </span>
                </div>
              </div>

              {/* Rental Value Summary */}
              <div className="space-y-2 pt-3 border-t border-gray-100 text-xs">
                <div className="text-[11px] font-bold uppercase tracking-wider text-rentora-midnight pb-1">
                  Rental Period Value
                </div>
                <div className="flex justify-between text-rentora-slate">
                  <span>Total Base Rent</span>
                  <span className="font-semibold text-rentora-midnight">
                    ₹{cart.totalRent.toLocaleString('en-IN')}
                  </span>
                </div>
                <div className="flex justify-between text-rentora-slate">
                  <span>Total Estimated Outlay</span>
                  <span className="font-extrabold text-rentora-midnight">
                    ₹{(cart.totalFinal - (promoApplied ? 50 : 0)).toLocaleString('en-IN')}
                  </span>
                </div>
                <p className="text-[10px] text-rentora-slate italic pt-1">
                  *Deposit of ₹{cart.totalDeposit.toLocaleString('en-IN')} is refunded back to your account when the rental ends.
                </p>
              </div>

              {/* Action Button */}
              <div className="pt-2">
                <button
                  onClick={handleProceedToCheckout}
                  disabled={checkingOut}
                  className="btn-primary w-full py-3.5 text-xs font-bold shadow-lg shadow-rentora-indigo/25 flex items-center justify-center gap-2"
                >
                  {checkingOut ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Creating Rental Holds...</span>
                    </>
                  ) : (
                    <>
                      <span>PROCEED TO CHECKOUT</span>
                      <ArrowRight className="w-4 h-4" />
                    </>
                  )}
                </button>
              </div>

              <div className="text-[10px] text-rentora-slate text-center space-y-1">
                <p className="flex items-center justify-center gap-1 font-semibold text-rentora-midnight">
                  <ShieldCheck className="w-3.5 h-3.5 text-rentora-teal" />
                  Bank-Grade Escrow Protection
                </p>
                <p>Funds held securely until handover is mutually confirmed.</p>
              </div>

            </div>

          </div>

        </div>
      )}

    </div>
  );
};
