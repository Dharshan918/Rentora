import React, { useState } from 'react';
import { AlertTriangle, X, CheckCircle2, ShieldAlert } from 'lucide-react';
import { api } from '../../services/api';

interface DisputeModalProps {
  isOpen: boolean;
  onClose: () => void;
  bookingId: string;
  depositAmount?: number;
  onSuccess?: () => void;
}

export const DisputeModal: React.FC<DisputeModalProps> = ({
  isOpen,
  onClose,
  bookingId,
  depositAmount = 0,
  onSuccess
}) => {
  const [claimAmount, setClaimAmount] = useState<number>(depositAmount > 0 ? depositAmount : 1000);
  const [disputeReason, setDisputeReason] = useState<string>('');
  const [disputeCategory, setDisputeCategory] = useState<string>('DAMAGE');
  const [evidenceUrl, setEvidenceUrl] = useState<string>('');
  const [submitting, setSubmitting] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<boolean>(false);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!disputeReason.trim()) {
      setError('Please provide a detailed dispute rationale.');
      return;
    }
    setSubmitting(true);
    setError(null);

    try {
      await api.openDispute({
        bookingId,
        claimAmount,
        disputeReason: disputeReason.trim(),
        disputeCategory,
        evidenceUrls: evidenceUrl.trim() ? [evidenceUrl.trim()] : []
      });
      setSuccess(true);
      setTimeout(() => {
        onSuccess?.();
        onClose();
      }, 1800);
    } catch (err: any) {
      setError(err.message || 'Failed to file dispute. Please verify the booking ID.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs animate-fadeIn">
      <div className="bg-white rounded-3xl shadow-2xl max-w-lg w-full p-6 relative border border-gray-100">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-1.5 text-gray-400 hover:text-gray-600 rounded-full hover:bg-gray-100 transition"
        >
          <X className="w-5 h-5" />
        </button>

        {success ? (
          <div className="text-center py-6 space-y-3">
            <div className="w-12 h-12 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-7 h-7" />
            </div>
            <h3 className="text-lg font-bold text-rentora-midnight">Dispute Ticket Logged</h3>
            <p className="text-xs text-gray-500 max-w-sm mx-auto">
              Security deposit release is temporarily placed on hold. Rentora Trust & Safety will inspect evidence and arbitrate.
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="flex items-center gap-2">
              <div className="p-2 rounded-xl bg-amber-100 text-amber-700">
                <AlertTriangle className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-bold text-rentora-midnight">File Rental Dispute (FR-14)</h3>
                <p className="text-xs text-gray-500">Booking #{bookingId.substring(0, 8)}</p>
              </div>
            </div>

            {error && (
              <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl text-xs text-rose-700">
                {error}
              </div>
            )}

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-rentora-midnight mb-1">
                  Dispute Category
                </label>
                <select
                  value={disputeCategory}
                  onChange={(e) => setDisputeCategory(e.target.value)}
                  className="w-full px-3 py-2 text-xs bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:border-rentora-indigo focus:bg-white"
                >
                  <option value="DAMAGE">Equipment Damage</option>
                  <option value="LATE_RETURN">Late Return Overstay</option>
                  <option value="WEAR_AND_TEAR">Disputed Wear & Tear</option>
                  <option value="MISSING_ACCESSORY">Missing Accessory</option>
                  <option value="OTHER">Other Issue</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-rentora-midnight mb-1">
                  Claim Amount (₹)
                </label>
                <input
                  type="number"
                  min="0"
                  step="50"
                  value={claimAmount}
                  onChange={(e) => setClaimAmount(parseFloat(e.target.value) || 0)}
                  className="w-full px-3 py-2 text-xs bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:border-rentora-indigo focus:bg-white"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-rentora-midnight mb-1">
                Dispute Reason & Description
              </label>
              <textarea
                value={disputeReason}
                onChange={(e) => setDisputeReason(e.target.value)}
                placeholder="Describe specifically what damage or breach occurred, referencing return timestamps..."
                rows={3}
                className="w-full px-3 py-2 text-xs bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:border-rentora-indigo focus:bg-white"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-rentora-midnight mb-1">
                Photo Evidence URL (Optional)
              </label>
              <input
                type="text"
                value={evidenceUrl}
                onChange={(e) => setEvidenceUrl(e.target.value)}
                placeholder="https://... photo of damaged part or handover receipt"
                className="w-full px-3 py-2 text-xs bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:border-rentora-indigo focus:bg-white"
              />
            </div>

            <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl flex items-start gap-2 text-[11px] text-amber-900 leading-tight">
              <ShieldAlert className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
              <span>
                Filing freezes deposit auto-release for up to 5 business days while both parties present proof.
              </span>
            </div>

            <div className="pt-2 flex items-center gap-2">
              <button
                type="button"
                onClick={onClose}
                className="flex-1 py-2.5 px-4 bg-gray-100 hover:bg-gray-200 text-rentora-midnight rounded-xl text-xs font-semibold transition"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="flex-1 py-2.5 px-4 bg-amber-600 hover:bg-amber-700 text-white rounded-xl text-xs font-semibold shadow-md transition disabled:opacity-50"
              >
                {submitting ? 'Submitting Claim...' : 'Open Dispute Ticket'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
