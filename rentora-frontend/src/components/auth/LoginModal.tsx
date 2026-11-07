import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { api } from '../../services/api';
import { 
  X, 
  Loader2, 
  AlertCircle, 
  ShieldCheck, 
  ArrowLeft,
  Mail,
  Camera,
  Laptop,
  Tv,
  Gamepad2,
  Wrench,
  Dumbbell,
  Tent,
  Sparkles
} from 'lucide-react';

interface LoginModalProps {
  isOpen: boolean;
  onClose: () => void;
  redirectUrl?: string;
}

export const LoginModal: React.FC<LoginModalProps> = ({ isOpen, onClose, redirectUrl = '/profile' }) => {
  const { login, loginWithOtp, loginWithGoogle } = useAuth();
  const navigate = useNavigate();

  const [authMode, setAuthMode] = useState<'OTP' | 'PASSWORD'>('OTP');
  const [step, setStep] = useState<'PHONE' | 'VERIFY'>('PHONE');

  // Phone OTP state
  const [phone, setPhone] = useState('');
  const [otp, setOtp] = useState('');
  const [devOtp, setDevOtp] = useState<string | null>(null);
  const [acceptTerms, setAcceptTerms] = useState(true);
  const [cooldown, setCooldown] = useState(0);

  // Email / Password state
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  // UI state
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Timer for OTP resend cooldown
  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = setInterval(() => {
      setCooldown((prev) => prev - 1);
    }, 1000);
    return () => clearInterval(timer);
  }, [cooldown]);

  if (!isOpen) return null;

  const handleSendOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    const cleanPhone = phone.replace(/\D/g, '');
    if (cleanPhone.length !== 10) {
      setErrorMessage('Please enter a valid 10-digit mobile number');
      return;
    }

    if (!acceptTerms) {
      setErrorMessage('Please accept the terms and privacy policy to continue');
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await api.sendOtp(cleanPhone);
      if (res && res.devOtp) {
        setDevOtp(res.devOtp);
      }
      setCooldown(res.cooldownSeconds || 60);
      setStep('VERIFY');
    } catch (err: any) {
      setErrorMessage(err?.response?.data?.message || err?.message || 'Failed to dispatch verification code');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    if (otp.length !== 6) {
      setErrorMessage('Please enter the 6-digit code sent to your phone');
      return;
    }

    setIsSubmitting(true);
    try {
      await loginWithOtp(phone, otp, undefined, acceptTerms);
      onClose();
      navigate(redirectUrl);
    } catch (err: any) {
      setErrorMessage(err?.response?.data?.message || err?.message || 'Invalid verification code');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handlePasswordLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setIsSubmitting(true);

    try {
      await login(email, password);
      onClose();
      navigate(redirectUrl);
    } catch (err: any) {
      setErrorMessage(err?.response?.data?.message || err?.message || 'Invalid email or password');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleGoogleLogin = async () => {
    setErrorMessage(null);
    setIsSubmitting(true);
    try {
      // Dev / Mock Google login
      await loginWithGoogle('google-dev-token-' + Date.now(), 'user@google.demo', 'Google Demo User');
      onClose();
      navigate(redirectUrl);
    } catch (err: any) {
      setErrorMessage(err?.response?.data?.message || 'Google sign in failed');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleQuickDemo = (demoEmail: string, demoPass: string) => {
    setAuthMode('PASSWORD');
    setEmail(demoEmail);
    setPassword(demoPass);
    setErrorMessage(null);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-200">
      <div 
        className="bg-white rounded-3xl max-w-4xl w-full shadow-2xl overflow-hidden border border-gray-100 flex flex-col md:flex-row relative max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 z-20 p-2 text-gray-400 hover:text-gray-700 bg-white/80 rounded-full hover:bg-gray-100 transition-colors"
          aria-label="Close modal"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Left Side: Illustrated Visual Section (Reference Screenshot 3) */}
        <div className="md:w-5/12 bg-gradient-to-br from-[#FFF8F0] via-[#FFF1E0] to-[#FFE8CC] p-8 sm:p-10 flex flex-col justify-between relative overflow-hidden border-b md:border-b-0 md:border-r border-orange-100">
          
          {/* Floating Category Bubble Icons */}
          <div className="relative h-44 sm:h-52 w-full flex items-center justify-center">
            {/* Center bubble */}
            <div className="w-16 h-16 rounded-2xl bg-white shadow-md flex items-center justify-center text-orange-500 z-10 animate-bounce duration-1000">
              <Camera className="w-8 h-8" />
            </div>
            {/* Orbiting bubbles */}
            <div className="absolute top-2 left-4 w-12 h-12 rounded-2xl bg-white shadow-xs flex items-center justify-center text-indigo-500">
              <Laptop className="w-6 h-6" />
            </div>
            <div className="absolute top-4 right-6 w-11 h-11 rounded-2xl bg-white shadow-xs flex items-center justify-center text-teal-500">
              <Gamepad2 className="w-5 h-5" />
            </div>
            <div className="absolute bottom-4 left-6 w-11 h-11 rounded-2xl bg-white shadow-xs flex items-center justify-center text-amber-600">
              <Wrench className="w-5 h-5" />
            </div>
            <div className="absolute bottom-2 right-4 w-12 h-12 rounded-2xl bg-white shadow-xs flex items-center justify-center text-rose-500">
              <Tv className="w-6 h-6" />
            </div>
            <div className="absolute top-1/2 left-0 -translate-y-1/2 w-9 h-9 rounded-xl bg-white/80 shadow-xs flex items-center justify-center text-purple-500">
              <Dumbbell className="w-4 h-4" />
            </div>
            <div className="absolute top-1/2 right-0 -translate-y-1/2 w-9 h-9 rounded-xl bg-white/80 shadow-xs flex items-center justify-center text-emerald-500">
              <Tent className="w-4 h-4" />
            </div>
          </div>

          {/* Value Prop Copy */}
          <div className="space-y-2 pt-4">
            <h2 className="text-2xl sm:text-3xl font-extrabold text-[#171A2F] tracking-tight leading-tight">
              Everything you need, on rent
            </h2>
            <p className="text-xs sm:text-sm text-gray-600 leading-relaxed">
              Appliances, furniture, electronics and more — over 24+ categories, delivered and serviced across India with 100% escrow protection.
            </p>
          </div>

          <div className="pt-4 text-[11px] text-gray-500 flex items-center gap-1.5">
            <ShieldCheck className="w-3.5 h-3.5 text-rentora-teal" />
            <span>Guaranteed zero double-booking & verified peers</span>
          </div>
        </div>

        {/* Right Side: Form Inputs */}
        <div className="md:w-7/12 p-8 sm:p-10 flex flex-col justify-center space-y-6 bg-white">
          
          {authMode === 'OTP' ? (
            step === 'PHONE' ? (
              /* Step 1: Mobile Number Input */
              <div className="space-y-5">
                <div>
                  <h3 className="text-2xl font-extrabold text-[#171A2F] tracking-tight">
                    Log in or sign up
                  </h3>
                  <p className="text-xs sm:text-sm text-gray-500 mt-1">
                    We will send a one-time code to verify your number
                  </p>
                </div>

                {errorMessage && (
                  <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl text-xs text-rose-700 flex items-center gap-2">
                    <AlertCircle className="w-4 h-4 text-rose-500 shrink-0" />
                    <span>{errorMessage}</span>
                  </div>
                )}

                <form onSubmit={handleSendOtp} className="space-y-4">
                  {/* Phone input with +91 country prefix */}
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-gray-700 uppercase tracking-wider">
                      Mobile number
                    </label>
                    <div className="flex items-center rounded-2xl border-2 border-gray-200 focus-within:border-orange-500 focus-within:ring-2 focus-within:ring-orange-100 transition-all overflow-hidden bg-white">
                      <div className="flex items-center gap-1.5 px-3.5 py-3 bg-gray-50 text-gray-700 font-semibold text-sm border-r border-gray-200 shrink-0">
                        <span className="text-base">🇮🇳</span>
                        <span>+91</span>
                      </div>
                      <input
                        type="tel"
                        maxLength={10}
                        value={phone}
                        onChange={(e) => setPhone(e.target.value.replace(/\D/g, ''))}
                        placeholder="00000 00000"
                        className="w-full px-4 py-3 text-sm text-[#171A2F] placeholder-gray-400 font-medium focus:outline-none"
                        autoFocus
                      />
                    </div>
                  </div>

                  {/* Terms checkbox */}
                  <div className="flex items-start gap-2.5 pt-1">
                    <input
                      type="checkbox"
                      id="terms-check"
                      checked={acceptTerms}
                      onChange={(e) => setAcceptTerms(e.target.checked)}
                      className="mt-0.5 w-4 h-4 rounded text-orange-500 focus:ring-orange-400 border-gray-300"
                    />
                    <label htmlFor="terms-check" className="text-xs text-gray-600 leading-relaxed cursor-pointer select-none">
                      I agree to the <span className="text-indigo-600 font-medium hover:underline">terms and conditions</span> and acknowledge the <span className="text-indigo-600 font-medium hover:underline">privacy policy</span>
                    </label>
                  </div>

                  {/* Send OTP button */}
                  <button
                    type="submit"
                    disabled={isSubmitting || phone.length < 10}
                    className="w-full py-3.5 px-4 bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 text-white font-extrabold rounded-2xl shadow-md transition-all flex items-center justify-center gap-2 text-sm disabled:opacity-50 disabled:cursor-not-allowed hover:scale-[1.01]"
                  >
                    {isSubmitting ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span>Sending Code...</span>
                      </>
                    ) : (
                      <span>Send OTP</span>
                    )}
                  </button>
                </form>

                {/* Divider */}
                <div className="relative flex py-1 items-center">
                  <div className="flex-grow border-t border-gray-200"></div>
                  <span className="flex-shrink mx-4 text-xs font-medium text-gray-400">or continue with</span>
                  <div className="flex-grow border-t border-gray-200"></div>
                </div>

                {/* Alternate Social / Email Buttons */}
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={handleGoogleLogin}
                    disabled={isSubmitting}
                    className="py-2.5 px-4 border border-gray-200 rounded-xl text-xs font-bold text-gray-700 hover:bg-gray-50 flex items-center justify-center gap-2 transition"
                  >
                    <svg className="w-4 h-4" viewBox="0 0 24 24">
                      <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                      <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                      <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"/>
                      <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"/>
                    </svg>
                    <span>Google</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setAuthMode('PASSWORD')}
                    className="py-2.5 px-4 border border-gray-200 rounded-xl text-xs font-bold text-gray-700 hover:bg-gray-50 flex items-center justify-center gap-2 transition"
                  >
                    <Mail className="w-4 h-4 text-indigo-500" />
                    <span>Email & Pass</span>
                  </button>
                </div>

                {/* Privacy Guarantee */}
                <div className="text-center text-[11px] text-gray-400 flex items-center justify-center gap-1">
                  <span>🔒 We never share your number</span>
                </div>
              </div>
            ) : (
              /* Step 2: 6-Digit OTP Verification Input */
              <div className="space-y-5">
                <button
                  type="button"
                  onClick={() => setStep('PHONE')}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-gray-500 hover:text-gray-900 transition"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>Change number (+91 {phone})</span>
                </button>

                <div>
                  <h3 className="text-2xl font-extrabold text-[#171A2F] tracking-tight">
                    Enter Verification Code
                  </h3>
                  <p className="text-xs sm:text-sm text-gray-500 mt-1">
                    We sent a 6-digit code to <strong>+91 {phone}</strong>
                  </p>
                </div>

                {errorMessage && (
                  <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl text-xs text-rose-700 flex items-center gap-2">
                    <AlertCircle className="w-4 h-4 text-rose-500 shrink-0" />
                    <span>{errorMessage}</span>
                  </div>
                )}

                {devOtp && (
                  <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl text-xs text-amber-900 space-y-1">
                    <div className="font-bold flex items-center gap-1.5 text-amber-800">
                      <Sparkles className="w-3.5 h-3.5 text-amber-600" />
                      <span>Development Mode (Console Dispatch)</span>
                    </div>
                    <p className="text-[11px] text-amber-700">
                      SMS gateways are simulated in local development. Your 6-digit code is:
                    </p>
                    <div className="text-base font-black text-amber-900 tracking-widest bg-white px-2 py-1 rounded-lg border border-amber-200 text-center font-mono">
                      {devOtp}
                    </div>
                  </div>
                )}

                <form onSubmit={handleVerifyOtp} className="space-y-4">
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-gray-700 uppercase tracking-wider">
                      6-Digit Code
                    </label>
                    <input
                      type="text"
                      maxLength={6}
                      value={otp}
                      onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))}
                      placeholder="• • • • • •"
                      className="w-full px-4 py-3 text-center tracking-[0.5em] text-xl font-bold rounded-2xl border-2 border-gray-200 focus:border-orange-500 focus:outline-none transition bg-white"
                      autoFocus
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={isSubmitting || otp.length !== 6}
                    className="w-full py-3.5 px-4 bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 text-white font-extrabold rounded-2xl shadow-md transition-all flex items-center justify-center gap-2 text-sm disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {isSubmitting ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span>Verifying...</span>
                      </>
                    ) : (
                      <span>Verify & Continue</span>
                    )}
                  </button>
                </form>

                <div className="flex items-center justify-between text-xs text-gray-500 pt-2">
                  <span>Didn't receive code?</span>
                  {cooldown > 0 ? (
                    <span className="font-semibold text-gray-400">Resend in {cooldown}s</span>
                  ) : (
                    <button
                      type="button"
                      onClick={handleSendOtp}
                      disabled={isSubmitting}
                      className="font-bold text-orange-600 hover:underline"
                    >
                      Resend OTP
                    </button>
                  )}
                </div>
              </div>
            )
          ) : (
            /* Email & Password Login Mode */
            <div className="space-y-5">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-2xl font-extrabold text-[#171A2F] tracking-tight">
                    Sign in with Email
                  </h3>
                  <p className="text-xs text-gray-500 mt-1">
                    Enter your email address and password
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setAuthMode('OTP')}
                  className="text-xs font-bold text-orange-600 hover:underline"
                >
                  Use Mobile OTP
                </button>
              </div>

              {errorMessage && (
                <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl text-xs text-rose-700 flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 text-rose-500 shrink-0" />
                  <span>{errorMessage}</span>
                </div>
              )}

              <form onSubmit={handlePasswordLogin} className="space-y-3">
                <div>
                  <label className="text-xs font-bold text-gray-700 uppercase tracking-wider block mb-1">
                    Email
                  </label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    placeholder="you@example.com"
                    className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:border-indigo-500"
                  />
                </div>

                <div>
                  <label className="text-xs font-bold text-gray-700 uppercase tracking-wider block mb-1">
                    Password
                  </label>
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    placeholder="••••••••"
                    className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:border-indigo-500"
                  />
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full py-3 bg-rentora-indigo hover:bg-indigo-700 text-white font-bold rounded-xl text-sm transition shadow-sm mt-2 flex items-center justify-center gap-2"
                >
                  {isSubmitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <span>Sign In</span>}
                </button>
              </form>

              {/* Demo personas */}
              <div className="pt-2 border-t border-gray-100">
                <span className="text-[10px] uppercase font-bold text-gray-400 block mb-2 text-center">
                  Quick Demo Accounts
                </span>
                <div className="grid grid-cols-3 gap-2">
                  <button
                    type="button"
                    onClick={() => handleQuickDemo('renter@rentora.local', 'RentoraPass123!')}
                    className="p-2 text-[11px] font-semibold border border-gray-200 rounded-lg hover:bg-gray-50 text-center"
                  >
                    Renter
                  </button>
                  <button
                    type="button"
                    onClick={() => handleQuickDemo('owner@rentora.local', 'RentoraPass123!')}
                    className="p-2 text-[11px] font-semibold border border-gray-200 rounded-lg hover:bg-gray-50 text-center"
                  >
                    Owner
                  </button>
                  <button
                    type="button"
                    onClick={() => handleQuickDemo('admin@rentora.local', 'RentoraAdmin123!')}
                    className="p-2 text-[11px] font-semibold border border-gray-200 rounded-lg hover:bg-gray-50 text-center"
                  >
                    Admin
                  </button>
                </div>
              </div>
            </div>
          )}

        </div>
      </div>
    </div>
  );
};
