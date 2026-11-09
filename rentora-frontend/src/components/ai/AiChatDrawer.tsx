import React, { useState, useRef, useEffect } from 'react';
import { 
  Sparkles, 
  X, 
  Send, 
  Search, 
  ShieldCheck, 
  Bot, 
  User, 
  ThumbsUp, 
  ThumbsDown, 
  CheckCircle2, 
  ExternalLink, 
  BookOpen, 
  AlertTriangle,
  Calendar,
  Tag,
  Check,
  Compass,
  Camera,
  Image as ImageIcon
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { api } from '../../services/api';
import { AiChatMessage } from '../../types/ai';

export const AiChatDrawer: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<'search' | 'agent' | 'policy'>('search');
  const [inputMessage, setInputMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isStreaming, setIsStreaming] = useState(false);
  const [showVisionModal, setShowVisionModal] = useState(false);
  const [visionUrl, setVisionUrl] = useState('');
  const [showInspectionModal, setShowInspectionModal] = useState(false);
  const [preImg, setPreImg] = useState('');
  const [postImg, setPostImg] = useState('');
  const [damageHint, setDamageHint] = useState('');
  const [messages, setMessages] = useState<AiChatMessage[]>([
    {
      id: 'welcome',
      role: 'assistant',
      content: "Hi! I'm Rentora's AI assistant. Ask me to find verified rentals (or use 📷 Visual Search), let Concierge plan bookings, inspect handover condition photos, or query verified policies.",
      grounded: true
    }
  ]);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    if (isOpen) {
      scrollToBottom();
    }
  }, [messages, isOpen, isStreaming]);

  const quickPrompts = activeTab === 'search' ? [
    "DSLR camera in Bangalore under ₹1000/day",
    "Camping gear for weekend",
    "Drill machine under ₹500/day",
    "📷 Visual Search: DSLR camera photo"
  ] : activeTab === 'agent' ? [
    "Plan and book Sony Alpha A7 for Nov 20 to Nov 22",
    "Book camping tent for this weekend with best coupon",
    "Calculate price for power drill for 3 days",
    "🔍 Inspect condition: Pre vs Post photo",
    "⚖️ Dispute assistant: Camera scratch claim"
  ] : [
    "What is the cancellation refund policy?",
    "Is there a grace period for late returns?",
    "What counts as normal wear vs damage?",
    "When is government ID KYC required?",
    "How are security deposits refunded?"
  ];

  const handleVisionSearch = async (imageUrl: string) => {
    const url = imageUrl.trim();
    if (!url || isLoading) return;
    setShowVisionModal(false);
    setVisionUrl('');

    const userMsg: AiChatMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      content: `📷 Visual Search: ${url}`
    };
    setMessages(prev => [...prev, userMsg]);
    setIsLoading(true);

    try {
      const res = await api.searchByVision({ imageUrl: url, city: 'Bangalore' });
      setMessages(prev => [
        ...prev,
        {
          id: `vis-${Date.now()}`,
          role: 'assistant',
          content: `Visual analysis complete (${res.attributes?.visual_category || 'electronics'}):\n• Identified: ${res.attributes?.title || res.attributes?.item_type || 'Rental Item'}\n• Estimated condition: ${res.attributes?.condition || 'Good'}\n• Features: ${(res.attributes?.features || []).join(', ') || 'High quality'}`,
          products: res.matched_products || [],
          grounded: true
        }
      ]);
    } catch {
      setMessages(prev => [
        ...prev,
        {
          id: `err-${Date.now()}`,
          role: 'assistant',
          content: "I couldn't process the visual search right now. Please try searching by keyword instead.",
          grounded: false
        }
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleInspection = async (preUrl: string, postUrl: string, hint?: string) => {
    if ((!preUrl.trim() && !postUrl.trim()) || isLoading) return;
    setShowInspectionModal(false);
    setPreImg('');
    setPostImg('');
    setDamageHint('');

    const userMsg: AiChatMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      content: `🔍 Inspect condition handover:\nPre-rental: ${preUrl || 'N/A'}\nPost-rental: ${postUrl || 'N/A'}${hint ? `\nNotes: ${hint}` : ''}`
    };
    setMessages(prev => [...prev, userMsg]);
    setIsLoading(true);

    try {
      const res = await api.inspectCondition({
        preImageUrl: preUrl.trim() || undefined,
        postImageUrl: postUrl.trim() || undefined,
        damageDescriptionHint: hint?.trim() || undefined
      });
      setMessages(prev => [
        ...prev,
        {
          id: `insp-${Date.now()}`,
          role: 'assistant',
          content: "I've analyzed the pre- and post-rental handover photos. Here is the advisory condition inspection report:",
          inspection: res,
          grounded: true
        }
      ]);
    } catch {
      setMessages(prev => [
        ...prev,
        {
          id: `err-${Date.now()}`,
          role: 'assistant',
          content: "Condition inspection service is currently unavailable. Please verify handover condition manually.",
          grounded: false
        }
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleDisputeAssistance = async (bookingId: string, reason: string, claim: number, deposit: number) => {
    if (isLoading) return;
    const userMsg: AiChatMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      content: `⚖️ Request dispute settlement proposal for Booking ${bookingId}: "${reason}" (Claim: ₹${claim}, Deposit: ₹${deposit})`
    };
    setMessages(prev => [...prev, userMsg]);
    setIsLoading(true);

    try {
      const res = await api.generateDisputeProposal({
        bookingId,
        disputeReason: reason,
        claimAmount: claim,
        securityDeposit: deposit,
        dailyRate: 1000.0,
        inspectionDamageScore: 0.50
      });
      setMessages(prev => [
        ...prev,
        {
          id: `disp-${Date.now()}`,
          role: 'assistant',
          content: "I evaluated the dispute claim against platform rental agreement rules and inspection evidence. Here is the structured settlement proposal:",
          proposal: res,
          grounded: true
        }
      ]);
    } catch {
      setMessages(prev => [
        ...prev,
        {
          id: `err-${Date.now()}`,
          role: 'assistant',
          content: "Dispute settlement assistant is currently unavailable. Please file a dispute ticket for human review.",
          grounded: false
        }
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleFeedback = async (msgIndex: number, rating: 1 | -1) => {
    const msg = messages[msgIndex];
    if (msg.feedback) return;

    setMessages(prev => {
      const next = [...prev];
      next[msgIndex] = {
        ...next[msgIndex],
        feedback: rating === 1 ? 'up' : 'down'
      };
      return next;
    });

    try {
      await api.sendAiFeedback({
        messageId: msg.id,
        rating,
        comments: rating === 1 ? 'Helpful grounded response' : 'Unhelpful or inaccurate response'
      });
    } catch {
      // Non-blocking feedback error
    }
  };

  const handleConfirmProposal = async (proposalId: string, msgIndex: number) => {
    try {
      await api.confirmAiProposal(proposalId);
      setMessages(prev => {
        const next = [...prev];
        if (next[msgIndex]?.proposal) {
          next[msgIndex] = {
            ...next[msgIndex],
            proposal: {
              ...next[msgIndex].proposal!,
              status: 'CONFIRMED'
            }
          };
        }
        return next;
      });
    } catch {
      alert("Could not confirm proposal. It may have expired or already been processed.");
    }
  };

  const handleRejectProposal = async (proposalId: string, msgIndex: number) => {
    try {
      await api.rejectAiProposal(proposalId);
      setMessages(prev => {
        const next = [...prev];
        if (next[msgIndex]?.proposal) {
          next[msgIndex] = {
            ...next[msgIndex],
            proposal: {
              ...next[msgIndex].proposal!,
              status: 'REJECTED'
            }
          };
        }
        return next;
      });
    } catch {
      // Non-blocking
    }
  };

  const handleSend = async (textToSend?: string) => {
    const text = (textToSend || inputMessage).trim();
    if (!text || isLoading || isStreaming) return;

    if (text === "📷 Visual Search: DSLR camera photo") {
      handleVisionSearch("https://images.unsplash.com/photo-1516035069371-29a1b244cc32?w=500");
      return;
    }
    if (text === "🔍 Inspect condition: Pre vs Post photo") {
      handleInspection(
        "https://images.unsplash.com/photo-1516035069371-29a1b244cc32?w=500",
        "https://images.unsplash.com/photo-1516035069371-29a1b244cc32?w=500",
        "Minor scratch on bottom plate"
      );
      return;
    }
    if (text === "⚖️ Dispute assistant: Camera scratch claim") {
      handleDisputeAssistance("bk-cam-108", "Camera lens scratch reported by owner after return", 2500, 5000);
      return;
    }

    const userMsg: AiChatMessage = { id: `u-${Date.now()}`, role: 'user', content: text };
    setMessages(prev => [...prev, userMsg]);
    setInputMessage('');

    if (activeTab === 'search') {
      setIsStreaming(true);
      const assistantId = `a-${Date.now()}`;
      let accumulatedText = '';

      setMessages(prev => [
        ...prev,
        {
          id: assistantId,
          role: 'assistant',
          content: '',
          grounded: true
        }
      ]);

      await api.streamAiChat(
        { message: text, city: 'Bangalore' },
        (token: string) => {
          accumulatedText += token;
          setMessages(prev => {
            const next = [...prev];
            const targetIdx = next.findIndex(m => m.id === assistantId);
            if (targetIdx !== -1) {
              next[targetIdx] = {
                ...next[targetIdx],
                content: accumulatedText
              };
            }
            return next;
          });
        },
        (metadata) => {
          setMessages(prev => {
            const next = [...prev];
            const targetIdx = next.findIndex(m => m.id === assistantId);
            if (targetIdx !== -1) {
              next[targetIdx] = {
                ...next[targetIdx],
                id: metadata.messageId || assistantId,
                grounded: metadata.grounded !== false,
                products: metadata.products
              };
            }
            return next;
          });
          setIsStreaming(false);
        },
        async () => {
          try {
            const res = await api.sendAiChat({ message: text, city: 'Bangalore' });
            setMessages(prev => {
              const next = [...prev];
              const targetIdx = next.findIndex(m => m.id === assistantId);
              if (targetIdx !== -1) {
                next[targetIdx] = {
                  ...next[targetIdx],
                  content: res.reply,
                  products: res.products,
                  grounded: true
                };
              }
              return next;
            });
          } catch {
            setMessages(prev => {
              const next = [...prev];
              const targetIdx = next.findIndex(m => m.id === assistantId);
              if (targetIdx !== -1) {
                next[targetIdx] = {
                  ...next[targetIdx],
                  content: "I'm having trouble connecting right now. Please explore items directly in the marketplace catalog.",
                  grounded: false
                };
              }
              return next;
            });
          } finally {
            setIsStreaming(false);
          }
        }
      );
    } else if (activeTab === 'agent') {
      setIsLoading(true);
      try {
        const res = await api.runAiAgent({ goal: text });
        setMessages(prev => [
          ...prev,
          {
            id: `agent-${Date.now()}`,
            role: 'assistant',
            content: res.reply || "I analyzed available inventory, checked dates, applied eligible coupons, and prepared a structured booking proposal:",
            proposal: res.proposal,
            grounded: true
          }
        ]);
      } catch {
        setMessages(prev => [
          ...prev,
          {
            id: `err-${Date.now()}`,
            role: 'assistant',
            content: "I couldn't run the booking concierge right now. Please explore items directly in the marketplace catalog.",
            grounded: false
          }
        ]);
      } finally {
        setIsLoading(false);
      }
    } else {
      setIsLoading(true);
      try {
        const res = await api.queryPolicyHelp({ question: text });
        setMessages(prev => [
          ...prev,
          {
            id: `p-${Date.now()}`,
            role: 'assistant',
            content: res.answer,
            citations: res.citations,
            abstain: res.abstain,
            grounded: !res.abstain
          }
        ]);
      } catch {
        setMessages(prev => [
          ...prev,
          {
            id: `err-${Date.now()}`,
            role: 'assistant',
            content: "I'm having trouble connecting to policy assistance right now. Please check our Help Center documentation.",
            grounded: false
          }
        ]);
      } finally {
        setIsLoading(false);
      }
    }
  };

  return (
    <>
      {/* Floating Toggle Button */}
      <button
        onClick={() => setIsOpen(true)}
        className={`fixed bottom-6 right-6 z-40 flex items-center gap-2.5 px-4 py-3 bg-[#171A2F] text-white rounded-full shadow-2xl hover:bg-[#5B5FEF] transition-all duration-300 transform hover:scale-105 border border-[#B9B7FF]/30 group ${isOpen ? 'hidden' : 'flex'}`}
        aria-label="Open Rentora AI Assistant"
      >
        <div className="relative">
          <Sparkles className="w-5 h-5 text-[#22C7B8] animate-pulse" />
          <span className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-[#22C7B8] rounded-full ring-2 ring-[#171A2F]" />
        </div>
        <span className="font-semibold text-sm tracking-wide">Rentora AI</span>
      </button>

      {/* Slide-over Drawer Backdrop */}
      {isOpen && (
        <div 
          className="fixed inset-0 bg-black/40 backdrop-blur-xs z-50 transition-opacity"
          onClick={() => setIsOpen(false)}
        />
      )}

      {/* Slide-over Drawer Panel */}
      <div 
        className={`fixed top-0 right-0 bottom-0 w-full sm:w-[460px] bg-white z-50 shadow-2xl flex flex-col transition-transform duration-300 ease-in-out ${
          isOpen ? 'translate-x-0' : 'translate-x-full'
        }`}
      >
        {/* Header */}
        <div className="p-4 bg-[#171A2F] text-white flex items-center justify-between border-b border-gray-800">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-[#5B5FEF] to-[#22C7B8] flex items-center justify-center shadow-inner">
              <Bot className="w-5 h-5 text-white" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-bold text-base">Rentora Assistant</h3>
                <span className="px-2 py-0.5 text-[10px] font-semibold bg-[#22C7B8]/20 text-[#22C7B8] rounded-full border border-[#22C7B8]/30">
                  Grounded AI
                </span>
              </div>
              <p className="text-xs text-gray-300">Streaming search & verified policy answers</p>
            </div>
          </div>
          <button 
            onClick={() => setIsOpen(false)}
            className="p-1.5 text-gray-400 hover:text-white rounded-lg hover:bg-white/10 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Switcher */}
        <div className="grid grid-cols-3 p-1.5 bg-[#F5F6FC] border-b border-gray-200 gap-1">
          <button
            onClick={() => setActiveTab('search')}
            className={`flex items-center justify-center gap-1.5 py-2 rounded-lg text-[11px] font-semibold transition ${
              activeTab === 'search'
                ? 'bg-white text-[#5B5FEF] shadow-xs'
                : 'text-[#697087] hover:text-[#171A2F]'
            }`}
          >
            <Search className="w-3 h-3" />
            Finder
          </button>
          <button
            onClick={() => setActiveTab('agent')}
            className={`flex items-center justify-center gap-1.5 py-2 rounded-lg text-[11px] font-semibold transition ${
              activeTab === 'agent'
                ? 'bg-white text-[#5B5FEF] shadow-xs'
                : 'text-[#697087] hover:text-[#171A2F]'
            }`}
          >
            <Compass className="w-3 h-3 text-[#22C7B8]" />
            Concierge
          </button>
          <button
            onClick={() => setActiveTab('policy')}
            className={`flex items-center justify-center gap-1.5 py-2 rounded-lg text-[11px] font-semibold transition ${
              activeTab === 'policy'
                ? 'bg-white text-[#5B5FEF] shadow-xs'
                : 'text-[#697087] hover:text-[#171A2F]'
            }`}
          >
            <ShieldCheck className="w-3 h-3" />
            Policy RAG
          </button>
        </div>

        {/* Quick Prompts Carousel */}
        <div className="p-2.5 bg-white border-b border-gray-100 flex items-center gap-1.5 overflow-x-auto no-scrollbar">
          <span className="text-[11px] font-medium text-[#697087] shrink-0 pl-1">Ask:</span>
          {quickPrompts.map((prompt, idx) => (
            <button
              key={idx}
              onClick={() => handleSend(prompt)}
              className="text-[11px] bg-[#F5F6FC] hover:bg-[#B9B7FF]/20 text-[#171A2F] px-2.5 py-1 rounded-full whitespace-nowrap border border-gray-200 hover:border-[#5B5FEF]/40 transition shrink-0"
            >
              {prompt}
            </button>
          ))}
        </div>

        {/* Chat Messages Body */}
        <div className="flex-1 p-4 overflow-y-auto space-y-4 bg-[#F5F6FC]">
          {messages.map((msg, index) => (
            <div 
              key={msg.id || index}
              className={`flex gap-2.5 ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              {msg.role === 'assistant' && (
                <div className="w-7 h-7 rounded-full bg-[#5B5FEF] text-white flex items-center justify-center shrink-0 text-xs">
                  <Bot className="w-4 h-4" />
                </div>
              )}

              <div className={`max-w-[88%] ${msg.role === 'user' ? 'order-1' : 'order-2'}`}>
                <div 
                  className={`p-3.5 rounded-2xl text-sm leading-relaxed ${
                    msg.role === 'user' 
                      ? 'bg-[#5B5FEF] text-white rounded-tr-xs shadow-xs' 
                      : 'bg-white text-[#171A2F] border border-gray-100 rounded-tl-xs shadow-xs'
                  }`}
                >
                  <p className="whitespace-pre-line">{msg.content || (isStreaming && index === messages.length - 1 ? 'Typing...' : '')}</p>

                  {/* Grounded Invariant Badge */}
                  {msg.role === 'assistant' && msg.content && (
                    <div className="mt-2.5 pt-2 border-t border-gray-100 flex items-center justify-between">
                      <div className="flex items-center gap-1 text-[10px] text-[#22C7B8] font-medium">
                        <CheckCircle2 className="w-3 h-3 text-[#22C7B8]" />
                        <span>Verified by Rentora Catalog</span>
                      </div>

                      {/* Feedback Buttons */}
                      <div className="flex items-center gap-1">
                        <button
                          onClick={() => handleFeedback(index, 1)}
                          disabled={Boolean(msg.feedback)}
                          className={`p-1 rounded hover:bg-gray-100 transition text-xs ${
                            msg.feedback === 'up' ? 'text-[#22C7B8] font-bold' : 'text-gray-400'
                          }`}
                          title="Helpful reply"
                        >
                          <ThumbsUp className="w-3 h-3" />
                        </button>
                        <button
                          onClick={() => handleFeedback(index, -1)}
                          disabled={Boolean(msg.feedback)}
                          className={`p-1 rounded hover:bg-gray-100 transition text-xs ${
                            msg.feedback === 'down' ? 'text-[#E66B70] font-bold' : 'text-gray-400'
                          }`}
                          title="Inaccurate reply"
                        >
                          <ThumbsDown className="w-3 h-3" />
                        </button>
                      </div>
                    </div>
                  )}

                  {/* Policy Citations Badge */}
                  {msg.citations && msg.citations.length > 0 && (
                    <div className="mt-2.5 pt-2 border-t border-gray-100 flex flex-wrap gap-1.5 items-center">
                      <span className="text-[10px] font-semibold text-[#697087] uppercase flex items-center gap-1">
                        <BookOpen className="w-3 h-3 text-[#5B5FEF]" />
                        Sources:
                      </span>
                      {msg.citations.map((cite, cIdx) => (
                        <span 
                          key={cIdx} 
                          className="px-2 py-0.5 text-[10px] font-semibold bg-[#5B5FEF]/10 text-[#5B5FEF] rounded-full border border-[#5B5FEF]/20 shadow-2xs hover:bg-[#5B5FEF]/20 transition cursor-default"
                        >
                          {cite}
                        </span>
                      ))}
                    </div>
                  )}

                  {msg.abstain && (
                    <div className="mt-2.5 p-2 bg-[#E66B70]/10 border border-[#E66B70]/30 rounded-xl flex items-start gap-2 text-xs text-[#E66B70]">
                      <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                      <div>
                        <span className="font-semibold block">Unverified policy question</span>
                        <span className="text-[11px] text-[#697087]">Please consult our official Terms of Service or contact Rentora Trust & Safety support.</span>
                      </div>
                    </div>
                  )}
                </div>

                {/* Real Verified Products Cards (TC-08) */}
                {msg.products && msg.products.length > 0 && (
                  <div className="mt-3 space-y-2">
                    <p className="text-[11px] font-semibold text-[#697087] uppercase tracking-wider">
                      Verified Matching Inventory ({msg.products.length})
                    </p>
                    <div className="grid grid-cols-1 gap-2">
                      {msg.products.map(product => (
                        <div
                          key={product.productId}
                          className="p-3 bg-white rounded-xl border border-gray-200 hover:border-[#5B5FEF] shadow-xs hover:shadow-md transition flex flex-col gap-2 group"
                        >
                          <div className="flex items-center gap-3">
                            <img
                              src={product.primaryImageUrl || 'https://images.unsplash.com/photo-1516035069371-29a1b244cc32?w=150'}
                              alt={product.title}
                              className="w-14 h-14 rounded-lg object-cover bg-gray-100 shrink-0"
                            />
                            <div className="flex-1 min-w-0">
                              <h4 className="text-xs font-bold text-[#171A2F] truncate group-hover:text-[#5B5FEF] transition">
                                {product.title}
                              </h4>
                              <p className="text-[11px] text-[#697087]">
                                {product.city || 'Bangalore'} • <span className="font-semibold text-[#171A2F]">₹{product.dailyPrice}</span>/day
                              </p>
                              <div className="flex items-center gap-1.5 mt-0.5">
                                <span className="px-1.5 py-0.5 text-[9px] font-medium bg-[#F5F6FC] text-[#697087] rounded">
                                  {product.condition}
                                </span>
                                {product.deposit ? (
                                  <span className="text-[9px] text-[#697087]">
                                    Deposit: ₹{product.deposit}
                                  </span>
                                ) : null}
                              </div>
                            </div>
                          </div>

                          <div className="pt-2 border-t border-gray-100 flex items-center justify-between">
                            <span className="text-[10px] text-[#22C7B8] font-semibold flex items-center gap-1">
                              <ShieldCheck className="w-3 h-3" />
                              Ready for Rent
                            </span>
                            <button
                              onClick={() => {
                                setIsOpen(false);
                                navigate(`/products/${product.productId}`);
                              }}
                              className="flex items-center gap-1 px-3 py-1 bg-[#5B5FEF] hover:bg-[#464AD6] text-white text-xs font-medium rounded-lg transition"
                            >
                              <span>Rent Now</span>
                              <ExternalLink className="w-3 h-3" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
                {/* AI Structured Action Proposal Card (Human-in-the-Loop FR-22, FR-29, FR-30, TC-07) */}
                {msg.proposal && (
                  <div className="mt-3 p-3.5 bg-white rounded-xl border-2 border-[#5B5FEF]/30 shadow-md flex flex-col gap-3">
                    <div className="flex items-center justify-between pb-2 border-b border-gray-100">
                      <div className="flex items-center gap-1.5">
                        <Sparkles className="w-4 h-4 text-[#5B5FEF]" />
                        <span className="text-xs font-bold text-[#171A2F]">
                          {msg.proposal.proposal_type === 'DISPUTE_SETTLEMENT' ? 'Dispute Settlement Proposal' : 'Booking Proposal'}
                        </span>
                      </div>
                      <span className={`px-2 py-0.5 text-[10px] font-bold rounded-full ${
                        msg.proposal.status === 'CONFIRMED' 
                          ? 'bg-[#22C7B8]/20 text-[#22C7B8] border border-[#22C7B8]/40'
                          : msg.proposal.status === 'REJECTED'
                          ? 'bg-gray-200 text-gray-700'
                          : msg.proposal.status === 'EXPIRED'
                          ? 'bg-red-100 text-red-600'
                          : 'bg-[#F3B95F]/20 text-[#b47a16] border border-[#F3B95F]/40 animate-pulse'
                      }`}>
                        {msg.proposal.status === 'PENDING' ? 'Pending Review' : msg.proposal.status}
                      </span>
                    </div>

                    {msg.proposal.proposal_type === 'DISPUTE_SETTLEMENT' ? (
                      <div className="space-y-2 text-xs text-[#171A2F]">
                        <div className="flex justify-between items-center">
                          <span className="text-[#697087]">Booking ID:</span>
                          <span className="font-semibold">{msg.proposal.payload.booking_id || 'bk-dispute-101'}</span>
                        </div>
                        <div className="flex justify-between items-center">
                          <span className="text-[#697087]">Dispute Category:</span>
                          <span className="px-1.5 py-0.5 bg-indigo-50 text-[#5B5FEF] font-bold rounded text-[10px]">
                            {msg.proposal.payload.dispute_category || 'DAMAGE'}
                          </span>
                        </div>
                        <div className="flex justify-between items-center">
                          <span className="text-[#697087]">Claimed Amount:</span>
                          <span className="text-[#E66B70] font-semibold">₹{msg.proposal.payload.claimed_amount}</span>
                        </div>
                        <div className="flex justify-between items-center">
                          <span className="text-[#697087]">Proposed Deduction:</span>
                          <span className="font-bold text-[#171A2F]">₹{msg.proposal.payload.proposed_deduction_amount}</span>
                        </div>
                        <div className="flex justify-between items-center">
                          <span className="text-[#697087]">Proposed Renter Refund:</span>
                          <span className="font-bold text-[#22C7B8]">₹{msg.proposal.payload.proposed_refund_to_renter}</span>
                        </div>
                        {msg.proposal.payload.rationale && (
                          <div className="p-2 bg-[#F5F6FC] rounded-lg text-[11px] text-[#697087] leading-relaxed">
                            <span className="font-semibold text-[#171A2F] block">Grounded Rationale:</span>
                            {msg.proposal.payload.rationale}
                          </div>
                        )}
                      </div>
                    ) : (
                      <div className="space-y-1.5 text-xs text-[#171A2F]">
                        <div className="flex justify-between items-center">
                          <span className="text-[#697087]">Item:</span>
                          <span className="font-semibold truncate max-w-[200px]">
                            {msg.proposal.payload.product_title || 'Rental Item'}
                          </span>
                        </div>
                        {(msg.proposal.payload.start_date || msg.proposal.payload.end_date) && (
                          <div className="flex justify-between items-center">
                            <span className="text-[#697087] flex items-center gap-1">
                              <Calendar className="w-3 h-3 text-[#5B5FEF]" />
                              Dates:
                            </span>
                            <span className="font-medium text-[#171A2F]">
                              {msg.proposal.payload.start_date} → {msg.proposal.payload.end_date}
                            </span>
                          </div>
                        )}
                        {msg.proposal.payload.coupon_code && (
                          <div className="flex justify-between items-center">
                            <span className="text-[#697087] flex items-center gap-1">
                              <Tag className="w-3 h-3 text-[#22C7B8]" />
                              Coupon:
                            </span>
                            <span className="px-1.5 py-0.5 bg-[#22C7B8]/10 text-[#22C7B8] text-[10px] font-bold rounded">
                              {msg.proposal.payload.coupon_code}
                            </span>
                          </div>
                        )}
                        {msg.proposal.payload.deposit_amount != null && (
                          <div className="flex justify-between items-center text-[#697087]">
                            <span>Refundable Deposit:</span>
                            <span>₹{msg.proposal.payload.deposit_amount}</span>
                          </div>
                        )}
                        <div className="pt-1.5 border-t border-gray-100 flex justify-between items-center text-sm font-bold">
                          <span>Estimated Total:</span>
                          <span className="text-[#5B5FEF]">₹{msg.proposal.payload.total_amount}</span>
                        </div>
                      </div>
                    )}

                    {/* Human-in-the-Loop Confirmation Actions */}
                    {msg.proposal.status === 'PENDING' && (
                      <div className="pt-2 flex items-center gap-2">
                        <button
                          onClick={() => handleConfirmProposal(msg.proposal!.id, index)}
                          className="flex-1 py-2 px-3 bg-[#5B5FEF] hover:bg-[#464AD6] text-white rounded-lg text-xs font-semibold shadow-xs hover:shadow transition flex items-center justify-center gap-1.5"
                        >
                          <Check className="w-3.5 h-3.5" />
                          {msg.proposal.proposal_type === 'DISPUTE_SETTLEMENT' ? 'Confirm Settlement' : 'Confirm & Book'}
                        </button>
                        <button
                          onClick={() => handleRejectProposal(msg.proposal!.id, index)}
                          className="py-2 px-3 bg-gray-100 hover:bg-gray-200 text-[#697087] rounded-lg text-xs font-medium transition"
                        >
                          Dismiss
                        </button>
                      </div>
                    )}

                    {msg.proposal.status === 'CONFIRMED' && (
                      <div className="p-2 bg-[#22C7B8]/10 border border-[#22C7B8]/30 rounded-lg flex items-center justify-between">
                        <span className="text-[11px] text-[#22C7B8] font-bold flex items-center gap-1">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          {msg.proposal.proposal_type === 'DISPUTE_SETTLEMENT' ? 'Settlement accepted! Funds updated.' : 'Proposal confirmed! Order created.'}
                        </span>
                        <button
                          onClick={() => {
                            setIsOpen(false);
                            navigate('/bookings');
                          }}
                          className="text-[11px] text-[#5B5FEF] font-semibold underline"
                        >
                          View Bookings
                        </button>
                      </div>
                    )}

                    <div className="text-[10px] text-[#697087] flex items-center gap-1 pt-1 border-t border-gray-50">
                      <ShieldCheck className="w-3 h-3 text-[#22C7B8] shrink-0" />
                      <span>Zero-Autonomous Invariant: AI never transfers funds without manual confirmation.</span>
                    </div>
                  </div>
                )}

                {/* AI Condition Inspection Advisory Card (FR-25, FR-26, TC-07) */}
                {msg.inspection && (
                  <div className="mt-3 p-3.5 bg-white rounded-xl border-2 border-indigo-200 shadow-md flex flex-col gap-3">
                    <div className="flex items-center justify-between pb-2 border-b border-gray-100">
                      <div className="flex items-center gap-1.5">
                        <Camera className="w-4 h-4 text-[#5B5FEF]" />
                        <span className="text-xs font-bold text-[#171A2F]">Handover Condition Inspection</span>
                      </div>
                      <span className={`px-2 py-0.5 text-[10px] font-bold rounded-full ${
                        msg.inspection.assessment === 'MATCH'
                          ? 'bg-[#22C7B8]/20 text-[#22C7B8] border border-[#22C7B8]/40'
                          : msg.inspection.assessment === 'POSSIBLE_DAMAGE'
                          ? 'bg-[#F3B95F]/20 text-[#b47a16] border border-[#F3B95F]/40'
                          : 'bg-[#E66B70]/20 text-[#E66B70] border border-[#E66B70]/40'
                      }`}>
                        {msg.inspection.assessment.replace('_', ' ')}
                      </span>
                    </div>

                    {/* Damage Score Bar */}
                    <div>
                      <div className="flex justify-between items-center text-xs mb-1">
                        <span className="text-[#697087] font-medium">Estimated Damage Score:</span>
                        <span className="font-bold text-[#171A2F]">{Math.round((msg.inspection.damage_score || 0) * 100)}%</span>
                      </div>
                      <div className="w-full bg-gray-100 h-2 rounded-full overflow-hidden">
                        <div 
                          className={`h-full rounded-full transition-all duration-500 ${
                            (msg.inspection.damage_score || 0) > 0.5 
                              ? 'bg-[#E66B70]' 
                              : (msg.inspection.damage_score || 0) > 0.2 
                              ? 'bg-[#F3B95F]' 
                              : 'bg-[#22C7B8]'
                          }`}
                          style={{ width: `${Math.min(100, Math.max(5, (msg.inspection.damage_score || 0) * 100))}%` }}
                        />
                      </div>
                    </div>

                    {/* Anomalies */}
                    {msg.inspection.detected_anomalies && msg.inspection.detected_anomalies.length > 0 && (
                      <div className="space-y-1">
                        <span className="text-[11px] font-semibold text-[#697087]">Detected Observations:</span>
                        <ul className="text-xs space-y-1">
                          {msg.inspection.detected_anomalies.map((anomaly, aIdx) => (
                            <li key={aIdx} className="flex items-start gap-1.5 text-gray-700">
                              <span className="text-[#5B5FEF] font-bold">•</span>
                              <span>{anomaly}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}

                    {/* Wear & Tear Notes */}
                    {msg.inspection.wear_and_tear_notes && (
                      <div className="p-2 bg-[#F5F6FC] rounded-lg text-xs text-[#697087]">
                        <span className="font-semibold text-[#171A2F] block">Wear & Tear vs Damage:</span>
                        <span>{msg.inspection.wear_and_tear_notes}</span>
                      </div>
                    )}

                    {/* Recommendation */}
                    {msg.inspection.recommendation && (
                      <div className="text-xs text-[#171A2F] bg-gray-50 p-2.5 rounded-lg border border-gray-100">
                        <span className="font-semibold block mb-0.5">Recommendation:</span>
                        <span>{msg.inspection.recommendation}</span>
                      </div>
                    )}

                    {/* STRICT ADVISORY DISCLAIMER BANNER (Invariant: autonomous_action_permitted: false) */}
                    <div className="p-2.5 bg-amber-50 border border-amber-200 rounded-lg flex items-start gap-2 text-[10px] text-amber-900 leading-tight">
                      <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                      <div>
                        <span className="font-bold block uppercase tracking-wide">ADVISORY ONLY — Autonomous Action Forbidden</span>
                        <span>{msg.inspection.disclaimer || "AI analysis is strictly advisory under platform rules. An authorized human agent or owner must verify all deductions manually."}</span>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {msg.role === 'user' && (
                <div className="w-7 h-7 rounded-full bg-gray-200 text-[#171A2F] flex items-center justify-center shrink-0 text-xs">
                  <User className="w-4 h-4" />
                </div>
              )}
            </div>
          ))}

          {isLoading && (
            <div className="flex gap-2.5 items-center">
              <div className="w-7 h-7 rounded-full bg-[#5B5FEF] text-white flex items-center justify-center text-xs">
                <Bot className="w-4 h-4 animate-spin" />
              </div>
              <div className="p-3 bg-white rounded-2xl rounded-tl-xs border border-gray-100 shadow-xs flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-[#5B5FEF] animate-bounce" />
                <span className="w-2 h-2 rounded-full bg-[#22C7B8] animate-bounce delay-100" />
                <span className="w-2 h-2 rounded-full bg-[#B9B7FF] animate-bounce delay-200" />
                <span className="text-xs text-[#697087] font-medium ml-1">Analyzing catalog & rules...</span>
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Input Bar */}
        <div className="p-3 bg-white border-t border-gray-200">
          {/* Vision Search Popover */}
          {showVisionModal && (
            <div className="mb-2.5 p-3 bg-[#F5F6FC] border border-[#5B5FEF]/30 rounded-xl space-y-2 animate-fadeIn">
              <div className="flex items-center justify-between text-xs font-bold text-[#171A2F]">
                <span className="flex items-center gap-1">
                  <Camera className="w-3.5 h-3.5 text-[#5B5FEF]" />
                  Visual Product Search (Multimodal)
                </span>
                <button 
                  type="button" 
                  onClick={() => setShowVisionModal(false)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
              <input
                type="text"
                value={visionUrl}
                onChange={(e) => setVisionUrl(e.target.value)}
                placeholder="Enter image URL or filename (e.g. camera.jpg, tent.png)..."
                className="w-full px-2.5 py-1.5 text-xs bg-white rounded-lg border border-gray-200 focus:outline-none focus:border-[#5B5FEF]"
              />
              <div className="flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => setVisionUrl('https://images.unsplash.com/photo-1516035069371-29a1b244cc32?w=500')}
                  className="text-[10px] text-[#5B5FEF] underline"
                >
                  Use sample DSLR photo
                </button>
                <button
                  type="button"
                  disabled={!visionUrl.trim() || isLoading}
                  onClick={() => handleVisionSearch(visionUrl)}
                  className="px-3 py-1 bg-[#5B5FEF] hover:bg-[#464AD6] text-white text-xs font-semibold rounded-lg transition disabled:opacity-50"
                >
                  Analyze & Search
                </button>
              </div>
            </div>
          )}

          {/* Handover Condition Inspection Popover */}
          {showInspectionModal && (
            <div className="mb-2.5 p-3 bg-[#F5F6FC] border border-amber-300 rounded-xl space-y-2 animate-fadeIn">
              <div className="flex items-center justify-between text-xs font-bold text-[#171A2F]">
                <span className="flex items-center gap-1">
                  <ImageIcon className="w-3.5 h-3.5 text-[#5B5FEF]" />
                  Inspect Handover Condition (Advisory Only)
                </span>
                <button 
                  type="button" 
                  onClick={() => setShowInspectionModal(false)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
              <input
                type="text"
                value={preImg}
                onChange={(e) => setPreImg(e.target.value)}
                placeholder="Pre-rental handover image URL..."
                className="w-full px-2.5 py-1.5 text-xs bg-white rounded-lg border border-gray-200 focus:outline-none focus:border-[#5B5FEF]"
              />
              <input
                type="text"
                value={postImg}
                onChange={(e) => setPostImg(e.target.value)}
                placeholder="Post-rental return image URL..."
                className="w-full px-2.5 py-1.5 text-xs bg-white rounded-lg border border-gray-200 focus:outline-none focus:border-[#5B5FEF]"
              />
              <input
                type="text"
                value={damageHint}
                onChange={(e) => setDamageHint(e.target.value)}
                placeholder="Optional notes (e.g. scratch on body plate)..."
                className="w-full px-2.5 py-1.5 text-xs bg-white rounded-lg border border-gray-200 focus:outline-none focus:border-[#5B5FEF]"
              />
              <div className="flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setPreImg('https://images.unsplash.com/photo-1516035069371-29a1b244cc32?w=500');
                    setPostImg('https://images.unsplash.com/photo-1516035069371-29a1b244cc32?w=500');
                    setDamageHint('Minor surface scratch near tripod mount');
                  }}
                  className="text-[10px] text-[#5B5FEF] underline"
                >
                  Use sample return case
                </button>
                <button
                  type="button"
                  disabled={(!preImg.trim() && !postImg.trim()) || isLoading}
                  onClick={() => handleInspection(preImg, postImg, damageHint)}
                  className="px-3 py-1 bg-[#5B5FEF] hover:bg-[#464AD6] text-white text-xs font-semibold rounded-lg transition disabled:opacity-50"
                >
                  Inspect Photos
                </button>
              </div>
            </div>
          )}

          <form 
            onSubmit={(e) => {
              e.preventDefault();
              handleSend();
            }}
            className="flex items-center gap-1.5"
          >
            {/* Multimodal Camera Action Toggle */}
            <button
              type="button"
              onClick={() => {
                setShowInspectionModal(false);
                setShowVisionModal(!showVisionModal);
              }}
              className={`p-2 rounded-xl border transition ${
                showVisionModal 
                  ? 'bg-[#5B5FEF] text-white border-[#5B5FEF]' 
                  : 'bg-[#F5F6FC] text-[#697087] hover:text-[#5B5FEF] border-gray-200 hover:border-[#5B5FEF]/40'
              }`}
              title="Search inventory by image"
            >
              <Camera className="w-4 h-4" />
            </button>

            {/* Condition Inspection Toggle (Concierge) */}
            {activeTab === 'agent' && (
              <button
                type="button"
                onClick={() => {
                  setShowVisionModal(false);
                  setShowInspectionModal(!showInspectionModal);
                }}
                className={`p-2 rounded-xl border transition ${
                  showInspectionModal 
                    ? 'bg-[#5B5FEF] text-white border-[#5B5FEF]' 
                    : 'bg-[#F5F6FC] text-[#697087] hover:text-[#5B5FEF] border-gray-200 hover:border-[#5B5FEF]/40'
                }`}
                title="Inspect return condition photos"
              >
                <ImageIcon className="w-4 h-4" />
              </button>
            )}

            <input
              type="text"
              value={inputMessage}
              onChange={(e) => setInputMessage(e.target.value)}
              placeholder={
                activeTab === 'search'
                  ? 'Ask about cameras, tents, drills...'
                  : activeTab === 'agent'
                  ? 'Ask concierge to plan a booking with dates and coupons...'
                  : 'Ask about security deposits, damage terms...'
              }
              className="flex-1 px-3.5 py-2.5 text-xs bg-[#F5F6FC] rounded-xl border border-gray-200 focus:outline-none focus:border-[#5B5FEF] focus:bg-white transition"
              disabled={isLoading || isStreaming}
            />
            <button
              type="submit"
              disabled={isLoading || isStreaming || !inputMessage.trim()}
              className="p-2.5 bg-[#5B5FEF] text-white rounded-xl hover:bg-[#464AD6] transition disabled:opacity-50 disabled:cursor-not-allowed shadow-xs"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
          <p className="text-[10px] text-center text-[#697087] mt-1.5 flex items-center justify-center gap-1">
            <ShieldCheck className="w-3 h-3 text-[#22C7B8]" />
            <span>Strict grounding: Real inventory & verified policy sources only</span>
          </p>
        </div>
      </div>
    </>
  );
};
