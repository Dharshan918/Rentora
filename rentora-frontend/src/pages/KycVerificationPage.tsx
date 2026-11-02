import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api } from '../services/api';
import { KycStatusResponse, KycSubmitRequest } from '../types/kyc';
import { useAuth } from '../context/AuthContext';
import { 
  ShieldCheck, 
  UploadCloud, 
  CheckCircle2, 
  AlertCircle, 
  Clock, 
  Camera, 
  FileText, 
  Lock, 
  ChevronRight,
  Loader2,
  RefreshCw,
  UserCheck
} from 'lucide-react';

export const KycVerificationPage: React.FC = () => {
  const { isAuthenticated, user } = useAuth();
  const navigate = useNavigate();

  const [kycStatus, setKycStatus] = useState<KycStatusResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  // Form states
  const [documentType, setDocumentType] = useState('AADHAAR');
  const [documentNumber, setDocumentNumber] = useState('');
  const [frontImageUrl, setFrontImageUrl] = useState('');
  const [backImageUrl, setBackImageUrl] = useState('');
  const [selfieImageUrl, setSelfieImageUrl] = useState('');

  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/login?redirect=/kyc');
      return;
    }
    loadKycStatus();
  }, [isAuthenticated]);

  const loadKycStatus = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await api.getKycStatus();
      setKycStatus(data);
    } catch (err: any) {
      // 404 or no record just means not yet submitted
      setKycStatus(null);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!documentNumber.trim()) {
      setError('Please provide your ID document number');
      return;
    }

    setSubmitting(true);
    setError(null);

    try {
      const payload: KycSubmitRequest = {
        documentType,
        documentNumber: documentNumber.trim(),
        // Mock secure document URLs if not uploaded through cloud storage
        frontImageUrl: frontImageUrl.trim() || `https://storage.rentora.in/docs/${user?.userId || 'user'}_front.jpg`,
        backImageUrl: backImageUrl.trim() || `https://storage.rentora.in/docs/${user?.userId || 'user'}_back.jpg`,
        selfieImageUrl: selfieImageUrl.trim() || `https://storage.rentora.in/docs/${user?.userId || 'user'}_selfie.jpg`,
      };

      const res = await api.submitKyc(payload);
      setKycStatus(res);
      setSuccess(true);
    } catch (err: any) {
      setError(err.message || 'Failed to submit KYC verification');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center gap-3">
        <Loader2 className="w-8 h-8 animate-spin text-rentora-indigo" />
        <p className="text-sm font-semibold text-rentora-slate">Checking verification status...</p>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Breadcrumb */}
      <nav className="flex items-center gap-2 text-xs text-rentora-slate">
        <Link to="/" className="hover:text-rentora-midnight">Home</Link>
        <ChevronRight className="w-3.5 h-3.5" />
        <Link to="/profile" className="hover:text-rentora-midnight">Account</Link>
        <ChevronRight className="w-3.5 h-3.5" />
        <span className="text-rentora-midnight font-bold">KYC Identity Verification</span>
      </nav>

      {/* Hero Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-gray-200 pb-6">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-rentora-midnight flex items-center gap-2.5">
            <UserCheck className="w-8 h-8 text-rentora-indigo" />
            <span>Identity Verification (KYC)</span>
          </h1>
          <p className="text-xs sm:text-sm text-rentora-slate mt-1 max-w-xl">
            Rentora uses peer identity verification to ensure trusted, high-value rentals and protect community members against fraud and asset loss.
          </p>
        </div>

        {/* Current status pill */}
        {kycStatus && (
          <div>
            {kycStatus.status === 'APPROVED' && (
              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800 border border-emerald-300">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                <span>Verified Member</span>
              </span>
            )}
            {kycStatus.status === 'PENDING' && (
              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold bg-amber-100 text-amber-800 border border-amber-300">
                <Clock className="w-4 h-4 text-amber-600 animate-pulse" />
                <span>Under Review</span>
              </span>
            )}
            {kycStatus.status === 'REJECTED' && (
              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold bg-red-100 text-red-800 border border-red-300">
                <AlertCircle className="w-4 h-4 text-red-600" />
                <span>Action Needed</span>
              </span>
            )}
          </div>
        )}
      </div>

      {/* Existing Verification Status Card */}
      {kycStatus ? (
        <div className="card p-6 border-gray-200 space-y-6 bg-white shadow-sm">
          <div className="flex items-start gap-4">
            <div className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 ${
              kycStatus.status === 'APPROVED' 
                ? 'bg-emerald-50 text-emerald-600' 
                : kycStatus.status === 'PENDING' 
                ? 'bg-amber-50 text-amber-600' 
                : 'bg-red-50 text-red-600'
            }`}>
              {kycStatus.status === 'APPROVED' ? (
                <CheckCircle2 className="w-6 h-6" />
              ) : kycStatus.status === 'PENDING' ? (
                <Clock className="w-6 h-6" />
              ) : (
                <AlertCircle className="w-6 h-6" />
              )}
            </div>

            <div className="space-y-1 flex-1">
              <h3 className="text-base font-bold text-rentora-midnight">
                {kycStatus.status === 'APPROVED' && 'Your Identity is Verified!'}
                {kycStatus.status === 'PENDING' && 'Verification Submission in Progress'}
                {kycStatus.status === 'REJECTED' && 'Verification Was Not Approved'}
              </h3>
              <p className="text-xs text-rentora-slate leading-relaxed">
                {kycStatus.status === 'APPROVED' &&
                  'Your profile carries the verified check badge. You have unlimited access to high-value rentals and express pickup.'}
                {kycStatus.status === 'PENDING' &&
                  'Our operations team is currently reviewing your uploaded documents. Verification typically takes 15 to 30 minutes during active hours.'}
                {kycStatus.status === 'REJECTED' &&
                  `Reason: ${kycStatus.rejectionReason || 'Uploaded document was unreadable or details did not match. Please resubmit clear photos.'}`}
              </p>
            </div>
          </div>

          {/* Details Table */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 p-4 rounded-xl bg-rentora-cloud/60 text-xs">
            <div>
              <span className="text-[10px] uppercase font-bold text-rentora-slate block">Document Type</span>
              <span className="font-semibold text-rentora-midnight">{kycStatus.documentType}</span>
            </div>
            <div>
              <span className="text-[10px] uppercase font-bold text-rentora-slate block">Document ID</span>
              <span className="font-mono font-semibold text-rentora-midnight">{kycStatus.documentNumberMasked}</span>
            </div>
            <div>
              <span className="text-[10px] uppercase font-bold text-rentora-slate block">Submitted On</span>
              <span className="font-semibold text-rentora-midnight">{new Date(kycStatus.createdAt).toLocaleDateString()}</span>
            </div>
            <div>
              <span className="text-[10px] uppercase font-bold text-rentora-slate block">Status</span>
              <span className="font-bold text-rentora-indigo">{kycStatus.status}</span>
            </div>
          </div>

          {/* Resubmit button if rejected */}
          {kycStatus.status === 'REJECTED' && (
            <button
              onClick={() => setKycStatus(null)}
              className="btn-primary text-xs py-2.5 px-4 inline-flex items-center gap-2"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Resubmit Verification Documents</span>
            </button>
          )}

          <div className="pt-2 border-t border-gray-100 flex items-center justify-between text-xs">
            <Link to="/marketplace" className="text-rentora-indigo font-bold hover:underline">
              ← Return to Marketplace
            </Link>
            <span className="text-[11px] text-rentora-slate flex items-center gap-1">
              <Lock className="w-3 h-3" />
              Masked & Encrypted (AES-256)
            </span>
          </div>
        </div>
      ) : (
        /* KYC Submission Form */
        <div className="card p-6 border-gray-200 space-y-6 bg-white shadow-sm">
          {success && (
            <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-800 flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>Your KYC request has been submitted for review!</span>
            </div>
          )}

          {error && (
            <div className="p-4 rounded-xl bg-rentora-coral/10 border border-rentora-coral/20 text-xs text-rentora-coral flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            
            {/* Step 1: Select Document Type */}
            <div className="space-y-2">
              <label className="text-xs font-bold uppercase tracking-wider text-rentora-slate block">
                1. Select Government Photo ID
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                {[
                  { id: 'AADHAAR', label: 'Aadhaar Card' },
                  { id: 'DRIVING_LICENSE', label: 'Driving License' },
                  { id: 'PASSPORT', label: 'Passport' },
                  { id: 'VOTER_ID', label: 'Voter ID' },
                ].map((doc) => (
                  <button
                    key={doc.id}
                    type="button"
                    onClick={() => setDocumentType(doc.id)}
                    className={`p-3 rounded-xl border text-xs font-bold text-center transition-all ${
                      documentType === doc.id
                        ? 'border-rentora-indigo bg-rentora-indigo/5 text-rentora-indigo ring-1 ring-rentora-indigo'
                        : 'border-gray-200 text-rentora-slate hover:border-gray-300 bg-white'
                    }`}
                  >
                    {doc.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Step 2: Document Number */}
            <div className="space-y-2">
              <label className="text-xs font-bold uppercase tracking-wider text-rentora-slate block">
                2. Enter {documentType.replace('_', ' ')} Number
              </label>
              <input
                type="text"
                value={documentNumber}
                onChange={(e) => setDocumentNumber(e.target.value)}
                placeholder="e.g. 5621 8934 1120 or DL-042011002345"
                required
                className="w-full text-xs font-medium border border-gray-200 rounded-xl px-3.5 py-2.5 text-rentora-midnight focus:outline-none focus:border-rentora-indigo"
              />
              <p className="text-[11px] text-rentora-slate flex items-center gap-1">
                <Lock className="w-3 h-3 text-rentora-slate/70" />
                Numbers are masked at rest (e.g. ****-****-1120). Never shared with counterparty.
              </p>
            </div>

            {/* Step 3: Document Upload Boxes */}
            <div className="space-y-3">
              <label className="text-xs font-bold uppercase tracking-wider text-rentora-slate block">
                3. Upload Verification Photos
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {/* Front Side */}
                <div className="p-4 border-2 border-dashed border-gray-200 rounded-2xl text-center space-y-2 hover:border-rentora-indigo/50 transition-colors bg-rentora-cloud/30">
                  <div className="w-10 h-10 rounded-xl bg-rentora-indigo/10 mx-auto flex items-center justify-center text-rentora-indigo">
                    <FileText className="w-5 h-5" />
                  </div>
                  <div>
                    <span className="block text-xs font-bold text-rentora-midnight">ID Front Side</span>
                    <span className="text-[10px] text-rentora-slate">JPG, PNG, or PDF up to 5MB</span>
                  </div>
                  <input
                    type="text"
                    value={frontImageUrl}
                    onChange={(e) => setFrontImageUrl(e.target.value)}
                    placeholder="Photo URL or auto-upload"
                    className="w-full text-[10px] border border-gray-200 rounded-lg px-2 py-1 text-center text-rentora-slate"
                  />
                </div>

                {/* Back Side */}
                <div className="p-4 border-2 border-dashed border-gray-200 rounded-2xl text-center space-y-2 hover:border-rentora-indigo/50 transition-colors bg-rentora-cloud/30">
                  <div className="w-10 h-10 rounded-xl bg-rentora-teal/10 mx-auto flex items-center justify-center text-rentora-teal">
                    <UploadCloud className="w-5 h-5" />
                  </div>
                  <div>
                    <span className="block text-xs font-bold text-rentora-midnight">ID Back Side</span>
                    <span className="text-[10px] text-rentora-slate">Address & issue details</span>
                  </div>
                  <input
                    type="text"
                    value={backImageUrl}
                    onChange={(e) => setBackImageUrl(e.target.value)}
                    placeholder="Photo URL or auto-upload"
                    className="w-full text-[10px] border border-gray-200 rounded-lg px-2 py-1 text-center text-rentora-slate"
                  />
                </div>

                {/* Live Selfie */}
                <div className="p-4 border-2 border-dashed border-gray-200 rounded-2xl text-center space-y-2 hover:border-rentora-indigo/50 transition-colors bg-rentora-cloud/30">
                  <div className="w-10 h-10 rounded-xl bg-rentora-coral/10 mx-auto flex items-center justify-center text-rentora-coral">
                    <Camera className="w-5 h-5" />
                  </div>
                  <div>
                    <span className="block text-xs font-bold text-rentora-midnight">Clear Selfie</span>
                    <span className="text-[10px] text-rentora-slate">Match face with photo ID</span>
                  </div>
                  <input
                    type="text"
                    value={selfieImageUrl}
                    onChange={(e) => setSelfieImageUrl(e.target.value)}
                    placeholder="Selfie URL or auto-upload"
                    className="w-full text-[10px] border border-gray-200 rounded-lg px-2 py-1 text-center text-rentora-slate"
                  />
                </div>
              </div>
            </div>

            {/* Privacy & Compliance Consent */}
            <div className="p-4 rounded-xl bg-rentora-cloud/50 border border-gray-100 text-xs text-rentora-slate space-y-1.5">
              <p className="font-semibold text-rentora-midnight flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-rentora-teal" />
                Data Protection & IT Act Compliance
              </p>
              <p className="text-[11px] leading-relaxed">
                Documents are solely accessed by Rentora risk compliance officers for KYC identity validation pursuant to peer marketplace safety standards. We will never sell or disclose your documents to any 3rd-party marketing services.
              </p>
            </div>

            {/* Submit CTA */}
            <button
              type="submit"
              disabled={submitting}
              className="btn-primary w-full py-3.5 text-xs font-bold shadow-lg shadow-rentora-indigo/25 flex items-center justify-center gap-2"
            >
              {submitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Submitting Documents...</span>
                </>
              ) : (
                <>
                  <span>Submit for Verification</span>
                  <ChevronRight className="w-4 h-4" />
                </>
              )}
            </button>

          </form>
        </div>
      )}

    </div>
  );
};
