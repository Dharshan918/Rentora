import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { BookingSummary, BookingDetail } from '../types/booking';
import { api } from '../services/api';
import { PaymentModal } from '../components/booking/PaymentModal';
import { 
  Calendar as CalendarIcon, 
  Clock, 
  CheckCircle2, 
  XCircle, 
  Loader2, 
  CreditCard, 
  Package, 
  RotateCcw
} from 'lucide-react';

export const RenterBookingsPage: React.FC = () => {
  const [bookings, setBookings] = useState<BookingSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedTab, setSelectedTab] = useState<'ALL' | 'ACTIVE' | 'COMPLETED' | 'CANCELLED'>('ALL');
  const [activePaymentBooking, setActivePaymentBooking] = useState<BookingSummary | null>(null);
  const [timelineBooking, setTimelineBooking] = useState<BookingDetail | null>(null);
  const [actionLoading, setActionLoading] = useState<string | null>(null);

  const loadBookings = async () => {
    try {
      const data = await api.getMyBookings();
      setBookings(data);
    } catch (err) {
      console.error('Failed to load bookings:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadBookings();
  }, []);

  const handleHandover = async (bookingId: string) => {
    setActionLoading(bookingId);
    try {
      await api.handoverBooking(bookingId);
      await loadBookings();
    } catch (err: any) {
      alert(err.message || 'Failed to acknowledge pickup');
    } finally {
      setActionLoading(null);
    }
  };

  const handleReturn = async (bookingId: string) => {
    if (!confirm("Confirm you have handed back the item in good condition? This will complete the rental and release the security deposit.")) return;
    setActionLoading(bookingId);
    try {
      await api.returnBooking(bookingId);
      await loadBookings();
    } catch (err: any) {
      alert(err.message || 'Failed to confirm return');
    } finally {
      setActionLoading(null);
    }
  };

  const handleCancel = async (bookingId: string) => {
    const reason = prompt("Please provide a reason for cancelling this booking request:");
    if (!reason || !reason.trim()) return;

    setActionLoading(bookingId);
    try {
      await api.cancelBooking(bookingId, reason.trim());
      await loadBookings();
    } catch (err: any) {
      alert(err.message || 'Failed to cancel booking');
    } finally {
      setActionLoading(null);
    }
  };

  const handleViewTimeline = async (bookingId: string) => {
    setActionLoading(bookingId);
    try {
      const detail = await api.getBookingDetail(bookingId);
      setTimelineBooking(detail);
    } catch (err: any) {
      alert(err.message || 'Failed to fetch booking timeline');
    } finally {
      setActionLoading(null);
    }
  };

  const filteredBookings = bookings.filter((b) => {
    if (selectedTab === 'ALL') return true;
    if (selectedTab === 'ACTIVE') return ['REQUESTED', 'APPROVED', 'PAID', 'ACTIVE'].includes(b.status);
    if (selectedTab === 'COMPLETED') return b.status === 'COMPLETED';
    if (selectedTab === 'CANCELLED') return ['CANCELLED', 'REJECTED'].includes(b.status);
    return true;
  });

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'REQUESTED':
        return <span className="badge-warning">Pending Approval</span>;
      case 'APPROVED':
        return <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-blue-100 text-blue-800">Approved — Ready to Pay</span>;
      case 'PAID':
        return <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-purple-100 text-purple-800">Paid — Awaiting Pickup</span>;
      case 'ACTIVE':
        return <span className="badge-success">Active Rental</span>;
      case 'COMPLETED':
        return <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800">Completed & Released</span>;
      case 'CANCELLED':
        return <span className="badge-danger">Cancelled</span>;
      case 'REJECTED':
        return <span className="badge-danger">Declined by Owner</span>;
      default:
        return <span className="badge-neutral">{status}</span>;
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-gray-100 pb-6">
        <div>
          <h1 className="text-3xl font-extrabold text-rentora-midnight tracking-tight">
            My Rental Reservations
          </h1>
          <p className="text-sm text-rentora-slate mt-1">
            Track your rental requests, sandbox payments, pickup handovers, and return history.
          </p>
        </div>
        <Link to="/marketplace" className="btn-primary text-xs py-2.5 px-4 self-start sm:self-auto flex items-center gap-1.5">
          <Package className="w-4 h-4" />
          <span>Browse More Items</span>
        </Link>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-2 border-b border-gray-200 pb-1 overflow-x-auto">
        <button
          onClick={() => setSelectedTab('ALL')}
          className={`px-4 py-2 text-xs font-bold rounded-xl transition-all whitespace-nowrap ${
            selectedTab === 'ALL'
              ? 'bg-rentora-indigo text-white shadow-sm'
              : 'text-rentora-slate hover:text-rentora-midnight hover:bg-rentora-cloud'
          }`}
        >
          All ({bookings.length})
        </button>
        <button
          onClick={() => setSelectedTab('ACTIVE')}
          className={`px-4 py-2 text-xs font-bold rounded-xl transition-all whitespace-nowrap ${
            selectedTab === 'ACTIVE'
              ? 'bg-rentora-indigo text-white shadow-sm'
              : 'text-rentora-slate hover:text-rentora-midnight hover:bg-rentora-cloud'
          }`}
        >
          Active & Upcoming ({bookings.filter(b => ['REQUESTED', 'APPROVED', 'PAID', 'ACTIVE'].includes(b.status)).length})
        </button>
        <button
          onClick={() => setSelectedTab('COMPLETED')}
          className={`px-4 py-2 text-xs font-bold rounded-xl transition-all whitespace-nowrap ${
            selectedTab === 'COMPLETED'
              ? 'bg-rentora-indigo text-white shadow-sm'
              : 'text-rentora-slate hover:text-rentora-midnight hover:bg-rentora-cloud'
          }`}
        >
          Completed ({bookings.filter(b => b.status === 'COMPLETED').length})
        </button>
        <button
          onClick={() => setSelectedTab('CANCELLED')}
          className={`px-4 py-2 text-xs font-bold rounded-xl transition-all whitespace-nowrap ${
            selectedTab === 'CANCELLED'
              ? 'bg-rentora-indigo text-white shadow-sm'
              : 'text-rentora-slate hover:text-rentora-midnight hover:bg-rentora-cloud'
          }`}
        >
          Cancelled ({bookings.filter(b => ['CANCELLED', 'REJECTED'].includes(b.status)).length})
        </button>
      </div>

      {/* Bookings List */}
      {loading ? (
        <div className="py-20 flex flex-col items-center justify-center gap-3">
          <Loader2 className="w-8 h-8 text-rentora-indigo animate-spin" />
          <span className="text-xs text-rentora-slate font-medium">Loading your bookings...</span>
        </div>
      ) : filteredBookings.length === 0 ? (
        <div className="card text-center py-16 space-y-4">
          <div className="w-16 h-16 rounded-full bg-rentora-cloud flex items-center justify-center mx-auto text-rentora-slate">
            <CalendarIcon className="w-8 h-8" />
          </div>
          <h3 className="text-lg font-bold text-rentora-midnight">No reservations found</h3>
          <p className="text-xs text-rentora-slate max-w-sm mx-auto">
            You don't have any bookings in this section. Explore our marketplace to rent gear from verified owners.
          </p>
          <Link to="/marketplace" className="btn-secondary text-xs px-6 py-2.5 inline-block">
            Explore Marketplace
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredBookings.map((booking) => (
            <div
              key={booking.bookingId}
              className="card flex flex-col md:flex-row md:items-center justify-between gap-6 hover:shadow-elevated transition-all border-gray-100"
            >
              
              {/* Product Info */}
              <div className="flex items-start sm:items-center gap-4">
                <div className="w-20 h-20 rounded-2xl overflow-hidden bg-rentora-cloud border border-gray-100 shrink-0">
                  {booking.productImageUrl ? (
                    <img src={booking.productImageUrl} alt="" className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-rentora-slate">
                      <Package className="w-8 h-8 opacity-40" />
                    </div>
                  )}
                </div>

                <div className="space-y-1.5">
                  <div className="flex items-center gap-2">
                    {getStatusBadge(booking.status)}
                    <span className="text-xs text-rentora-slate">
                      Ref: #{booking.bookingId.substring(0, 8)}
                    </span>
                  </div>
                  <Link
                    to={`/products/${booking.productId}`}
                    className="text-base font-bold text-rentora-midnight hover:text-rentora-indigo transition-colors line-clamp-1"
                  >
                    {booking.productTitle}
                  </Link>
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-rentora-slate">
                    <span className="flex items-center gap-1 font-medium">
                      <CalendarIcon className="w-3.5 h-3.5 text-rentora-indigo" />
                      {booking.startDate} to {booking.endDate}
                    </span>
                    <span>•</span>
                    <span>Owner: <strong>{booking.ownerName}</strong></span>
                  </div>
                </div>
              </div>

              {/* Price & Actions */}
              <div className="flex flex-col sm:flex-row md:flex-col lg:flex-row items-start sm:items-center md:items-end lg:items-center gap-4 pt-4 md:pt-0 border-t md:border-t-0 border-gray-100 shrink-0">
                <div className="text-left md:text-right">
                  <span className="text-xs text-rentora-slate block">Total Escrow Amount</span>
                  <span className="text-xl font-extrabold text-rentora-midnight">
                    ₹{booking.total.toLocaleString('en-IN')}
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
                  
                  {/* Action 1: APPROVED -> Pay Now */}
                  {booking.status === 'APPROVED' && (
                    <button
                      onClick={() => setActivePaymentBooking(booking)}
                      className="btn-primary text-xs py-2.5 px-4 font-bold flex items-center gap-1.5 shadow-md shadow-rentora-indigo/20"
                    >
                      <CreditCard className="w-4 h-4" />
                      <span>Pay Escrow (₹{booking.total.toLocaleString('en-IN')})</span>
                    </button>
                  )}

                  {/* Action 2: PAID -> Confirm Pickup */}
                  {booking.status === 'PAID' && (
                    <button
                      onClick={() => handleHandover(booking.bookingId)}
                      disabled={actionLoading === booking.bookingId}
                      className="px-3.5 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-700 text-white text-xs font-bold transition-all shadow-sm flex items-center gap-1.5"
                    >
                      <CheckCircle2 className="w-4 h-4" />
                      <span>Acknowledge Pickup</span>
                    </button>
                  )}

                  {/* Action 3: ACTIVE -> Confirm Return */}
                  {booking.status === 'ACTIVE' && (
                    <button
                      onClick={() => handleReturn(booking.bookingId)}
                      disabled={actionLoading === booking.bookingId}
                      className="px-3.5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition-all shadow-sm flex items-center gap-1.5"
                    >
                      <RotateCcw className="w-4 h-4" />
                      <span>Confirm Return & Release Deposit</span>
                    </button>
                  )}

                  {/* Action 4: REQUESTED or APPROVED -> Cancel Request */}
                  {['REQUESTED', 'APPROVED'].includes(booking.status) && (
                    <button
                      onClick={() => handleCancel(booking.bookingId)}
                      disabled={actionLoading === booking.bookingId}
                      className="px-3 py-2 rounded-xl text-xs font-semibold text-rentora-coral hover:bg-red-50 transition-colors"
                    >
                      Cancel
                    </button>
                  )}

                  {/* Action 5: View Timeline */}
                  <button
                    onClick={() => handleViewTimeline(booking.bookingId)}
                    disabled={actionLoading === booking.bookingId}
                    className="p-2.5 rounded-xl border border-gray-200 text-rentora-slate hover:text-rentora-midnight hover:bg-rentora-cloud transition-colors"
                    title="View Timeline & Receipt"
                  >
                    <Clock className="w-4 h-4" />
                  </button>

                </div>
              </div>

            </div>
          ))}
        </div>
      )}

      {/* Razorpay Sandbox Payment Modal */}
      {activePaymentBooking && (
        <PaymentModal
          booking={activePaymentBooking}
          onClose={() => setActivePaymentBooking(null)}
          onSuccess={() => {
            setActivePaymentBooking(null);
            loadBookings();
          }}
        />
      )}

      {/* Timeline Modal */}
      {timelineBooking && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-rentora-midnight/60 backdrop-blur-sm animate-in fade-in">
          <div className="bg-white w-full max-w-xl rounded-3xl shadow-2xl overflow-hidden border border-gray-100 p-6 space-y-6 animate-in zoom-in-95 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-gray-100 pb-4">
              <div>
                <h3 className="text-lg font-bold text-rentora-midnight">Reservation Audit Timeline</h3>
                <span className="text-xs text-rentora-slate">Booking #{timelineBooking.bookingId}</span>
              </div>
              <button
                onClick={() => setTimelineBooking(null)}
                className="p-1.5 rounded-xl text-rentora-slate hover:bg-rentora-cloud"
              >
                <XCircle className="w-5 h-5" />
              </button>
            </div>

            {/* Price Breakdown in Timeline */}
            <div className="p-4 bg-rentora-cloud rounded-2xl space-y-2 text-xs">
              <div className="font-bold text-rentora-midnight text-sm mb-1">{timelineBooking.productTitle}</div>
              <div className="flex justify-between text-rentora-slate">
                <span>Rental Duration:</span>
                <span className="font-semibold text-rentora-midnight">{timelineBooking.startDate} to {timelineBooking.endDate}</span>
              </div>
              <div className="flex justify-between text-rentora-slate">
                <span>Rental Subtotal:</span>
                <span className="font-semibold text-rentora-midnight">₹{timelineBooking.rentalAmount.toLocaleString('en-IN')}</span>
              </div>
              <div className="flex justify-between text-rentora-slate">
                <span>Refundable Deposit:</span>
                <span className="font-semibold text-rentora-midnight">₹{timelineBooking.deposit.toLocaleString('en-IN')}</span>
              </div>
              <div className="flex justify-between text-rentora-slate">
                <span>Platform Fee + GST:</span>
                <span className="font-semibold text-rentora-midnight">₹{(timelineBooking.platformFee + timelineBooking.tax).toLocaleString('en-IN')}</span>
              </div>
              <div className="border-t border-gray-200 pt-2 flex justify-between font-bold text-rentora-midnight text-sm">
                <span>Total Escrow:</span>
                <span className="text-rentora-indigo">₹{timelineBooking.total.toLocaleString('en-IN')}</span>
              </div>
            </div>

            {/* Events Timeline */}
            <div className="space-y-4">
              <h4 className="text-xs uppercase tracking-wider font-bold text-rentora-slate">Activity History</h4>
              <div className="space-y-3 relative before:absolute before:inset-0 before:left-3 before:w-0.5 before:bg-gray-200">
                {timelineBooking.events.map((event) => (
                  <div key={event.eventId} className="relative flex items-start gap-3 pl-7">
                    <span className="absolute left-1.5 top-1.5 w-3.5 h-3.5 rounded-full bg-rentora-indigo border-2 border-white shadow-sm"></span>
                    <div className="space-y-0.5 text-xs">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-rentora-midnight">{event.newStatus}</span>
                        <span className="text-[11px] text-rentora-slate">• by {event.actorName}</span>
                      </div>
                      <p className="text-rentora-slate">{event.note}</p>
                      <span className="text-[10px] text-rentora-slate/70 block">
                        {new Date(event.createdAt).toLocaleString()}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <button
              onClick={() => setTimelineBooking(null)}
              className="btn-secondary w-full text-xs py-2.5"
            >
              Close
            </button>
          </div>
        </div>
      )}

    </div>
  );
};
