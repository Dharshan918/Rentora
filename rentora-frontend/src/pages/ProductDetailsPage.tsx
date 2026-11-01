import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ProductDetail, ProductImage, AvailabilityRange } from '../types/product';
import { api } from '../services/api';
import { 
  MapPin, 
  ShieldCheck, 
  Calendar as CalendarIcon, 
  Sparkles, 
  ChevronLeft, 
  AlertCircle, 
  Loader2,
  Clock,
  FileText
} from 'lucide-react';

export const ProductDetailsPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [product, setProduct] = useState<ProductDetail | null>(null);
  const [selectedImage, setSelectedImage] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!id) return;
    setLoading(true);
    api.getProduct(id)
      .then((data: ProductDetail) => {
        setProduct(data);
        if (data.images && data.images.length > 0) {
          setSelectedImage(data.images[0].url);
        }
      })
      .catch((err: any) => {
        setError(err.message || 'Failed to load product details');
      })
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center">
        <Loader2 className="w-8 h-8 text-rentora-indigo animate-spin" />
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center space-y-4">
        <AlertCircle className="w-12 h-12 text-rentora-coral mx-auto" />
        <h2 className="text-2xl font-bold text-rentora-midnight">{error || 'Product not found'}</h2>
        <Link to="/marketplace" className="btn-secondary text-sm inline-flex">
          <ChevronLeft className="w-4 h-4" /> Back to Marketplace
        </Link>
      </div>
    );
  }

  const conditionLabels: Record<string, string> = {
    NEW: 'Brand New',
    LIKE_NEW: 'Like New (Mint)',
    GOOD: 'Good Condition',
    FAIR: 'Fair / Usable',
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      
      {/* Breadcrumb Navigation */}
      <div className="flex items-center gap-2 text-xs text-rentora-slate">
        <Link to="/marketplace" className="hover:text-rentora-indigo flex items-center gap-1">
          <ChevronLeft className="w-3.5 h-3.5" />
          Marketplace
        </Link>
        <span>/</span>
        <span className="text-rentora-indigo font-medium">{product.category.name}</span>
        <span>/</span>
        <span className="truncate max-w-[200px] text-rentora-midnight font-medium">{product.title}</span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
        
        {/* Left Column (2 cols on large screen): Photos + Description */}
        <div className="lg:col-span-2 space-y-8">
          
          {/* Main Gallery */}
          <div className="card !p-3 space-y-3">
            <div className="aspect-[16/10] w-full rounded-xl overflow-hidden bg-rentora-midnight relative">
              {selectedImage ? (
                <img
                  src={selectedImage}
                  alt={product.title}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center text-rentora-slate p-8 text-center">
                  <Sparkles className="w-12 h-12 text-rentora-teal mb-2" />
                  <span className="text-sm text-rentora-lavender">Verified Listing Photography</span>
                </div>
              )}
            </div>

            {/* Thumbnail Row */}
            {product.images && product.images.length > 1 && (
              <div className="flex gap-2.5 overflow-x-auto pb-1">
                {product.images.map((img: ProductImage) => (
                  <button
                    key={img.imageId}
                    onClick={() => setSelectedImage(img.url)}
                    className={`w-20 h-16 rounded-lg overflow-hidden shrink-0 border-2 transition-all ${
                      selectedImage === img.url ? 'border-rentora-indigo scale-95 shadow-sm' : 'border-transparent opacity-70 hover:opacity-100'
                    }`}
                  >
                    <img src={img.url} alt="" className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Product Description */}
          <div className="card space-y-4">
            <h2 className="text-xl font-bold text-rentora-midnight">Product Overview</h2>
            <div className="text-sm text-rentora-slate whitespace-pre-line leading-relaxed">
              {product.description}
            </div>
          </div>

          {/* Rental Terms & Conditions */}
          {product.rentalTerms && (
            <div className="card space-y-3 border-rentora-lavender/30 bg-rentora-cloud/40">
              <h3 className="text-base font-bold text-rentora-midnight flex items-center gap-2">
                <FileText className="w-4 h-4 text-rentora-indigo" />
                Owner's Rental Terms
              </h3>
              <p className="text-xs text-rentora-slate leading-relaxed">
                {product.rentalTerms}
              </p>
            </div>
          )}

          {/* Availability Calendar (UC-06) */}
          <div className="card space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold text-rentora-midnight flex items-center gap-2">
                  <CalendarIcon className="w-4 h-4 text-rentora-indigo" />
                  Availability & Blocked Dates
                </h3>
                <p className="text-xs text-rentora-slate mt-0.5">
                  Dates marked in amber/coral are unavailable or reserved.
                </p>
              </div>
            </div>

            {product.blockedRanges && product.blockedRanges.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {product.blockedRanges.map((block: AvailabilityRange, idx: number) => (
                  <div key={idx} className="p-3 rounded-xl border border-amber-200 bg-amber-50/50 flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2">
                      <Clock className="w-3.5 h-3.5 text-rentora-amber" />
                      <span className="font-medium text-rentora-midnight">
                        {block.startDate} to {block.endDate}
                      </span>
                    </div>
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-rentora-amber/20 text-amber-800">
                      {block.status}
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <div className="p-4 rounded-xl bg-rentora-teal/10 border border-rentora-teal/30 text-xs text-teal-900 flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-rentora-teal" />
                <span>Currently open for rentals with no blocked maintenance dates!</span>
              </div>
            )}
          </div>

        </div>

        {/* Right Column: Sticky Pricing & Action Card */}
        <div className="lg:col-span-1 space-y-6 lg:sticky lg:top-24">
          
          <div className="card space-y-6 border border-gray-200 shadow-elevated">
            
            {/* Header / Badges */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-rentora-indigo/10 text-rentora-indigo">
                  {conditionLabels[product.condition] || product.condition}
                </span>
                <span className="text-xs text-rentora-teal font-semibold flex items-center gap-1">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  Verified
                </span>
              </div>

              <h1 className="text-2xl font-bold text-rentora-midnight tracking-tight leading-tight">
                {product.title}
              </h1>

              <div className="flex items-center gap-1.5 text-xs text-rentora-slate">
                <MapPin className="w-3.5 h-3.5 text-rentora-slate shrink-0" />
                <span>{product.area ? `${product.area}, ${product.city}` : product.city}</span>
              </div>
            </div>

            {/* Pricing Section */}
            <div className="p-4 rounded-2xl bg-rentora-cloud space-y-3">
              <div className="flex items-baseline justify-between">
                <span className="text-xs text-rentora-slate">Daily Rental Rate</span>
                <div className="text-2xl font-extrabold text-rentora-midnight">
                  ₹{Number(product.dailyPrice).toLocaleString('en-IN')}{' '}
                  <span className="text-xs font-normal text-rentora-slate">/ day</span>
                </div>
              </div>

              <div className="flex items-baseline justify-between text-xs text-rentora-slate pt-2 border-t border-gray-200">
                <span>Refundable Deposit</span>
                <span className="font-semibold text-rentora-midnight">
                  ₹{Number(product.deposit).toLocaleString('en-IN')}
                </span>
              </div>

              <div className="text-[11px] text-rentora-slate pt-1 leading-snug">
                * Security deposit is fully protected and refunded upon safe return of the item.
              </div>
            </div>

            {/* Booking CTA (Disabled until Phase 3) */}
            <div className="space-y-2">
              <button
                disabled
                className="btn-primary w-full opacity-60 cursor-not-allowed py-3.5 text-sm flex-col gap-0.5"
                title="Booking & payment flow is launching in Phase 3"
              >
                <span>Request to Rent</span>
                <span className="text-[10px] font-normal opacity-90">
                  (Booking & Payments Launching in Phase 3)
                </span>
              </button>
              <div className="text-[11px] text-center text-rentora-slate">
                Phase 2 marketplace viewing enabled. Transactions unlock in Phase 3.
              </div>
            </div>

            {/* Owner Mini-Profile */}
            <div className="pt-4 border-t border-gray-100 flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-rentora-lavender/30 flex items-center justify-center text-rentora-indigo font-bold text-sm">
                {product.owner.name.charAt(0).toUpperCase()}
              </div>
              <div className="flex-1 truncate">
                <div className="text-xs text-rentora-slate">Listed by</div>
                <div className="text-sm font-bold text-rentora-midnight truncate">{product.owner.name}</div>
              </div>
              <div className="text-[10px] text-rentora-slate text-right">
                Member since<br />
                {new Date(product.owner.memberSince).getFullYear()}
              </div>
            </div>

          </div>

        </div>

      </div>

    </div>
  );
};
