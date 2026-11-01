import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ProductSummary, AvailabilityRange } from '../types/product';
import { BookingSummary } from '../types/booking';
import { api } from '../services/api';
import { 
  Plus, 
  PauseCircle, 
  PlayCircle, 
  Edit, 
  Calendar as CalendarIcon, 
  Eye, 
  Loader2, 
  CheckCircle2, 
  Clock, 
  Sparkles, 
  ShieldAlert,
  Package,
  Check,
  X,
  RotateCcw
} from 'lucide-react';

export const OwnerDashboardPage: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'LISTINGS' | 'REQUESTS'>('LISTINGS');

  // Listings state
  const [listings, setListings] = useState<ProductSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState<string | null>(null);
  const [activeModalProduct, setActiveModalProduct] = useState<ProductSummary | null>(null);
  const [blockedRanges, setBlockedRanges] = useState<AvailabilityRange[]>([]);
  const [newStart, setNewStart] = useState('');
  const [newEnd, setNewEnd] = useState('');

  // Bookings state
  const [ownerBookings, setOwnerBookings] = useState<BookingSummary[]>([]);
  const [loadingBookings, setLoadingBookings] = useState(false);
  const [rejectingBookingId, setRejectingBookingId] = useState<string | null>(null);
  const [rejectionReason, setRejectionReason] = useState('Item unavailable during these dates');

  const loadListings = async () => {
    try {
      const data = await api.getOwnerProducts();
      setListings(data);
    } catch (err) {
      console.error("Failed to load owner listings:", err);
    } finally {
      setLoading(false);
    }
  };

  const loadBookings = async () => {
    setLoadingBookings(true);
    try {
      const data = await api.getOwnerBookings();
      setOwnerBookings(data);
    } catch (err) {
      console.error("Failed to load owner bookings:", err);
    } finally {
      setLoadingBookings(false);
    }
  };

  useEffect(() => {
    loadListings();
    loadBookings();
  }, []);

  const handlePause = async (id: string) => {
    setActionLoading(id);
    try {
      await api.pauseListing(id);
      await loadListings();
    } catch (err) {
      alert("Failed to pause listing");
    } finally {
      setActionLoading(null);
    }
  };

  const handleResume = async (id: string) => {
    setActionLoading(id);
    try {
      await api.resumeListing(id);
      await loadListings();
    } catch (err) {
      alert("Failed to resume listing");
    } finally {
      setActionLoading(null);
    }
  };

  const openCalendarModal = async (product: ProductSummary) => {
    setActiveModalProduct(product);
    try {
      const ranges = await api.getAvailability(product.productId);
      setBlockedRanges(ranges);
    } catch (err) {
      console.error(err);
    }
  };

  const handleAddBlockedRange = async () => {
    if (!activeModalProduct || !newStart || !newEnd || newStart >= newEnd) {
      alert("Please provide valid start and end dates");
      return;
    }
    const updated = [...blockedRanges, { startDate: newStart, endDate: newEnd, status: 'BLOCKED' }];
    try {
      const res = await api.setAvailability(activeModalProduct.productId, updated);
      setBlockedRanges(res);
      setNewStart('');
      setNewEnd('');
    } catch (err) {
      alert("Failed to update availability blocks");
    }
  };

  const handleRemoveBlockedRange = async (idx: number) => {
    if (!activeModalProduct) return;
    const updated = blockedRanges.filter((_, i) => i !== idx);
    try {
      const res = await api.setAvailability(activeModalProduct.productId, updated);
      setBlockedRanges(res);
    } catch (err) {
      alert("Failed to update availability blocks");
    }
  };

  // Booking actions
  const handleApproveBooking = async (bookingId: string) => {
    setActionLoading(bookingId);
    try {
      await api.approveOwnerBooking(bookingId);
      await loadBookings();
    } catch (err: any) {
      alert(err.message || "Failed to approve booking request");
    } finally {
      setActionLoading(null);
    }
  };

  const handleRejectBooking = async () => {
    if (!rejectingBookingId) return;
    setActionLoading(rejectingBookingId);
    try {
      await api.rejectOwnerBooking(rejectingBookingId, rejectionReason);
      setRejectingBookingId(null);
      await loadBookings();
    } catch (err: any) {
      alert(err.message || "Failed to reject booking request");
    } finally {
      setActionLoading(null);
    }
  };

  const handleHandover = async (bookingId: string) => {
    setActionLoading(bookingId);
    try {
      await api.handoverBooking(bookingId);
      await loadBookings();
    } catch (err: any) {
      alert(err.message || "Failed to confirm pickup");
    } finally {
      setActionLoading(null);
    }
  };

  const handleReturn = async (bookingId: string) => {
    if (!confirm("Confirm you have received the item back from renter? This will complete the rental and release the security deposit.")) return;
    setActionLoading(bookingId);
    try {
      await api.returnBooking(bookingId);
      await loadBookings();
    } catch (err: any) {
      alert(err.message || "Failed to confirm return");
    } finally {
      setActionLoading(null);
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'ACTIVE':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-rentora-teal/15 text-teal-800 border border-rentora-teal/30">
            <CheckCircle2 className="w-3.5 h-3.5 text-rentora-teal" />
            Active
          </span>
        );
      case 'PENDING_REVIEW':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-amber-50 text-amber-800 border border-amber-200">
            <Clock className="w-3.5 h-3.5 text-rentora-amber" />
            Pending Review
          </span>
        );
      case 'PAUSED':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-gray-100 text-gray-700 border border-gray-200">
            <PauseCircle className="w-3.5 h-3.5 text-rentora-slate" />
            Paused
          </span>
        );
      case 'REJECTED':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-red-50 text-red-800 border border-red-200">
            <ShieldAlert className="w-3.5 h-3.5 text-rentora-coral" />
            Rejected
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-rentora-lavender/30 text-rentora-indigo border border-rentora-lavender/50">
            <Sparkles className="w-3.5 h-3.5 text-rentora-indigo" />
            Draft
          </span>
        );
    }
  };

  const pendingRequestsCount = ownerBookings.filter(b => b.status === 'REQUESTED').length;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-rentora-midnight tracking-tight">Owner Dashboard</h1>
          <p className="text-sm text-rentora-slate">Manage your active listings, inventory status, and incoming rental requests</p>
        </div>
        <Link to="/listings/new" className="btn-primary text-xs py-2.5 px-4 self-start sm:self-auto flex items-center gap-2">
          <Plus className="w-4 h-4" />
          <span>Add New Listing</span>
        </Link>
      </div>

      {/* Main Switcher Tabs */}
      <div className="flex items-center gap-2 border-b border-gray-200 pb-2">
        <button
          onClick={() => setActiveTab('LISTINGS')}
          className={`px-5 py-2.5 text-xs font-bold rounded-xl transition-all flex items-center gap-2 ${
            activeTab === 'LISTINGS'
              ? 'bg-rentora-indigo text-white shadow-md shadow-rentora-indigo/20'
              : 'text-rentora-slate hover:text-rentora-midnight hover:bg-rentora-cloud'
          }`}
        >
          <Package className="w-4 h-4" />
          <span>My Inventory ({listings.length})</span>
        </button>

        <button
          onClick={() => { setActiveTab('REQUESTS'); loadBookings(); }}
          className={`px-5 py-2.5 text-xs font-bold rounded-xl transition-all flex items-center gap-2 relative ${
            activeTab === 'REQUESTS'
              ? 'bg-rentora-indigo text-white shadow-md shadow-rentora-indigo/20'
              : 'text-rentora-slate hover:text-rentora-midnight hover:bg-rentora-cloud'
          }`}
        >
          <CalendarIcon className="w-4 h-4" />
          <span>Rental Requests & Schedule</span>
          {pendingRequestsCount > 0 && (
            <span className="w-5 h-5 rounded-full bg-rentora-amber text-rentora-midnight font-extrabold text-[10px] flex items-center justify-center">
              {pendingRequestsCount}
            </span>
          )}
        </button>
      </div>

      {activeTab === 'LISTINGS' ? (
        /* LISTINGS VIEW */
        loading ? (
          <div className="py-20 flex flex-col items-center justify-center gap-3">
            <Loader2 className="w-8 h-8 text-rentora-indigo animate-spin" />
            <span className="text-xs text-rentora-slate font-medium">Loading inventory...</span>
          </div>
        ) : listings.length === 0 ? (
          <div className="card text-center py-16 space-y-4">
            <div className="w-16 h-16 rounded-full bg-rentora-cloud flex items-center justify-center mx-auto text-rentora-slate">
              <Package className="w-8 h-8" />
            </div>
            <h3 className="text-lg font-bold text-rentora-midnight">No items listed yet</h3>
            <p className="text-xs text-rentora-slate max-w-sm mx-auto">
              You haven't listed any items for rent yet. Earn passive income by sharing your equipment.
            </p>
            <Link to="/listings/new" className="btn-primary text-xs px-6 py-2.5 inline-block">
              Create Your First Listing
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {listings.map((product) => (
              <div
                key={product.productId}
                className="card flex flex-col md:flex-row md:items-center justify-between gap-6 hover:shadow-elevated transition-all border-gray-100"
              >
                <div className="flex items-start sm:items-center gap-4">
                  <div className="w-20 h-20 rounded-2xl overflow-hidden bg-rentora-cloud border border-gray-100 shrink-0">
                    {product.primaryImageUrl ? (
                      <img src={product.primaryImageUrl} alt="" className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-rentora-slate text-xs">
                        No Photo
                      </div>
                    )}
                  </div>
                  <div className="space-y-1.5">
                    <div className="flex items-center gap-2">
                      {getStatusBadge(product.status)}
                      <span className="text-xs text-rentora-slate">{product.categoryName}</span>
                    </div>
                    <h3 className="text-base font-bold text-rentora-midnight line-clamp-1">{product.title}</h3>
                    <div className="flex items-center gap-3 text-xs text-rentora-slate">
                      <span>Rate: <strong className="text-rentora-midnight">₹{product.dailyPrice}/day</strong></span>
                      <span>•</span>
                      <span>Deposit: <strong>₹{product.deposit}</strong></span>
                      <span>•</span>
                      <span>{product.city}</span>
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2 pt-4 md:pt-0 border-t md:border-t-0 border-gray-100">
                  <Link
                    to={`/products/${product.productId}`}
                    className="p-2.5 rounded-xl border border-gray-200 text-rentora-slate hover:text-rentora-midnight hover:bg-rentora-cloud transition-colors"
                    title="View public listing page"
                  >
                    <Eye className="w-4 h-4" />
                  </Link>

                  <Link
                    to={`/listings/${product.productId}/edit`}
                    className="p-2.5 rounded-xl border border-gray-200 text-rentora-slate hover:text-rentora-midnight hover:bg-rentora-cloud transition-colors"
                    title="Edit listing details"
                  >
                    <Edit className="w-4 h-4" />
                  </Link>

                  <button
                    onClick={() => openCalendarModal(product)}
                    className="p-2.5 rounded-xl border border-gray-200 text-rentora-slate hover:text-rentora-indigo hover:border-rentora-indigo transition-colors"
                    title="Manage blocked dates"
                  >
                    <CalendarIcon className="w-4 h-4" />
                  </button>

                  {product.status === 'ACTIVE' && (
                    <button
                      onClick={() => handlePause(product.productId)}
                      disabled={actionLoading === product.productId}
                      className="px-3 py-2 rounded-xl border border-gray-200 text-xs font-semibold text-rentora-slate hover:text-rentora-coral hover:bg-red-50 transition-colors flex items-center gap-1.5"
                    >
                      <PauseCircle className="w-3.5 h-3.5" />
                      <span>Pause</span>
                    </button>
                  )}

                  {product.status === 'PAUSED' && (
                    <button
                      onClick={() => handleResume(product.productId)}
                      disabled={actionLoading === product.productId}
                      className="px-3 py-2 rounded-xl bg-rentora-teal text-white text-xs font-bold hover:bg-teal-600 transition-colors flex items-center gap-1.5"
                    >
                      <PlayCircle className="w-3.5 h-3.5" />
                      <span>Resume</span>
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )
      ) : (
        /* RENTAL REQUESTS & SCHEDULE VIEW */
        loadingBookings ? (
          <div className="py-20 flex flex-col items-center justify-center gap-3">
            <Loader2 className="w-8 h-8 text-rentora-indigo animate-spin" />
            <span className="text-xs text-rentora-slate font-medium">Loading incoming requests...</span>
          </div>
        ) : ownerBookings.length === 0 ? (
          <div className="card text-center py-16 space-y-4">
            <div className="w-16 h-16 rounded-full bg-rentora-cloud flex items-center justify-center mx-auto text-rentora-slate">
              <CalendarIcon className="w-8 h-8" />
            </div>
            <h3 className="text-lg font-bold text-rentora-midnight">No rental requests yet</h3>
            <p className="text-xs text-rentora-slate max-w-sm mx-auto">
              When renters request to book your items, their requests will appear here for your review and approval.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {ownerBookings.map((b) => (
              <div
                key={b.bookingId}
                className="card flex flex-col md:flex-row md:items-center justify-between gap-6 hover:shadow-elevated transition-all border-gray-100"
              >
                <div className="flex items-start sm:items-center gap-4">
                  <div className="w-16 h-16 rounded-2xl overflow-hidden bg-rentora-cloud border border-gray-100 shrink-0">
                    {b.productImageUrl ? (
                      <img src={b.productImageUrl} alt="" className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-rentora-slate">
                        <Package className="w-6 h-6 opacity-40" />
                      </div>
                    )}
                  </div>
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold ${
                        b.status === 'REQUESTED' ? 'bg-amber-100 text-amber-800' :
                        b.status === 'APPROVED' ? 'bg-blue-100 text-blue-800' :
                        b.status === 'PAID' ? 'bg-purple-100 text-purple-800' :
                        b.status === 'ACTIVE' ? 'bg-emerald-100 text-emerald-800' :
                        'bg-gray-100 text-gray-700'
                      }`}>
                        {b.status}
                      </span>
                      <span className="text-xs text-rentora-slate font-medium">
                        Renter: <strong>{b.renterName}</strong>
                      </span>
                    </div>
                    <h3 className="text-base font-bold text-rentora-midnight line-clamp-1">{b.productTitle}</h3>
                    <div className="flex items-center gap-3 text-xs text-rentora-slate">
                      <span className="flex items-center gap-1">
                        <CalendarIcon className="w-3.5 h-3.5 text-rentora-indigo" />
                        {b.startDate} to {b.endDate}
                      </span>
                      <span>•</span>
                      <span>Total Hold: <strong>₹{b.total.toLocaleString('en-IN')}</strong></span>
                    </div>
                  </div>
                </div>

                {/* Actions */}
                <div className="flex flex-wrap items-center gap-2 pt-4 md:pt-0 border-t md:border-t-0 border-gray-100 shrink-0">
                  
                  {/* Action: REQUESTED -> Approve or Reject */}
                  {b.status === 'REQUESTED' && (
                    <>
                      <button
                        onClick={() => handleApproveBooking(b.bookingId)}
                        disabled={actionLoading === b.bookingId}
                        className="btn-primary text-xs py-2 px-3.5 flex items-center gap-1.5 font-bold"
                      >
                        <Check className="w-3.5 h-3.5" />
                        <span>Approve Request</span>
                      </button>
                      <button
                        onClick={() => setRejectingBookingId(b.bookingId)}
                        disabled={actionLoading === b.bookingId}
                        className="px-3 py-2 rounded-xl text-xs font-semibold text-rentora-coral hover:bg-red-50 transition-colors"
                      >
                        Decline
                      </button>
                    </>
                  )}

                  {/* Action: PAID -> Confirm Handover */}
                  {b.status === 'PAID' && (
                    <button
                      onClick={() => handleHandover(b.bookingId)}
                      disabled={actionLoading === b.bookingId}
                      className="px-3.5 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-700 text-white text-xs font-bold transition-all shadow-sm flex items-center gap-1.5"
                    >
                      <CheckCircle2 className="w-4 h-4" />
                      <span>Confirm Handover to Renter</span>
                    </button>
                  )}

                  {/* Action: ACTIVE -> Confirm Return */}
                  {b.status === 'ACTIVE' && (
                    <button
                      onClick={() => handleReturn(b.bookingId)}
                      disabled={actionLoading === b.bookingId}
                      className="px-3.5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition-all shadow-sm flex items-center gap-1.5"
                    >
                      <RotateCcw className="w-4 h-4" />
                      <span>Confirm Return & Release Deposit</span>
                    </button>
                  )}

                </div>
              </div>
            ))}
          </div>
        )
      )}

      {/* Rejection Dialog Modal */}
      {rejectingBookingId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-rentora-midnight/60 backdrop-blur-sm animate-in fade-in">
          <div className="bg-white w-full max-w-md rounded-3xl shadow-2xl p-6 space-y-4 animate-in zoom-in-95">
            <h3 className="text-lg font-bold text-rentora-midnight">Decline Rental Request</h3>
            <p className="text-xs text-rentora-slate">
              Please enter a brief note for the renter explaining why this request cannot be fulfilled:
            </p>
            <textarea
              value={rejectionReason}
              onChange={(e) => setRejectionReason(e.target.value)}
              className="input-field w-full h-24 text-xs resize-none"
              placeholder="e.g. Item undergoing scheduled maintenance"
            />
            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                onClick={() => setRejectingBookingId(null)}
                className="btn-secondary text-xs py-2 px-4"
              >
                Cancel
              </button>
              <button
                onClick={handleRejectBooking}
                disabled={actionLoading === rejectingBookingId}
                className="px-4 py-2 rounded-xl bg-rentora-coral text-white text-xs font-bold hover:bg-red-700 transition-colors"
              >
                Confirm Decline
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Availability Calendar Modal */}
      {activeModalProduct && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-rentora-midnight/50 backdrop-blur-sm animate-in fade-in">
          <div className="bg-white w-full max-w-lg rounded-3xl shadow-2xl p-6 space-y-6 animate-in zoom-in-95">
            <div className="flex items-center justify-between border-b border-gray-100 pb-4">
              <div>
                <h3 className="text-lg font-bold text-rentora-midnight">Manage Blocked Dates</h3>
                <p className="text-xs text-rentora-slate truncate max-w-xs">{activeModalProduct.title}</p>
              </div>
              <button
                onClick={() => setActiveModalProduct(null)}
                className="p-1.5 rounded-xl text-rentora-slate hover:bg-rentora-cloud"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3">
              <span className="text-xs font-bold uppercase text-rentora-slate tracking-wider block">Add Unavailable Range</span>
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="date"
                  value={newStart}
                  min={new Date().toISOString().split('T')[0]}
                  onChange={(e) => setNewStart(e.target.value)}
                  className="input-field text-xs"
                />
                <input
                  type="date"
                  value={newEnd}
                  min={newStart || new Date().toISOString().split('T')[0]}
                  onChange={(e) => setNewEnd(e.target.value)}
                  className="input-field text-xs"
                />
              </div>
              <button
                onClick={handleAddBlockedRange}
                className="btn-primary w-full text-xs py-2.5 font-bold"
              >
                Block These Dates
              </button>
            </div>

            <div className="space-y-2 pt-2 border-t border-gray-100">
              <span className="text-xs font-bold text-rentora-midnight block">Currently Blocked Ranges</span>
              {blockedRanges.length === 0 ? (
                <p className="text-xs text-rentora-slate italic">No dates currently blocked.</p>
              ) : (
                <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                  {blockedRanges.map((r, idx) => (
                    <div key={idx} className="flex items-center justify-between p-2.5 rounded-xl bg-rentora-cloud text-xs">
                      <span className="font-medium text-rentora-midnight">{r.startDate} to {r.endDate}</span>
                      <button
                        onClick={() => handleRemoveBlockedRange(idx)}
                        className="text-rentora-coral hover:underline font-bold text-[11px]"
                      >
                        Remove
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <button
              onClick={() => setActiveModalProduct(null)}
              className="btn-secondary w-full text-xs py-2.5"
            >
              Done
            </button>
          </div>
        </div>
      )}

    </div>
  );
};
