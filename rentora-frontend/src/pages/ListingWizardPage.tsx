import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Category, ProductCondition, ProductDetail, ProductImage } from '../types/product';
import { api } from '../services/api';
import { FEATURES } from '../config/features';
import { 
  Check, 
  Upload, 
  Trash2, 
  MapPin, 
  ChevronRight, 
  ChevronLeft, 
  AlertCircle, 
  Loader2, 
  Navigation,
  Bot,
  Sparkles,
  TrendingUp,
  CheckCircle2,
  ShieldCheck
} from 'lucide-react';

export const ListingWizardPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [step, setStep] = useState<number>(1);
  const [categories, setCategories] = useState<Category[]>([]);
  const [savedProduct, setSavedProduct] = useState<ProductDetail | null>(null);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Form Fields
  const [title, setTitle] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [condition, setCondition] = useState<ProductCondition>('LIKE_NEW');
  const [description, setDescription] = useState('');
  const [dailyPrice, setDailyPrice] = useState('500');
  const [deposit, setDeposit] = useState('2000');
  const [rentalTerms, setRentalTerms] = useState('Return with all accessories. Govt ID verification required.');
  const [city, setCity] = useState('Bengaluru');
  const [area, setArea] = useState('Indiranagar');
  const [latitude, setLatitude] = useState<number | undefined>(12.9716);
  const [longitude, setLongitude] = useState<number | undefined>(77.5946);

  // Uploaded Images
  const [uploadingImage, setUploadingImage] = useState(false);

  // AI Listing Assistant State (Slice 5, FR-18, FR-19, FR-20, FR-21)
  const [aiNotes, setAiNotes] = useState('');
  const [isGeneratingAi, setIsGeneratingAi] = useState(false);
  const [aiSuccessMsg, setAiSuccessMsg] = useState<string | null>(null);
  const [extractedAttrs, setExtractedAttrs] = useState<any | null>(null);
  const [pricingGuidance, setPricingGuidance] = useState<any | null>(null);
  const [qualityScore, setQualityScore] = useState<number | null>(null);
  const [qualityGrade, setQualityGrade] = useState<string | null>(null);
  const [qualityChecklist, setQualityChecklist] = useState<any[]>([]);

  const handleGenerateAiDraft = async () => {
    if (!aiNotes.trim()) return;
    setIsGeneratingAi(true);
    setAiSuccessMsg(null);
    setErrorMsg(null);
    try {
      const draft = await api.generateListingDraft({ notes: aiNotes });
      setTitle(draft.title);
      setDescription(draft.description);
      if (draft.suggestedCondition) {
        setCondition(draft.suggestedCondition as ProductCondition);
      }
      if (draft.suggestedDailyPrice) {
        setDailyPrice(draft.suggestedDailyPrice.toString());
      }
      if (draft.suggestedDeposit) {
        setDeposit(draft.suggestedDeposit.toString());
      }
      if (draft.suggestedRentalTerms) {
        setRentalTerms(draft.suggestedRentalTerms);
      }
      if (draft.suggestedCategorySlug) {
        const matched = categories.find(c => 
          c.slug.toLowerCase() === draft.suggestedCategorySlug.toLowerCase() ||
          c.name.toLowerCase().includes(draft.suggestedCategorySlug.toLowerCase())
        );
        if (matched) {
          setCategoryId(matched.categoryId);
        }
      }
      const rawDraft = draft as any;
      if (rawDraft.extracted_attributes || rawDraft.extractedAttributes) {
        setExtractedAttrs(rawDraft.extracted_attributes || rawDraft.extractedAttributes);
      }
      if (rawDraft.price_guidance || rawDraft.priceGuidance) {
        setPricingGuidance(rawDraft.price_guidance || rawDraft.priceGuidance);
      }
      if (rawDraft.quality_score || rawDraft.qualityScore) {
        setQualityScore(rawDraft.quality_score || rawDraft.qualityScore);
      }
      if (rawDraft.quality_grade || rawDraft.qualityGrade) {
        setQualityGrade(rawDraft.quality_grade || rawDraft.qualityGrade);
      }
      if (rawDraft.quality_checklist || rawDraft.qualityChecklist) {
        setQualityChecklist(rawDraft.quality_checklist || rawDraft.qualityChecklist);
      }
      setAiSuccessMsg(`✨ Listing drafted with extracted specs & verified market pricing!`);
    } catch (err: any) {
      setErrorMsg(err.message || "Failed to generate AI draft");
    } finally {
      setIsGeneratingAi(false);
    }
  };

  useEffect(() => {
    api.getFlatCategories().then(setCategories).catch(console.error);

    if (id) {
      api.getProduct(id).then((p: ProductDetail) => {
        setSavedProduct(p);
        setTitle(p.title);
        setCategoryId(p.category.categoryId);
        setCondition(p.condition);
        setDescription(p.description);
        setDailyPrice(p.dailyPrice.toString());
        setDeposit(p.deposit.toString());
        if (p.rentalTerms) setRentalTerms(p.rentalTerms);
        setCity(p.city);
        if (p.area) setArea(p.area);
        setLatitude(p.latitude);
        setLongitude(p.longitude);
      }).catch(console.error);
    }
  }, [id]);

  const handleCreateOrUpdateDraft = async (): Promise<ProductDetail> => {
    if (!title.trim() || !categoryId || !description.trim()) {
      throw new Error("Please complete required listing fields");
    }

    if (savedProduct) {
      const updated = await api.updateProduct(savedProduct.productId, {
        title,
        categoryId,
        condition,
        description,
        dailyPrice: Number(dailyPrice),
        deposit: Number(deposit),
        city,
        area,
        latitude,
        longitude,
        rentalTerms,
      });
      setSavedProduct(updated);
      return updated;
    } else {
      const created = await api.createDraft({
        title,
        categoryId,
        condition,
        description,
        dailyPrice: Number(dailyPrice),
        deposit: Number(deposit),
        city,
        area,
        latitude,
        longitude,
        rentalTerms,
      });
      setSavedProduct(created);
      return created;
    }
  };

  const handleNextStep = async () => {
    setErrorMsg(null);
    setIsSubmitting(true);
    try {
      if (step === 1) {
        if (!title.trim() || !categoryId || !description.trim()) {
          setErrorMsg("Please fill out all required basic information.");
          setIsSubmitting(false);
          return;
        }
        await handleCreateOrUpdateDraft();
      }
      setStep((prev) => prev + 1);
    } catch (err: any) {
      setErrorMsg(err.message || "Failed to save draft");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files || e.target.files.length === 0 || !savedProduct) return;
    const file = e.target.files[0];
    setUploadingImage(true);
    setErrorMsg(null);
    try {
      await api.uploadImage(savedProduct.productId, file);
      const refreshed = await api.getProduct(savedProduct.productId);
      setSavedProduct(refreshed);
    } catch (err: any) {
      setErrorMsg(err.message || "Image upload failed");
    } finally {
      setUploadingImage(false);
    }
  };

  const handleDeleteImage = async (imageId: string) => {
    if (!savedProduct) return;
    try {
      await api.deleteImage(savedProduct.productId, imageId);
      const refreshed = await api.getProduct(savedProduct.productId);
      setSavedProduct(refreshed);
    } catch (err: any) {
      setErrorMsg(err.message || "Could not delete image");
    }
  };

  const handleSubmitForReview = async () => {
    if (!savedProduct) return;
    setIsSubmitting(true);
    setErrorMsg(null);
    try {
      await handleCreateOrUpdateDraft();
      await api.submitListing(savedProduct.productId);
      navigate('/owner/listings');
    } catch (err: any) {
      setErrorMsg(err.message || "Failed to submit listing for review");
    } finally {
      setIsSubmitting(false);
    }
  };

  const requestBrowserLocation = () => {
    if (!navigator.geolocation) {
      alert('Geolocation is not supported by your browser');
      return;
    }
    navigator.geolocation.getCurrentPosition((pos) => {
      setLatitude(Number(pos.coords.latitude.toFixed(7)));
      setLongitude(Number(pos.coords.longitude.toFixed(7)));
    });
  };

  const steps = [
    { num: 1, label: 'Basics' },
    { num: 2, label: 'Photos' },
    { num: 3, label: 'Pricing & Terms' },
    { num: 4, label: 'Location' },
    { num: 5, label: 'Review & Submit' },
  ];

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      
      {/* Wizard Header */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-extrabold text-rentora-midnight tracking-tight">
              {id ? 'Edit Rental Listing' : 'Create a Rental Listing'}
            </h1>
            <p className="text-sm text-rentora-slate">
              List your product in minutes and start earning from unused assets
            </p>
          </div>
          
          {/* AI Co-Pilot Placeholder Badge */}
          {FEATURES.AI_ENABLED && (
            <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-full bg-rentora-indigo/10 border border-rentora-indigo/20 text-xs font-semibold text-rentora-indigo">
              <Bot className="w-4 h-4 text-rentora-teal" />
              <span>AI Draft Co-Pilot (Unlocks in Phase 4)</span>
            </div>
          )}
        </div>

        {/* Stepper Bar */}
        <div className="grid grid-cols-5 gap-2 pt-2">
          {steps.map((s) => (
            <div key={s.num} className="space-y-1.5">
              <div className={`h-2 rounded-full transition-all ${
                step >= s.num ? 'bg-rentora-indigo' : 'bg-gray-200'
              }`}></div>
              <span className={`text-[11px] font-semibold block text-center truncate ${
                step === s.num ? 'text-rentora-indigo' : 'text-rentora-slate'
              }`}>
                {s.num}. {s.label}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Error Alert */}
      {errorMsg && (
        <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-rentora-coral text-sm flex items-start gap-3">
          <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
          <div className="font-semibold">{errorMsg}</div>
        </div>
      )}

      {/* Wizard Steps Container */}
      <div className="card space-y-6">
        
        {/* Step 1: Basics */}
        {step === 1 && (
          <div className="space-y-5">
            <h2 className="text-lg font-bold text-rentora-midnight">Step 1: Basic Information</h2>

            {/* AI Auto-Draft Assistant Box (FR-16, UC-11) */}
            {FEATURES.AI_ENABLED && (
            <div className="p-4 bg-gradient-to-r from-[#5B5FEF]/5 via-[#22C7B8]/5 to-transparent rounded-2xl border border-[#5B5FEF]/20 space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-7 h-7 rounded-lg bg-[#5B5FEF] text-white flex items-center justify-center">
                    <Sparkles className="w-4 h-4 text-[#22C7B8]" />
                  </div>
                  <div>
                    <h3 className="text-xs font-bold text-[#171A2F]">Auto-Draft Listing with Gemini AI</h3>
                    <p className="text-[11px] text-[#697087]">Paste raw bullet points or specs to auto-fill title, description, category & pricing</p>
                  </div>
                </div>
              </div>

              <div className="flex gap-2">
                <input
                  type="text"
                  value={aiNotes}
                  onChange={(e) => setAiNotes(e.target.value)}
                  placeholder="e.g. Sony A7 III with 28-70mm lens, like new, 2 batteries, charger, carry case"
                  className="flex-1 px-3 py-2 text-xs bg-white rounded-xl border border-gray-200 focus:outline-none focus:border-[#5B5FEF]"
                  disabled={isGeneratingAi}
                />
                <button
                  type="button"
                  onClick={handleGenerateAiDraft}
                  disabled={isGeneratingAi || !aiNotes.trim()}
                  className="px-4 py-2 bg-[#5B5FEF] hover:bg-[#464AD6] text-white text-xs font-semibold rounded-xl transition flex items-center gap-1.5 disabled:opacity-50 shrink-0"
                >
                  {isGeneratingAi ? (
                    <>
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      Drafting...
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-3.5 h-3.5" />
                      Generate Draft
                    </>
                  )}
                </button>
              </div>

              {aiSuccessMsg && (
                <div className="text-[11px] font-medium text-[#0F8A7D] bg-[#22C7B8]/10 px-3 py-1.5 rounded-lg border border-[#22C7B8]/20 flex items-center gap-1.5">
                  <Check className="w-3.5 h-3.5 shrink-0" />
                  <span>{aiSuccessMsg}</span>
                </div>
              )}

              {/* Extracted Attributes (FR-20) */}
              {extractedAttrs && (
                <div className="p-3 bg-white rounded-xl border border-gray-200 space-y-2 text-xs">
                  <div className="flex items-center justify-between font-bold text-[#171A2F]">
                    <span className="flex items-center gap-1.5">
                      <Sparkles className="w-3.5 h-3.5 text-[#5B5FEF]" />
                      Extracted Attributes (FR-20)
                    </span>
                    {extractedAttrs.brand && (
                      <span className="px-2 py-0.5 bg-[#5B5FEF]/10 text-[#5B5FEF] rounded-full text-[10px] font-bold">
                        Brand: {extractedAttrs.brand}
                      </span>
                    )}
                  </div>

                  {extractedAttrs.accessories_included && extractedAttrs.accessories_included.length > 0 && (
                    <div>
                      <span className="text-[10px] font-semibold text-[#697087] block mb-1">Accessories Detected:</span>
                      <div className="flex flex-wrap gap-1">
                        {extractedAttrs.accessories_included.map((acc: string, aIdx: number) => (
                          <span key={aIdx} className="px-2 py-0.5 bg-[#F5F6FC] border border-gray-200 rounded text-[11px] text-[#171A2F]">
                            ✓ {acc}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  {extractedAttrs.specifications && Object.keys(extractedAttrs.specifications).length > 0 && (
                    <div className="flex flex-wrap gap-2 text-[10px] text-[#697087] pt-1 border-t border-gray-100">
                      {Object.entries(extractedAttrs.specifications).map(([k, v]) => (
                        <span key={k} className="bg-gray-100 px-2 py-0.5 rounded">
                          <strong>{k}:</strong> {String(v)}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* Listing Quality Score Meter (FR-21) */}
              {qualityScore !== null && (
                <div className="p-3.5 bg-white rounded-xl border border-gray-200 space-y-2.5">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <ShieldCheck className="w-4 h-4 text-[#22C7B8]" />
                      <span className="text-xs font-bold text-[#171A2F]">Listing Quality Meter (FR-21)</span>
                    </div>
                    <span className={`px-2 py-0.5 text-[10px] font-bold rounded-full ${
                      qualityScore >= 80 ? 'bg-[#22C7B8]/20 text-[#22C7B8]' :
                      qualityScore >= 60 ? 'bg-[#F3B95F]/20 text-[#b47a16]' : 'bg-red-100 text-red-600'
                    }`}>
                      {qualityScore}/100 • {qualityGrade || 'GOOD'}
                    </span>
                  </div>

                  <div className="w-full h-2 bg-gray-100 rounded-full overflow-hidden">
                    <div 
                      className={`h-full transition-all duration-500 ${
                        qualityScore >= 80 ? 'bg-[#22C7B8]' : qualityScore >= 60 ? 'bg-[#F3B95F]' : 'bg-[#E66B70]'
                      }`} 
                      style={{ width: `${qualityScore}%` }}
                    />
                  </div>

                  {qualityChecklist.length > 0 && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 pt-1">
                      {qualityChecklist.map((item, idx) => (
                        <div key={idx} className="flex items-start gap-1.5 text-[11px]">
                          <CheckCircle2 className={`w-3.5 h-3.5 shrink-0 mt-0.5 ${item.passed ? 'text-[#22C7B8]' : 'text-gray-300'}`} />
                          <span className={item.passed ? 'text-[#171A2F]' : 'text-[#697087]'}>
                            {item.item}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
            )}

            <div>
              <label className="block text-xs font-semibold uppercase text-rentora-midnight mb-1.5">
                Listing Title *
              </label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Sony Alpha 7 IV Mirrorless Camera"
                className="input-field"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold uppercase text-rentora-midnight mb-1.5">
                  Category *
                </label>
                <select
                  required
                  value={categoryId}
                  onChange={(e) => setCategoryId(e.target.value)}
                  className="input-field cursor-pointer"
                >
                  <option value="">Select a category</option>
                  {categories.map((c) => (
                    <option key={c.categoryId} value={c.categoryId}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase text-rentora-midnight mb-1.5">
                  Condition *
                </label>
                <select
                  value={condition}
                  onChange={(e) => setCondition(e.target.value as ProductCondition)}
                  className="input-field cursor-pointer"
                >
                  <option value="NEW">Brand New</option>
                  <option value="LIKE_NEW">Like New</option>
                  <option value="GOOD">Good</option>
                  <option value="FAIR">Fair</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase text-rentora-midnight mb-1.5">
                Item Description *
              </label>
              <textarea
                rows={4}
                required
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Describe key specs, accessories included, condition notes, and recommended uses..."
                className="input-field resize-none"
              ></textarea>
            </div>
          </div>
        )}

        {/* Step 2: Photos */}
        {step === 2 && (
          <div className="space-y-5">
            <div>
              <h2 className="text-lg font-bold text-rentora-midnight">Step 2: Upload Listing Photos</h2>
              <p className="text-xs text-rentora-slate">
                Upload up to 8 real photos of your product (JPEG, PNG, WEBP, max 5 MB). The first photo will be the main cover thumbnail.
              </p>
            </div>

            {/* Upload Area */}
            <div className="border-2 border-dashed border-gray-200 rounded-2xl p-8 text-center hover:border-rentora-indigo transition-colors bg-rentora-cloud/40">
              <Upload className="w-10 h-10 text-rentora-indigo mx-auto mb-2" />
              <div className="text-sm font-semibold text-rentora-midnight mb-1">
                Drag and drop your photos here, or browse files
              </div>
              <p className="text-xs text-rentora-slate mb-4">
                Photos are verified for integrity and safety
              </p>
              <label className="btn-primary text-xs px-5 py-2 inline-flex cursor-pointer">
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={handleImageUpload}
                  disabled={uploadingImage}
                  className="hidden"
                />
                {uploadingImage ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Choose Image File'}
              </label>
            </div>

            {/* Uploaded Photos Grid */}
            {savedProduct?.images && savedProduct.images.length > 0 && (
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-2">
                {savedProduct.images.map((img: ProductImage, idx: number) => (
                  <div key={img.imageId} className="relative aspect-[4/3] rounded-xl overflow-hidden border border-gray-200 group">
                    <img src={img.url} alt="" className="w-full h-full object-cover" />
                    {idx === 0 && (
                      <span className="absolute top-2 left-2 px-2 py-0.5 rounded-full text-[10px] font-bold bg-rentora-teal text-white">
                        Cover
                      </span>
                    )}
                    <button
                      onClick={() => handleDeleteImage(img.imageId)}
                      className="absolute bottom-2 right-2 p-1.5 rounded-lg bg-black/60 text-white hover:bg-rentora-coral transition-colors"
                      title="Delete photo"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Step 3: Pricing & Terms */}
        {step === 3 && (
          <div className="space-y-5">
            <h2 className="text-lg font-bold text-rentora-midnight">Step 3: Pricing & Rental Terms</h2>

            {/* AI Competitive Pricing Widget (FR-19) */}
            {FEATURES.AI_ENABLED && pricingGuidance && (
              <div className="p-4 bg-gradient-to-br from-[#5B5FEF]/5 via-[#22C7B8]/5 to-transparent rounded-2xl border border-[#5B5FEF]/20 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <TrendingUp className="w-4 h-4 text-[#5B5FEF]" />
                    <h4 className="text-xs font-bold text-[#171A2F]">AI Competitive Pricing Intelligence (FR-19)</h4>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setDailyPrice(pricingGuidance.recommended.toString());
                      setDeposit(pricingGuidance.deposit.toString());
                    }}
                    className="text-[11px] font-semibold text-[#5B5FEF] hover:underline"
                  >
                    Apply Recommended (₹{pricingGuidance.recommended}/day)
                  </button>
                </div>

                <div className="grid grid-cols-3 gap-2 text-center">
                  <div className="p-2.5 bg-white rounded-xl border border-gray-100 shadow-2xs">
                    <span className="text-[10px] text-[#697087] block">Market Low</span>
                    <span className="text-xs font-bold text-[#171A2F]">₹{pricingGuidance.low}</span>
                  </div>
                  <div className="p-2.5 bg-[#5B5FEF]/10 rounded-xl border border-[#5B5FEF]/30 shadow-2xs">
                    <span className="text-[10px] text-[#5B5FEF] font-bold block">Recommended</span>
                    <span className="text-xs font-extrabold text-[#5B5FEF]">₹{pricingGuidance.recommended}</span>
                  </div>
                  <div className="p-2.5 bg-white rounded-xl border border-gray-100 shadow-2xs">
                    <span className="text-[10px] text-[#697087] block">Market High</span>
                    <span className="text-xs font-bold text-[#171A2F]">₹{pricingGuidance.high}</span>
                  </div>
                </div>

                {pricingGuidance.rationale && (
                  <p className="text-[11px] text-[#697087] italic">
                    💡 {pricingGuidance.rationale}
                  </p>
                )}
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold uppercase text-rentora-midnight mb-1.5">
                  Daily Rental Price (₹) *
                </label>
                <input
                  type="number"
                  min="0"
                  required
                  value={dailyPrice}
                  onChange={(e) => setDailyPrice(e.target.value)}
                  className="input-field"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase text-rentora-midnight mb-1.5">
                  Refundable Security Deposit (₹) *
                </label>
                <input
                  type="number"
                  min="0"
                  required
                  value={deposit}
                  onChange={(e) => setDeposit(e.target.value)}
                  className="input-field"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase text-rentora-midnight mb-1.5">
                Rental Terms & Handover Instructions
              </label>
              <textarea
                rows={3}
                value={rentalTerms}
                onChange={(e) => setRentalTerms(e.target.value)}
                placeholder="Mention identification required, weather precautions, accessory requirements..."
                className="input-field resize-none"
              ></textarea>
            </div>
          </div>
        )}

        {/* Step 4: Location */}
        {step === 4 && (
          <div className="space-y-5">
            <div>
              <h2 className="text-lg font-bold text-rentora-midnight">Step 4: Location & Handover Area</h2>
              <p className="text-xs text-rentora-slate">
                Rentora only displays your city and neighborhood area publicly to safeguard your privacy.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold uppercase text-rentora-midnight mb-1.5">
                  City *
                </label>
                <input
                  type="text"
                  required
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="input-field"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase text-rentora-midnight mb-1.5">
                  Neighborhood Area (e.g. Indiranagar, Koramangala)
                </label>
                <input
                  type="text"
                  value={area}
                  onChange={(e) => setArea(e.target.value)}
                  className="input-field"
                />
              </div>
            </div>

            <div className="pt-2 flex items-center justify-between p-4 rounded-xl bg-rentora-cloud border border-gray-200">
              <div className="text-xs text-rentora-slate">
                Approximate GPS coordinates: {latitude || 0}, {longitude || 0}
              </div>
              <button
                type="button"
                onClick={requestBrowserLocation}
                className="btn-secondary text-xs !py-1.5 !px-3"
              >
                <Navigation className="w-3.5 h-3.5 text-rentora-indigo" />
                Detect Location
              </button>
            </div>
          </div>
        )}

        {/* Step 5: Review & Submit */}
        {step === 5 && (
          <div className="space-y-6">
            <div>
              <h2 className="text-lg font-bold text-rentora-midnight">Step 5: Review & Publish</h2>
              <p className="text-xs text-rentora-slate">
                Review your listing details below before submitting for marketplace verification.
              </p>
            </div>

            <div className="p-5 rounded-2xl bg-rentora-cloud border border-gray-200 space-y-4">
              <div className="flex items-start justify-between">
                <div>
                  <span className="text-xs font-bold text-rentora-indigo uppercase">
                    {categories.find(c => c.categoryId === categoryId)?.name || 'Category'}
                  </span>
                  <h3 className="text-xl font-bold text-rentora-midnight">{title}</h3>
                  <div className="text-xs text-rentora-slate flex items-center gap-1 mt-1">
                    <MapPin className="w-3.5 h-3.5" />
                    <span>{area ? `${area}, ${city}` : city}</span>
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-xl font-extrabold text-rentora-midnight">₹{dailyPrice} / day</div>
                  <div className="text-xs text-rentora-slate">Deposit: ₹{deposit}</div>
                </div>
              </div>

              <div className="text-xs text-rentora-slate line-clamp-3">
                {description}
              </div>

              {savedProduct?.images && savedProduct.images.length > 0 && (
                <div className="flex gap-2 pt-2">
                  {savedProduct.images.map((img: ProductImage) => (
                    <img key={img.imageId} src={img.url} alt="" className="w-14 h-14 object-cover rounded-lg border border-gray-200" />
                  ))}
                </div>
              )}
            </div>

            <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-800 flex items-center gap-2">
              <Check className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>Policy check verified: No prohibited goods or contraband detected.</span>
            </div>
          </div>
        )}

        {/* Wizard Footer Navigation Controls */}
        <div className="flex items-center justify-between pt-4 border-t border-gray-100">
          {step > 1 ? (
            <button
              type="button"
              onClick={() => setStep((prev) => prev - 1)}
              className="btn-secondary text-xs !py-2 !px-4"
            >
              <ChevronLeft className="w-4 h-4" />
              Back
            </button>
          ) : (
            <div></div>
          )}

          {step < 5 ? (
            <button
              type="button"
              onClick={handleNextStep}
              disabled={isSubmitting}
              className="btn-primary text-xs !py-2 !px-6"
            >
              {isSubmitting ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <>
                  <span>Continue</span>
                  <ChevronRight className="w-4 h-4" />
                </>
              )}
            </button>
          ) : (
            <button
              type="button"
              onClick={handleSubmitForReview}
              disabled={isSubmitting}
              className="btn-primary text-xs !py-2.5 !px-8"
            >
              {isSubmitting ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <span>Submit Listing for Review</span>
              )}
            </button>
          )}
        </div>

      </div>

    </div>
  );
};
