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
  FileText,
  Heart,
  Flame,
  CheckCircle2
} from 'lucide-react';
import { BookingWidget } from '../components/booking/BookingWidget';
import { VoteToLaunchBadge } from '../components/discovery/VoteToLaunchBadge';
import { useWishlist } from '../context/WishlistContext';

export const ProductDetailsPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { isWishlisted, toggleWishlist } = useWishlist();

  const [product, setProduct] = useState<ProductDetail | null>(null);
  const [selectedImage, setSelectedImage] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [socialProof, setSocialProof] = useState<{
    rentedTimesThisMonth: number;
    isTrending: boolean;
    condition: string;
    verifiedOwner: boolean;
    isNew: boolean;
  } | null>(null);

  const wishlisted = id ? isWishlisted(id) : false;

  useEffect(() => {
    if (!id) return;
    setLoading(true);

    Promise.all([
      api.getProduct(id),
      api.getSocialProof(id).catch(() => null)
    ])
      .then(([data, proof]) => {
        setProduct(data);
        setSocialProof(proof);
        if (data.images && data.images.length > 0) {
          setSelectedImage(data.images[0].url);
        }

        // Track in Recently Viewed (FR-28)
        try {
          const viewedRaw = localStorage.getItem('rentora_recently_viewed');
          const viewed: string[] = viewedRaw ? JSON.parse(viewedRaw) : [];
          const updated = [id, ...viewed.filter((item: string) => item !== id)].slice(0, 10);
          localStorage.setItem('rentora_recently_viewed', JSON.stringify(updated));
        } catch {
          // Ignore localStorage errors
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
          <div className="card !p-3 space-y-3 relative">
            <div className="aspect-16/10 w-full rounded-xl overflow-hidden bg-rentora-midnight relative">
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

              {/* Wishlist toggle pill on photo */}
              <button
                type="button"
                onClick={() => id && toggleWishlist(id)}
                className="absolute top-4 right-4 p-3 rounded-full bg-white/90 hover:bg-white text-gray-600 hover:text-rose-500 shadow-md transition-all hover:scale-110"
                title={wishlisted ? 'Remove from wishlist' : 'Save to wishlist'}
              >
                <Heart className={`w-5 h-5 ${wishlisted ? 'fill-rose-500 text-rose-500' : ''}`} />
              </button>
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

          {/* Social Proof Banner (FR-28 - REAL Data Only) */}
          {socialProof && (socialProof.rentedTimesThisMonth > 0 || socialProof.isNew) && (
            <div className="bg-gradient-to-r from-amber-50 to-orange-50 border border-amber-200/80 rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3 shadow-2xs">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-amber-500/15 text-amber-600 flex items-center justify-center shrink-0">
                  <Flame className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="font-bold text-xs text-amber-950">
                    {socialProof.rentedTimesThisMonth > 0
                      ? `Rented ${socialProof.rentedTimesThisMonth} times this month by verified locals`
                      : 'Newly listed peer equipment in your area'}
                  </h4>
                  <p className="text-[11px] text-amber-800">
                    High demand item with 100% verified deposit escrow safety
                  </p>
                </div>
              </div>
              <span className="text-[11px] font-bold text-emerald-800 bg-emerald-100/70 px-2.5 py-1 rounded-full flex items-center gap-1 border border-emerald-200">
                <CheckCircle2 className="w-3.5 h-3.5" />
                Real Rental Metric
              </span>
            </div>
          )}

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
                  Dates marked in amber are blocked by owner maintenance or active reservations.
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
          
          {/* Header Card */}
          <div className="card space-y-4 border border-gray-100 shadow-card">
            <div className="flex items-center justify-between">
              <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-rentora-indigo/10 text-rentora-indigo">
                {conditionLabels[product.condition] || product.condition}
              </span>
              <span className="text-xs text-rentora-teal font-semibold flex items-center gap-1">
                <ShieldCheck className="w-3.5 h-3.5" />
                Verified Listing
              </span>
            </div>

            <h1 className="text-2xl font-bold text-rentora-midnight tracking-tight leading-tight">
              {product.title}
            </h1>

            <div className="flex items-center gap-1.5 text-xs text-rentora-slate">
              <MapPin className="w-3.5 h-3.5 text-rentora-slate shrink-0" />
              <span>{product.area ? `${product.area}, ${product.city}` : product.city}</span>
            </div>

            {/* Owner Summary */}
            <div className="pt-3 border-t border-gray-100 flex items-center gap-3">
              <div className="w-9 h-9 rounded-full bg-rentora-lavender/30 flex items-center justify-center text-rentora-indigo font-bold text-xs">
                {product.owner.name.charAt(0).toUpperCase()}
              </div>
              <div className="flex-1 truncate text-xs">
                <span className="text-rentora-slate block text-[10px]">Owner</span>
                <span className="font-bold text-rentora-midnight truncate block">{product.owner.name}</span>
              </div>
              <span className="text-[10px] text-rentora-slate">
                Since {new Date(product.owner.memberSince).getFullYear()}
              </span>
            </div>
          </div>

          {/* Live Booking & Calculation Widget */}
          <BookingWidget product={product} />

          {/* Vote to Launch / Community Demand Badge (FR-36 & Screenshot 4) */}
          <VoteToLaunchBadge productId={product.productId} categorySlug={product.category.slug} />

        </div>

      </div>

    </div>
  );
};
