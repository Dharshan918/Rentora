import React, { useState, useEffect } from 'react';
import { ProductSummary, Category } from '../types/product';
import { api } from '../services/api';
import { 
  ShieldCheck, 
  Check, 
  X, 
  AlertTriangle, 
  Plus, 
  FolderTree, 
  Loader2, 
  Clock,
  Eye
} from 'lucide-react';
import { Link } from 'react-router-dom';

export const AdminModerationPage: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'MODERATION' | 'CATEGORIES'>('MODERATION');

  // Moderation state
  const [pendingListings, setPendingListings] = useState<ProductSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [rejectingId, setRejectingId] = useState<string | null>(null);
  const [rejectReason, setRejectReason] = useState('Violates community rental guidelines');
  const [actionLoading, setActionLoading] = useState<string | null>(null);

  // Category state
  const [categories, setCategories] = useState<Category[]>([]);
  const [newCatName, setNewCatName] = useState('');
  const [newCatSlug, setNewCatSlug] = useState('');
  const [newCatParent, setNewCatParent] = useState('');
  const [creatingCategory, setCreatingCategory] = useState(false);

  const loadPending = async () => {
    try {
      const res = await api.getAdminPendingProducts();
      setPendingListings(res.content);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const loadCategories = async () => {
    try {
      const cats = await api.getFlatCategories();
      setCategories(cats);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    loadPending();
    loadCategories();
  }, []);

  const handleApprove = async (id: string) => {
    setActionLoading(id);
    try {
      await api.approveProduct(id);
      await loadPending();
    } catch {
      alert("Failed to approve product");
    } finally {
      setActionLoading(null);
    }
  };

  const handleReject = async () => {
    if (!rejectingId) return;
    setActionLoading(rejectingId);
    try {
      await api.rejectProduct(rejectingId, rejectReason);
      setRejectingId(null);
      await loadPending();
    } catch {
      alert("Failed to reject product");
    } finally {
      setActionLoading(null);
    }
  };

  const handleCreateCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCatName || !newCatSlug) return;
    setCreatingCategory(true);
    try {
      await api.createCategory({
        name: newCatName,
        slug: newCatSlug,
        parentId: newCatParent || undefined,
      });
      setNewCatName('');
      setNewCatSlug('');
      setNewCatParent('');
      await loadCategories();
      alert("Category created successfully!");
    } catch {
      alert("Failed to create category");
    } finally {
      setCreatingCategory(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      
      {/* Header */}
      <div>
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-red-100 text-red-800 border border-red-200 mb-2">
          <ShieldCheck className="w-3.5 h-3.5 text-rentora-coral" />
          <span>Administrator Operations Console</span>
        </div>
        <h1 className="text-3xl font-extrabold text-rentora-midnight tracking-tight">
          Admin Moderation & Governance
        </h1>
        <p className="text-sm text-rentora-slate">
          Review pending product submissions, enforce community policies, and manage catalog taxonomy
        </p>
      </div>

      {/* Tab Switcher */}
      <div className="flex border-b border-gray-200 gap-6">
        <button
          onClick={() => setActiveTab('MODERATION')}
          className={`pb-3 text-sm font-bold flex items-center gap-2 border-b-2 transition-colors ${
            activeTab === 'MODERATION'
              ? 'border-rentora-indigo text-rentora-indigo'
              : 'border-transparent text-rentora-slate hover:text-rentora-midnight'
          }`}
        >
          <Clock className="w-4 h-4" />
          Pending Submissions ({pendingListings.length})
        </button>
        <button
          onClick={() => setActiveTab('CATEGORIES')}
          className={`pb-3 text-sm font-bold flex items-center gap-2 border-b-2 transition-colors ${
            activeTab === 'CATEGORIES'
              ? 'border-rentora-indigo text-rentora-indigo'
              : 'border-transparent text-rentora-slate hover:text-rentora-midnight'
          }`}
        >
          <FolderTree className="w-4 h-4" />
          Categories Management
        </button>
      </div>

      {/* Tab 1: Moderation Queue */}
      {activeTab === 'MODERATION' && (
        <div className="card !p-0 overflow-hidden">
          {loading ? (
            <div className="p-12 text-center">
              <Loader2 className="w-8 h-8 text-rentora-indigo animate-spin mx-auto" />
            </div>
          ) : pendingListings.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-rentora-cloud border-b border-gray-200 text-xs font-bold uppercase text-rentora-slate">
                  <tr>
                    <th className="py-3 px-4">Item</th>
                    <th className="py-3 px-4">Category</th>
                    <th className="py-3 px-4">Daily Rate</th>
                    <th className="py-3 px-4">Location</th>
                    <th className="py-3 px-4 text-right">Moderation Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {pendingListings.map((p) => (
                    <tr key={p.productId} className="hover:bg-rentora-cloud/40 transition-colors">
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-3">
                          <div className="w-12 h-12 rounded-lg bg-rentora-midnight overflow-hidden shrink-0">
                            {p.primaryImageUrl ? (
                              <img src={p.primaryImageUrl} alt="" className="w-full h-full object-cover" />
                            ) : (
                              <div className="w-full h-full flex items-center justify-center text-xs text-rentora-slate font-bold">
                                No Pic
                              </div>
                            )}
                          </div>
                          <div>
                            <div className="font-semibold text-rentora-midnight">{p.title}</div>
                            <div className="text-xs text-rentora-slate">{p.condition}</div>
                          </div>
                        </div>
                      </td>

                      <td className="py-3 px-4 text-xs font-medium text-rentora-slate">
                        {p.categoryName}
                      </td>

                      <td className="py-3 px-4 font-bold text-rentora-midnight">
                        ₹{p.dailyPrice}
                      </td>

                      <td className="py-3 px-4 text-xs text-rentora-slate">
                        {p.area ? `${p.area}, ` : ''}{p.city}
                      </td>

                      <td className="py-3 px-4 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <Link
                            to={`/products/${p.productId}`}
                            className="p-1.5 rounded-lg text-rentora-slate hover:text-rentora-indigo hover:bg-rentora-cloud"
                            title="Inspect Details"
                          >
                            <Eye className="w-4 h-4" />
                          </Link>

                          <button
                            onClick={() => handleApprove(p.productId)}
                            disabled={actionLoading === p.productId}
                            className="px-3 py-1.5 rounded-xl bg-rentora-teal text-white text-xs font-bold hover:bg-teal-600 transition-colors flex items-center gap-1 shadow-sm"
                          >
                            <Check className="w-3.5 h-3.5" />
                            Approve
                          </button>

                          <button
                            onClick={() => setRejectingId(p.productId)}
                            disabled={actionLoading === p.productId}
                            className="px-3 py-1.5 rounded-xl bg-red-50 text-rentora-coral border border-red-200 text-xs font-bold hover:bg-red-100 transition-colors flex items-center gap-1"
                          >
                            <X className="w-3.5 h-3.5" />
                            Reject
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="p-12 text-center space-y-2">
              <ShieldCheck className="w-12 h-12 text-rentora-teal mx-auto" />
              <h3 className="font-bold text-rentora-midnight">Moderation Queue is Clear</h3>
              <p className="text-xs text-rentora-slate">All user listings have been reviewed and approved.</p>
            </div>
          )}
        </div>
      )}

      {/* Tab 2: Category Management */}
      {activeTab === 'CATEGORIES' && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          
          {/* Add Category Form */}
          <div className="card space-y-4 md:col-span-1">
            <h3 className="font-bold text-base text-rentora-midnight flex items-center gap-2">
              <Plus className="w-4 h-4 text-rentora-indigo" />
              Add Category
            </h3>
            <form onSubmit={handleCreateCategory} className="space-y-3">
              <div>
                <label className="block text-xs font-semibold uppercase text-rentora-midnight mb-1">Category Name</label>
                <input
                  type="text"
                  required
                  value={newCatName}
                  onChange={(e) => {
                    setNewCatName(e.target.value);
                    setNewCatSlug(e.target.value.toLowerCase().replace(/[^a-z0-9]+/g, '-'));
                  }}
                  className="input-field !text-xs !py-2"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase text-rentora-midnight mb-1">Slug</label>
                <input
                  type="text"
                  required
                  value={newCatSlug}
                  onChange={(e) => setNewCatSlug(e.target.value)}
                  className="input-field !text-xs !py-2"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase text-rentora-midnight mb-1">Parent (Optional)</label>
                <select
                  value={newCatParent}
                  onChange={(e) => setNewCatParent(e.target.value)}
                  className="input-field !text-xs !py-2"
                >
                  <option value="">No Parent (Root Category)</option>
                  {categories.map((c) => (
                    <option key={c.categoryId} value={c.categoryId}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>

              <button type="submit" disabled={creatingCategory} className="btn-primary w-full text-xs py-2 mt-2">
                {creatingCategory ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Create Category'}
              </button>
            </form>
          </div>

          {/* Categories List */}
          <div className="card md:col-span-2 space-y-3">
            <h3 className="font-bold text-base text-rentora-midnight">Existing Categories ({categories.length})</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-96 overflow-y-auto">
              {categories.map((c) => (
                <div key={c.categoryId} className="p-3 rounded-xl bg-rentora-cloud border border-gray-100 flex items-center justify-between text-xs">
                  <div>
                    <span className="font-bold text-rentora-midnight">{c.name}</span>
                    <span className="text-[10px] text-rentora-slate block font-mono">slug: {c.slug}</span>
                  </div>
                  {c.parentId && (
                    <span className="px-2 py-0.5 rounded-full text-[10px] bg-gray-200 text-gray-700">Sub</span>
                  )}
                </div>
              ))}
            </div>
          </div>

        </div>
      )}

      {/* Reject Modal */}
      {rejectingId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="fixed inset-0 bg-black/40 backdrop-blur-sm" onClick={() => setRejectingId(null)}></div>
          <div className="card w-full max-w-md relative z-10 space-y-4">
            <h3 className="font-bold text-base text-rentora-midnight flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-rentora-coral" />
              Reject Product Submission
            </h3>
            <p className="text-xs text-rentora-slate">
              Please specify the reason for rejection. This rationale will be sent to the owner and logged in audit records.
            </p>
            <textarea
              rows={3}
              value={rejectReason}
              onChange={(e) => setRejectReason(e.target.value)}
              className="input-field text-xs resize-none"
            ></textarea>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={handleReject}
                className="btn-primary !bg-rentora-coral text-xs w-full py-2"
              >
                Confirm Rejection
              </button>
              <button
                type="button"
                onClick={() => setRejectingId(null)}
                className="btn-secondary text-xs py-2"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
