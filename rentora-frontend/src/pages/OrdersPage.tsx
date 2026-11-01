import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { 
  Package, 
  Clock, 
  AlertCircle, 
  ArrowRight, 
  FileText, 
  RefreshCw,
  ShieldCheck,
  CheckCircle2,
  XCircle,
  ExternalLink
} from 'lucide-react';
import { api } from '../services/api';
import { Order } from '../types/order';

export const OrdersPage: React.FC = () => {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'ALL' | 'UPCOMING' | 'ACTIVE' | 'COMPLETED' | 'CANCELLED'>('ALL');

  useEffect(() => {
    fetchOrders();
  }, []);

  const fetchOrders = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await api.getOrders();
      setOrders(data || []);
    } catch (err: any) {
      console.error('Failed to fetch orders:', err);
      setError(err?.response?.data?.message || 'Failed to load your rentals');
    } finally {
      setLoading(false);
    }
  };

  const filteredOrders = orders.filter((order) => {
    if (activeTab === 'ALL') return true;
    if (activeTab === 'UPCOMING') return order.status === 'CONFIRMED' || order.status === 'PENDING';
    if (activeTab === 'ACTIVE') return order.status === 'ACTIVE';
    if (activeTab === 'COMPLETED') return order.status === 'COMPLETED';
    if (activeTab === 'CANCELLED') return order.status === 'CANCELLED';
    return true;
  });

  const getStatusBadge = (status: Order['status']) => {
    switch (status) {
      case 'CONFIRMED':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
            Confirmed
          </span>
        );
      case 'ACTIVE':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-indigo-50 text-rentora-indigo border border-indigo-200">
            <Clock className="w-3.5 h-3.5 text-rentora-indigo" />
            In Rental
          </span>
        );
      case 'PENDING':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-amber-50 text-amber-700 border border-amber-200">
            <Clock className="w-3.5 h-3.5 text-amber-500" />
            Payment Pending
          </span>
        );
      case 'COMPLETED':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-gray-100 text-gray-700 border border-gray-200">
            <ShieldCheck className="w-3.5 h-3.5 text-gray-500" />
            Completed
          </span>
        );
      case 'CANCELLED':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-rose-50 text-rose-700 border border-rose-200">
            <XCircle className="w-3.5 h-3.5 text-rose-500" />
            Cancelled
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-gray-100 text-gray-700">
            {status}
          </span>
        );
    }
  };

  const handleDownloadInvoice = (order: Order) => {
    alert(`Downloading verified invoice for Order #${order.orderNumber}. All calculations include GST and escrow deposit.`);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-rentora-midnight tracking-tight">
            My Rentals & Orders
          </h1>
          <p className="text-sm text-rentora-slate mt-1">
            Track active equipment rentals, upcoming pickups, and past rental history
          </p>
        </div>
        
        <div className="flex items-center gap-2">
          <button 
            onClick={fetchOrders}
            className="p-2 rounded-xl border border-gray-200 text-rentora-slate hover:text-rentora-midnight hover:bg-white transition-colors"
            title="Refresh Orders"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          </button>
          <Link
            to="/marketplace"
            className="btn-primary text-sm px-4 py-2 flex items-center gap-1.5"
          >
            <Package className="w-4 h-4" />
            <span>Rent More Gear</span>
          </Link>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-2 border-b border-gray-200 overflow-x-auto pb-px">
        {(['ALL', 'UPCOMING', 'ACTIVE', 'COMPLETED', 'CANCELLED'] as const).map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`px-4 py-2.5 text-sm font-semibold rounded-t-xl transition-all whitespace-nowrap ${
              activeTab === tab
                ? 'text-rentora-indigo border-b-2 border-rentora-indigo bg-indigo-50/50'
                : 'text-rentora-slate hover:text-rentora-midnight hover:bg-gray-50'
            }`}
          >
            {tab.charAt(0) + tab.slice(1).toLowerCase()}
            <span className={`ml-2 px-2 py-0.5 rounded-full text-xs ${
              activeTab === tab ? 'bg-rentora-indigo text-white' : 'bg-gray-100 text-rentora-slate'
            }`}>
              {tab === 'ALL'
                ? orders.length
                : tab === 'UPCOMING'
                ? orders.filter(o => o.status === 'CONFIRMED' || o.status === 'PENDING').length
                : tab === 'ACTIVE'
                ? orders.filter(o => o.status === 'ACTIVE').length
                : tab === 'COMPLETED'
                ? orders.filter(o => o.status === 'COMPLETED').length
                : orders.filter(o => o.status === 'CANCELLED').length}
            </span>
          </button>
        ))}
      </div>

      {/* Content */}
      {loading ? (
        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm animate-pulse space-y-4">
              <div className="h-5 bg-gray-200 rounded w-1/4"></div>
              <div className="h-16 bg-gray-100 rounded-xl"></div>
              <div className="h-8 bg-gray-200 rounded w-1/3"></div>
            </div>
          ))}
        </div>
      ) : error ? (
        <div className="bg-rose-50 border border-rose-200 rounded-2xl p-6 text-center space-y-3">
          <AlertCircle className="w-8 h-8 text-rose-500 mx-auto" />
          <h3 className="font-semibold text-rose-900">Failed to load orders</h3>
          <p className="text-sm text-rose-700">{error}</p>
          <button onClick={fetchOrders} className="btn-secondary text-xs px-4 py-2">
            Try Again
          </button>
        </div>
      ) : filteredOrders.length === 0 ? (
        <div className="bg-white rounded-2xl border border-gray-100 p-12 text-center space-y-4 shadow-sm">
          <div className="w-16 h-16 rounded-2xl bg-rentora-cloud mx-auto flex items-center justify-center text-rentora-slate">
            <Package className="w-8 h-8" />
          </div>
          <h3 className="text-lg font-bold text-rentora-midnight">No rentals in this category</h3>
          <p className="text-sm text-rentora-slate max-w-sm mx-auto">
            Browse high-demand cameras, power tools, camping gear, and appliances available nearby.
          </p>
          <Link to="/marketplace" className="btn-primary inline-flex items-center gap-2 text-sm px-5 py-2.5">
            <span>Explore Marketplace</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredOrders.map((order) => {
            const firstItem = order.items && order.items.length > 0 ? order.items[0] : null;

            return (
              <div
                key={order.orderId}
                className="bg-white rounded-2xl border border-gray-100 p-5 sm:p-6 shadow-sm hover:shadow-md transition-shadow"
              >
                {/* Card Header */}
                <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-gray-100">
                  <div className="flex items-center gap-3">
                    <span className="font-mono text-xs font-semibold text-rentora-slate bg-rentora-cloud px-2.5 py-1 rounded-md">
                      #{order.orderNumber}
                    </span>
                    <span className="text-xs text-rentora-slate">
                      Ordered on {new Date(order.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                    </span>
                  </div>
                  {getStatusBadge(order.status)}
                </div>

                {/* Card Body */}
                <div className="py-4 flex flex-col md:flex-row md:items-center justify-between gap-6">
                  <div className="flex items-start gap-4">
                    {firstItem?.primaryImageUrl ? (
                      <img
                        src={firstItem.primaryImageUrl}
                        alt={firstItem.productTitle}
                        className="w-20 h-20 rounded-xl object-cover bg-rentora-cloud border border-gray-100 shrink-0"
                      />
                    ) : (
                      <div className="w-20 h-20 rounded-xl bg-rentora-cloud border border-gray-100 flex items-center justify-center text-rentora-indigo shrink-0">
                        <Package className="w-8 h-8 opacity-60" />
                      </div>
                    )}
                    <div className="space-y-1.5">
                      <Link
                        to={firstItem ? `/products/${firstItem.productId}` : '/marketplace'}
                        className="font-bold text-rentora-midnight hover:text-rentora-indigo transition-colors line-clamp-1 text-base flex items-center gap-1.5"
                      >
                        <span>{firstItem ? firstItem.productTitle : `Order #${order.orderNumber}`}</span>
                        <ExternalLink className="w-3.5 h-3.5 text-rentora-slate" />
                      </Link>

                      {firstItem && (
                        <div className="text-xs text-rentora-slate">
                          Duration: <span className="font-semibold text-rentora-midnight">{firstItem.tenureDays} days</span> • ₹{firstItem.dailyPrice}/day
                        </div>
                      )}

                      {order.items && order.items.length > 1 && (
                        <div className="text-xs text-rentora-indigo font-medium">
                          + {order.items.length - 1} other item(s) in this order
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Amount breakdown */}
                  <div className="flex flex-col md:items-end justify-center bg-rentora-cloud/50 p-4 rounded-xl md:bg-transparent md:p-0">
                    <div className="text-xs text-rentora-slate">Total Amount Paid</div>
                    <div className="text-xl font-extrabold text-rentora-midnight">
                      ₹{order.finalAmount.toLocaleString('en-IN')}
                    </div>
                    <div className="text-[11px] text-rentora-slate">
                      Rent: ₹{order.totalRent} • Deposit: ₹{order.totalDeposit} • Fee: ₹{order.totalFee}
                    </div>
                  </div>
                </div>

                {/* Card Actions */}
                <div className="pt-4 border-t border-gray-100 flex flex-wrap items-center justify-between gap-3">
                  <div className="text-xs text-emerald-700 flex items-center gap-1.5 font-medium">
                    <ShieldCheck className="w-4 h-4 text-rentora-teal" />
                    <span>Deposit 100% refundable upon verified return</span>
                  </div>

                  <div className="flex items-center gap-2 ml-auto">
                    <button
                      onClick={() => handleDownloadInvoice(order)}
                      className="px-3 py-1.5 rounded-xl border border-gray-200 text-xs font-semibold text-rentora-midnight hover:bg-gray-50 flex items-center gap-1.5 transition-colors"
                    >
                      <FileText className="w-3.5 h-3.5 text-rentora-slate" />
                      <span>Invoice</span>
                    </button>

                    {firstItem && (
                      <Link
                        to={`/products/${firstItem.productId}`}
                        className="btn-primary text-xs px-4 py-1.5 flex items-center gap-1"
                      >
                        <span>View Listing</span>
                      </Link>
                    )}
                  </div>
                </div>

              </div>
            );
          })}
        </div>
      )}

    </div>
  );
};
