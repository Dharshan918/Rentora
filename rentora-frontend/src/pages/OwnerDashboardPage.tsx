import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ProductSummary, AvailabilityRange } from '../types/product';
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
  ShieldAlert
} from 'lucide-react';

export const OwnerDashboardPage: React.FC = () => {
  const [listings, setListings] = useState<ProductSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState<string | null>(null);
  const [activeModalProduct, setActiveModalProduct] = useState<ProductSummary | null>(null);
  const [blockedRanges, setBlockedRanges] = useState<AvailabilityRange[]>([]);
  const [newStart, setNewStart] = useState('');
  const [newEnd, setNewEnd] = useState('');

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

  useEffect(() => {
    loadListings();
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
    } catch {
      setBlockedRanges([]);
    }
  };

  const handleAddBlockedRange = async () => {
    if (!activeModalProduct || !newStart || !newEnd) return;
    const updated = [
      ...blockedRanges,
      { startDate: newStart, endDate: newEnd, status: 'BLOCKED' },
    ];
    try {
      const res = await api.setAvailability(activeModalProduct.productId, updated);
      setBlockedRanges(res);
      setNewStart('');
      setNewEnd('');
    } catch {
      alert("Failed to save blocked date range");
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

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-rentora-midnight tracking-tight">Owner Dashboard</h1>
          <p className="text-sm text-rentora-slate">Manage your active listings, inventory status, and blocked dates</p>
        </div>
        <Link to="/listings/new" className="btn-primary text-sm px-5 inline-flex self-start sm:self-auto">
          <Plus className="w-4 h-4" />
          Add New Product
        </Link>
      </div>

      {/* Listings Table / Cards */}
      <div className="card !p-0 overflow-hidden border border-gray-100">
        
        {loading ? (
          <div className="p-12 text-center">
            <Loader2 className="w-8 h-8 text-rentora-indigo animate-spin mx-auto" />
          </div>
        ) : listings.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-rentora-cloud border-b border-gray-200 text-xs font-bold uppercase text-rentora-slate">
                <tr>
                  <th className="py-3 px-4">Item</th>
                  <th className="py-3 px-4">Category</th>
                  <th className="py-3 px-4">Daily Rate</th>
                  <th className="py-3 px-4">Deposit</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {listings.map((item) => (
                  <tr key={item.productId} className="hover:bg-rentora-cloud/40 transition-colors">
                    
                    {/* Item */}
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-3">
                        <div className="w-12 h-12 rounded-lg bg-rentora-midnight overflow-hidden shrink-0">
                          {item.primaryImageUrl ? (
                            <img src={item.primaryImageUrl} alt="" className="w-full h-full object-cover" />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center text-rentora-slate text-xs font-bold">
                              No Pic
                            </div>
                          )}
                        </div>
                        <div>
                          <div className="font-semibold text-rentora-midnight line-clamp-1">{item.title}</div>
                          <div className="text-xs text-rentora-slate">{item.area ? `${item.area}, ` : ''}{item.city}</div>
                        </div>
                      </div>
                    </td>

                    {/* Category */}
                    <td className="py-3 px-4 text-xs font-medium text-rentora-slate">
                      {item.categoryName}
                    </td>

                    {/* Daily Rate */}
                    <td className="py-3 px-4 font-bold text-rentora-midnight">
                      ₹{item.dailyPrice}
                    </td>

                    {/* Deposit */}
                    <td className="py-3 px-4 text-xs text-rentora-slate font-medium">
                      ₹{item.deposit}
                    </td>

                    {/* Status Chip */}
                    <td className="py-3 px-4">
                      {getStatusBadge(item.status)}
                    </td>

                    {/* Actions */}
                    <td className="py-3 px-4 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        
                        {/* View Public Details */}
                        {item.status === 'ACTIVE' && (
                          <Link
                            to={`/products/${item.productId}`}
                            className="p-1.5 rounded-lg text-rentora-slate hover:text-rentora-indigo hover:bg-rentora-cloud"
                            title="View Public Page"
                          >
                            <Eye className="w-4 h-4" />
                          </Link>
                        )}

                        {/* Calendar Manager Button */}
                        <button
                          onClick={() => openCalendarModal(item)}
                          className="p-1.5 rounded-lg text-rentora-slate hover:text-rentora-indigo hover:bg-rentora-cloud"
                          title="Manage Blocked Availability Dates"
                        >
                          <CalendarIcon className="w-4 h-4" />
                        </button>

                        {/* Edit Button */}
                        <Link
                          to={`/listings/${item.productId}/edit`}
                          className="p-1.5 rounded-lg text-rentora-slate hover:text-rentora-indigo hover:bg-rentora-cloud"
                          title="Edit Listing"
                        >
                          <Edit className="w-4 h-4" />
                        </Link>

                        {/* Pause / Resume Controls */}
                        {item.status === 'ACTIVE' && (
                          <button
                            onClick={() => handlePause(item.productId)}
                            disabled={actionLoading === item.productId}
                            className="p-1.5 rounded-lg text-rentora-slate hover:text-rentora-amber hover:bg-amber-50"
                            title="Pause Listing"
                          >
                            <PauseCircle className="w-4 h-4" />
                          </button>
                        )}

                        {item.status === 'PAUSED' && (
                          <button
                            onClick={() => handleResume(item.productId)}
                            disabled={actionLoading === item.productId}
                            className="p-1.5 rounded-lg text-rentora-teal hover:bg-teal-50"
                            title="Resume Listing"
                          >
                            <PlayCircle className="w-4 h-4" />
                          </button>
                        )}

                      </div>
                    </td>

                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="p-12 text-center space-y-3">
            <h3 className="font-bold text-rentora-midnight">No listings created yet</h3>
            <p className="text-sm text-rentora-slate max-w-sm mx-auto">
              You haven't listed any items for rent. Click below to add your first product.
            </p>
            <Link to="/listings/new" className="btn-primary text-xs px-4 py-2 inline-flex">
              <Plus className="w-4 h-4" />
              Create First Listing
            </Link>
          </div>
        )}

      </div>

      {/* Blocked Dates Modal */}
      {activeModalProduct && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="fixed inset-0 bg-black/40 backdrop-blur-sm" onClick={() => setActiveModalProduct(null)}></div>
          <div className="card w-full max-w-md relative z-10 space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-gray-100">
              <h3 className="font-bold text-base text-rentora-midnight">
                Manage Blocked Dates
              </h3>
              <button onClick={() => setActiveModalProduct(null)} className="text-rentora-slate hover:text-rentora-midnight">
                ✕
              </button>
            </div>

            <div className="text-xs text-rentora-slate">
              Block personal maintenance or vacation dates for <strong>{activeModalProduct.title}</strong>:
            </div>

            {/* Existing Blocked Ranges */}
            <div className="space-y-1.5 max-h-40 overflow-y-auto">
              {blockedRanges.map((r, i) => (
                <div key={i} className="p-2 rounded-lg bg-rentora-cloud border border-gray-200 text-xs flex justify-between items-center">
                  <span>{r.startDate} to {r.endDate}</span>
                  <span className="font-bold text-[10px] text-amber-700">{r.status}</span>
                </div>
              ))}
              {blockedRanges.length === 0 && (
                <div className="text-xs text-rentora-slate text-center py-2">No blocked dates set.</div>
              )}
            </div>

            {/* Add New Range */}
            <div className="grid grid-cols-2 gap-2 pt-2 border-t border-gray-100">
              <div>
                <span className="text-[10px] text-rentora-slate block">From Date</span>
                <input
                  type="date"
                  value={newStart}
                  min={new Date().toISOString().split('T')[0]}
                  onChange={(e) => setNewStart(e.target.value)}
                  className="input-field !text-xs !py-1.5 !px-2"
                />
              </div>
              <div>
                <span className="text-[10px] text-rentora-slate block">To Date</span>
                <input
                  type="date"
                  value={newEnd}
                  min={newStart || new Date().toISOString().split('T')[0]}
                  onChange={(e) => setNewEnd(e.target.value)}
                  className="input-field !text-xs !py-1.5 !px-2"
                />
              </div>
            </div>

            <div className="flex gap-2 pt-2">
              <button
                type="button"
                onClick={handleAddBlockedRange}
                className="btn-primary text-xs w-full py-2"
              >
                Add Blocked Range
              </button>
              <button
                type="button"
                onClick={() => setActiveModalProduct(null)}
                className="btn-secondary text-xs py-2"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
