import React, { useState } from 'react';
import { FEATURES } from '../config/features';
import { 
  HelpCircle, 
  Search, 
  ChevronDown, 
  ChevronUp, 
  MessageSquare, 
  ShieldCheck, 
  Lock,
  ArrowRight,
  ExternalLink
} from 'lucide-react';

interface FaqItem {
  id: string;
  category: string;
  question: string;
  answer: string;
}

const FAQ_DATA: FaqItem[] = [
  // Rental Process
  {
    id: 'rp-1',
    category: 'Rental Process',
    question: 'How does peer-to-peer renting work on Rentora?',
    answer: 'Rentora connects verified owners who have idle gear with renters who need items temporarily. You pick dates on our interactive calendar, request a reservation, and complete a security hold. Once the owner approves, both parties meet for handover or utilize owner-provided delivery with mutual timestamped photo inspection.',
  },
  {
    id: 'rp-2',
    category: 'Rental Process',
    question: 'What happens if I need to cancel my rental booking?',
    answer: 'You can cancel free of charge any time before the owner hands over the item. Your security deposit and rental fees are immediately released back to your original payment method. Once handover is completed and verified, rentals are active and cancellation is subject to owner approval.',
  },
  {
    id: 'rp-3',
    category: 'Rental Process',
    question: 'Can I extend my rental duration after it starts?',
    answer: 'Yes! If the product has no conflicting bookings for the subsequent days, you can request an extension directly from your "My Rentals" dashboard. The server recalculates any duration discounts (such as 8% weekly or 15% monthly savings) dynamically.',
  },

  // Payments & Deposits
  {
    id: 'pd-1',
    category: 'Payments & Deposits',
    question: 'When is my refundable security deposit returned?',
    answer: 'The security deposit is held securely in platform escrow during your rental. As soon as you return the item and both parties complete the return inspection checklist, the deposit release is automatically triggered and credited back to your account within 24 to 48 hours.',
  },
  {
    id: 'pd-2',
    category: 'Payments & Deposits',
    question: 'What payment methods does Rentora accept?',
    answer: 'Rentora accepts UPI (Google Pay, PhonePe, Paytm), all major Debit/Credit Cards (Visa, Mastercard, RuPay), and Netbanking through our secure RBI-compliant Razorpay payment gateway.',
  },
  {
    id: 'pd-3',
    category: 'Payments & Deposits',
    question: 'How do coupon codes and promotional discounts work?',
    answer: 'You can enter promo codes like WELCOME50 or RENTORA10 at checkout in your cart. Discounts are validated server-side against minimum cart values and automatically deducted from the platform service fee.',
  },

  // Handover & Inspection
  {
    id: 'hi-1',
    category: 'Handover & Inspection',
    question: 'Why do both parties take photos during item handover?',
    answer: 'Rentora enforces a digital inspection checklist at both pickup and return. Both the renter and owner capture timestamped photos of the item from multiple angles and document cosmetic condition. This creates an indisputable tamper-proof record that prevents false damage claims and guarantees fairness.',
  },
  {
    id: 'hi-2',
    category: 'Handover & Inspection',
    question: 'What should I do if an item arrives damaged or non-functional?',
    answer: 'Inspect the item immediately during handover. If the item does not function as described or has undisclosed damage, do not accept the handover. Reject it in the app with photos, and your full deposit and rental amount will be refunded immediately.',
  },

  // Rentora Shield & Damage Protection
  {
    id: 'dp-1',
    category: 'Damage Protection',
    question: 'What is Rentora Shield (Damage Protection Add-on)?',
    answer: 'Rentora Shield is an optional 100% damage waiver add-on (+₹99) that caps the renter\'s financial liability for accidental operational damages or minor scratches up to ₹10,000. It provides peace of mind while enjoying high-value equipment like cameras and consoles.',
  },
  {
    id: 'dp-2',
    category: 'Damage Protection',
    question: 'What is excluded from Rentora Shield?',
    answer: 'Rentora Shield covers accidental physical damages. It does not cover deliberate neglect, water immersion of non-waterproof items, total asset theft, or lost accessories.',
  },

  // Owner Earnings & Lending
  {
    id: 'ol-1',
    category: 'Lending & Earnings',
    question: 'How much do item owners earn on Rentora?',
    answer: 'Owners keep 90% of every rental payment, with Rentora retaining a low 10% platform fee to cover insurance coordination, secure payment escrow, and verified community moderation. Active lenders earn between ₹15,000 and ₹45,000 per month on photography, gaming, and drone kits.',
  },
  {
    id: 'ol-2',
    category: 'Lending & Earnings',
    question: 'When do owners receive their payout?',
    answer: 'Payouts are transferred directly to your registered bank account via automated IMPS/NEFT within 24 hours of successful item handover to the verified renter.',
  },

  // KYC Verification
  {
    id: 'kyc-1',
    category: 'KYC & Safety',
    question: 'Why is KYC identity verification required?',
    answer: 'To protect community assets and prevent fraudulent transactions, Rentora requires renters and owners to verify a government-issued photo ID (Aadhaar, Driving License, Passport, or Voter ID). Full ID numbers are securely masked at rest (e.g. XXXX-XXXX-1120) and never shared with counterparties.',
  },
];

