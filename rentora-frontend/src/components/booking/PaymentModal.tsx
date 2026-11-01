import React, { useState, useEffect } from 'react';
import { BookingSummary, PaymentOrder } from '../../types/booking';
import { api } from '../../services/api';
import { 
  X, 
  CreditCard, 
  Smartphone, 
  Building2, 
  CheckCircle2, 
  AlertCircle, 
  Loader2,
  Lock
} from 'lucide-react';

interface PaymentModalProps {
  booking: BookingSummary;
  onClose: () => void;
  onSuccess: () => void;
}

export const PaymentModal: React.FC<PaymentModalProps> = ({ booking, onClose, onSuccess }) => {
  const [loadingOrder, setLoadingOrder] = useState(true);
  const [paymentOrder, setPaymentOrder] = useState<PaymentOrder | null>(null);
  const [selectedMethod, setSelectedMethod] = useState<'UPI' | 'CARD' | 'NETBANKING'>('UPI');
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setLoadingOrder(true);
    api.createPaymentOrder(booking.bookingId, 'RAZORPAY')
      .then((order) => {
        setPaymentOrder(order);
      })
      .catch((err) => {
        setError(err.message || 'Failed to initialize payment gateway order');
      })
      .finally(() => setLoadingOrder(false));
  }, [booking.bookingId]);

  const handleSimulatePayment = async (isSuccess: boolean) => {
    if (!paymentOrder) return;

    setProcessing(true);
    setError(null);

    if (!isSuccess) {
      setTimeout(() => {
        setError("Payment simulation declined by bank (Test Sandbox simulation)");
        setProcessing(false);
      }, 800);
      return;
    }

    try {
      const mockPaymentId = "pay_rzp_mock_" + Date.now();
      const res = await api.confirmPayment(
        booking.bookingId,
        paymentOrder.providerOrderId,
        mockPaymentId,
        "test_valid_signature"
      );

      if (res.status === 'SUCCESS') {
        onSuccess();
      } else {
        setError(res.message || "Payment verification failed");
      }
    } catch (err: any) {
      setError(err.message || "Payment verification failed");
    } finally {
      setProcessing(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-rentora-midnight/60 backdrop-blur-sm animate-in fade-in">
      <div className="bg-white w-full max-w-lg rounded-3xl shadow-2xl overflow-hidden border border-gray-100 animate-in zoom-in-95">
        
        {/* Header / Brand Banner */}
        <div className="bg-[#0c2340] text-white p-6 relative">
          <button
            onClick={onClose}
            className="absolute top-4 right-4 p-1.5 rounded-full text-gray-300 hover:text-white hover:bg-white/10 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="flex items-center gap-2 mb-2">
            <span className="text-xs uppercase tracking-widest font-bold text-sky-400">
              Razorpay Sandbox Escrow
            </span>
            <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-amber-400/20 text-amber-300 border border-amber-400/30">
              Test Mode
            </span>
          </div>

          <h3 className="text-xl font-bold tracking-tight">
            Rentora Escrow Checkout
          </h3>
          <p className="text-xs text-gray-300 mt-1 line-clamp-1">
            {booking.productTitle}
          </p>

          <div className="mt-4 pt-4 border-t border-white/10 flex items-baseline justify-between">
            <span className="text-xs text-gray-300">Total Payable Amount</span>
            <span className="text-2xl font-black text-white">
              ₹{booking.total.toLocaleString('en-IN')}
            </span>
          </div>
        </div>

        {/* Modal Body */}
        <div className="p-6 space-y-5">
          
          {loadingOrder ? (
            <div className="py-12 flex flex-col items-center justify-center gap-3">
              <Loader2 className="w-8 h-8 text-rentora-indigo animate-spin" />
              <span className="text-xs text-rentora-slate">Generating secure checkout session...</span>
            </div>
          ) : (
            <>
              {error && (
                <div className="p-3.5 rounded-xl bg-rentora-coral/10 border border-rentora-coral/20 text-xs text-rentora-coral flex items-start gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{error}</span>
                </div>
              )}

              {/* Order Info Pills */}
              <div className="grid grid-cols-2 gap-2 text-xs">
                <div className="p-3 bg-rentora-cloud rounded-xl">
                  <span className="text-[10px] uppercase font-bold text-rentora-slate block">Order ID</span>
                  <span className="font-mono font-semibold text-rentora-midnight text-[11px] truncate block">
                    {paymentOrder?.providerOrderId}
                  </span>
                </div>
                <div className="p-3 bg-rentora-cloud rounded-xl">
                  <span className="text-[10px] uppercase font-bold text-rentora-slate block">Deposit Held</span>
                  <span className="font-bold text-emerald-600">
                    Escrow Protected
                  </span>
                </div>
              </div>

              {/* Payment Method Selector */}
              <div className="space-y-2">
                <label className="text-xs font-bold uppercase tracking-wider text-rentora-slate block">
                  Select Payment Method
                </label>
                <div className="grid grid-cols-3 gap-2">
                  <button
                    type="button"
                    onClick={() => setSelectedMethod('UPI')}
                    className={`p-3 rounded-xl border flex flex-col items-center gap-1.5 transition-all text-xs font-semibold ${
                      selectedMethod === 'UPI'
                        ? 'border-rentora-indigo bg-rentora-indigo/5 text-rentora-indigo'
                        : 'border-gray-200 text-rentora-slate hover:bg-gray-50'
                    }`}
                  >
                    <Smartphone className="w-5 h-5" />
                    <span>UPI / QR</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setSelectedMethod('CARD')}
                    className={`p-3 rounded-xl border flex flex-col items-center gap-1.5 transition-all text-xs font-semibold ${
                      selectedMethod === 'CARD'
                        ? 'border-rentora-indigo bg-rentora-indigo/5 text-rentora-indigo'
                        : 'border-gray-200 text-rentora-slate hover:bg-gray-50'
                    }`}
                  >
                    <CreditCard className="w-5 h-5" />
                    <span>Test Card</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setSelectedMethod('NETBANKING')}
                    className={`p-3 rounded-xl border flex flex-col items-center gap-1.5 transition-all text-xs font-semibold ${
                      selectedMethod === 'NETBANKING'
                        ? 'border-rentora-indigo bg-rentora-indigo/5 text-rentora-indigo'
                        : 'border-gray-200 text-rentora-slate hover:bg-gray-50'
                    }`}
                  >
                    <Building2 className="w-5 h-5" />
                    <span>NetBanking</span>
                  </button>
                </div>
              </div>

              {/* Sandbox Notice Banner */}
              <div className="p-3.5 rounded-xl bg-blue-50/70 border border-blue-200/60 text-xs text-blue-900 flex items-start gap-2.5">
                <Lock className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
                <div className="leading-relaxed">
                  <strong>Sandbox Test Mode Active.</strong> No real bank charges will occur. Test both success and failure outcomes below.
                </div>
              </div>

              {/* Simulation Action Buttons */}
              <div className="space-y-2 pt-2">
                <button
                  type="button"
                  onClick={() => handleSimulatePayment(true)}
                  disabled={processing}
                  className="btn-primary w-full py-3.5 text-sm font-bold flex items-center justify-center gap-2 shadow-lg shadow-rentora-indigo/20"
                >
                  {processing ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Verifying HMAC Signature...</span>
                    </>
                  ) : (
                    <>
                      <CheckCircle2 className="w-4 h-4" />
                      <span>Simulate Sandbox Success (₹{booking.total.toLocaleString('en-IN')})</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => handleSimulatePayment(false)}
                  disabled={processing}
                  className="w-full py-2.5 text-xs font-semibold text-rentora-coral hover:bg-red-50 rounded-xl transition-colors border border-transparent hover:border-red-100"
                >
                  Simulate Bank Failure / Decline
                </button>
              </div>

            </>
          )}

        </div>

      </div>
    </div>
  );
};