const CATEGORIES = [
  'All',
  'Rental Process',
  'Payments & Deposits',
  'Handover & Inspection',
  'Damage Protection',
  'Lending & Earnings',
  'KYC & Safety',
];

export const HelpCenterPage: React.FC = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [openFaqId, setOpenFaqId] = useState<string | null>('rp-1');

  const filteredFaqs = FAQ_DATA.filter((faq) => {
    const matchesCategory = selectedCategory === 'All' || faq.category === selectedCategory;
    const matchesQuery = 
      faq.question.toLowerCase().includes(searchQuery.toLowerCase()) ||
      faq.answer.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesQuery;
  });

  const toggleFaq = (id: string) => {
    setOpenFaqId(openFaqId === id ? null : id);
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
      
      {/* Header & Search */}
      <div className="text-center space-y-4 max-w-2xl mx-auto">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-rentora-indigo/10 text-rentora-indigo">
          <HelpCircle className="w-3.5 h-3.5" />
          <span>Rentora Help & Support Center</span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-rentora-midnight tracking-tight">
          How can we help you today?
        </h1>
        <p className="text-sm text-rentora-slate">
          Search frequently asked questions or explore our peer marketplace policies, security deposits, and handover guidelines.
        </p>

        {/* Search Bar */}
        <div className="relative pt-2">
          <Search className="w-5 h-5 text-rentora-slate absolute left-4 top-1/2 -translate-y-1/2 mt-1" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search questions (e.g. deposit refund, damage protection, handover photos)..."
            className="w-full pl-12 pr-4 py-3.5 text-xs sm:text-sm bg-white border border-gray-200 rounded-2xl shadow-sm text-rentora-midnight placeholder-rentora-slate focus:outline-none focus:border-rentora-indigo focus:ring-2 focus:ring-rentora-indigo/10 transition-all"
          />
        </div>
      </div>

      {/* Category Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none justify-start sm:justify-center">
        {CATEGORIES.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setSelectedCategory(cat)}
            className={`px-4 py-2 rounded-full text-xs font-bold whitespace-nowrap transition-all ${
              selectedCategory === cat
                ? 'bg-rentora-indigo text-white shadow-md shadow-rentora-indigo/20'
                : 'bg-white text-rentora-slate hover:text-rentora-midnight border border-gray-200'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* FAQ Accordion List */}
      <div className="space-y-3 max-w-3xl mx-auto">
        {filteredFaqs.length === 0 ? (
          <div className="text-center py-12 card space-y-2">
            <HelpCircle className="w-8 h-8 text-rentora-slate mx-auto" />
            <h4 className="font-bold text-sm text-rentora-midnight">No matching questions found</h4>
            <p className="text-xs text-rentora-slate">
              {FEATURES.AI_ENABLED
                ? 'Try searching different keywords or ask our AI policy assistant in the bottom drawer.'
                : 'Try searching different keywords or contact our support team below.'}
            </p>
          </div>
        ) : (
          filteredFaqs.map((faq) => {
            const isOpen = openFaqId === faq.id;
            return (
              <div
                key={faq.id}
                className="card p-0 border border-gray-200 overflow-hidden transition-all bg-white shadow-2xs"
              >
                <button
                  type="button"
                  onClick={() => toggleFaq(faq.id)}
                  className="w-full p-4 sm:p-5 flex items-center justify-between text-left gap-4 hover:bg-rentora-cloud/30 transition-colors"
                >
                  <span className="text-xs sm:text-sm font-bold text-rentora-midnight">
                    {faq.question}
                  </span>
                  <div className="shrink-0 text-rentora-slate">
                    {isOpen ? <ChevronUp className="w-4 h-4 text-rentora-indigo" /> : <ChevronDown className="w-4 h-4" />}
                  </div>
                </button>
                {isOpen && (
                  <div className="px-4 pb-5 sm:px-5 text-xs text-rentora-slate leading-relaxed border-t border-gray-100 pt-3 animate-in fade-in">
                    {faq.answer}
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>

      {/* Direct Support Channels (FR-37) */}
      <div className={`grid grid-cols-1 ${FEATURES.AI_ENABLED ? 'md:grid-cols-3 max-w-4xl' : 'md:grid-cols-2 max-w-3xl'} gap-5 mx-auto pt-4`}>
        {/* Channel 1: WhatsApp Support */}
        <a
          href="https://wa.me/919876543210?text=Hi%20Rentora%20Support,%20I%20have%20a%20question%20about%20my%20rental"
          target="_blank"
          rel="noopener noreferrer"
          className="card p-5 border-gray-200 hover:border-emerald-300 hover:shadow-md transition-all group flex flex-col justify-between"
        >
          <div className="space-y-2">
            <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center group-hover:scale-105 transition-transform">
              <MessageSquare className="w-5 h-5" />
            </div>
            <h4 className="text-sm font-bold text-rentora-midnight">WhatsApp Live Support</h4>
            <p className="text-xs text-rentora-slate">
              Chat directly with our support team on WhatsApp. Active 9 AM – 9 PM daily.
            </p>
          </div>
          <span className="text-xs font-bold text-emerald-600 flex items-center gap-1 pt-3 group-hover:underline">
            <span>Open WhatsApp Chat</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </span>
        </a>

        {/* Channel 2: AI Policy Assistant (RAG) */}
        {FEATURES.AI_ENABLED && (
          <div className="card p-5 border-gray-200 hover:border-rentora-indigo/50 hover:shadow-md transition-all group flex flex-col justify-between">
            <div className="space-y-2">
              <div className="w-10 h-10 rounded-xl bg-rentora-indigo/10 text-rentora-indigo flex items-center justify-center group-hover:scale-105 transition-transform">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <h4 className="text-sm font-bold text-rentora-midnight">AI Policy Assistant</h4>
              <p className="text-xs text-rentora-slate">
                Ask our AI assistant in the bottom drawer for instant policy lookups and dispute rules.
              </p>
            </div>
            <span className="text-xs font-bold text-rentora-indigo flex items-center gap-1 pt-3">
              <span>Always Available 24/7</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </span>
          </div>
        )}

        {/* Channel 3: Email Support */}
        <a
          href="mailto:support@rentora.in"
          className="card p-5 border-gray-200 hover:border-rentora-teal/50 hover:shadow-md transition-all group flex flex-col justify-between"
        >
          <div className="space-y-2">
            <div className="w-10 h-10 rounded-xl bg-rentora-teal/10 text-rentora-teal flex items-center justify-center group-hover:scale-105 transition-transform">
              <Lock className="w-5 h-5" />
            </div>
            <h4 className="text-sm font-bold text-rentora-midnight">Trust & Safety Escalations</h4>
            <p className="text-xs text-rentora-slate">
              For deposit disputes, item loss claims, or legal compliance inquiries.
            </p>
          </div>
          <span className="text-xs font-bold text-rentora-teal flex items-center gap-1 pt-3 group-hover:underline">
            <span>support@rentora.in</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </span>
        </a>
      </div>

    </div>
  );
};
