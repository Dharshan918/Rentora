import React, { useState, useRef, useEffect } from 'react';
import { 
  Sparkles, 
  X, 
  Send, 
  Search, 
  ShieldCheck, 
  Bot, 
  User, 
  ChevronRight,
  Info
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { api } from '../../services/api';
import { AiChatMessage } from '../../types/ai';

export const AiChatDrawer: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<'search' | 'policy'>('search');
  const [inputMessage, setInputMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [messages, setMessages] = useState<AiChatMessage[]>([
    {
      role: 'assistant',
      content: "Hi! I'm Rentora's AI assistant. Ask me to find verified rentals (e.g. *\"DSLR camera under ₹1000/day\"*) or switch to the Policy tab to ask about security deposits and damage terms."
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
  }, [messages, isOpen]);

  const quickPrompts = activeTab === 'search' ? [
    "DSLR camera in Bangalore",
    "Camping gear under ₹800/day",
    "Drill machine for weekend"
  ] : [
    "How is my security deposit refunded?",
    "What counts as normal wear vs damage?",
    "What is the cancellation refund policy?"
  ];

  const handleSend = async (textToSend?: string) => {
    const text = (textToSend || inputMessage).trim();
    if (!text || isLoading) return;

    const userMsg: AiChatMessage = { role: 'user', content: text };
    setMessages(prev => [...prev, userMsg]);
    setInputMessage('');
    setIsLoading(true);

    try {
      if (activeTab === 'search') {
        const res = await api.sendAiChat({
          message: text,
          city: 'Bangalore'
        });
        setMessages(prev => [
          ...prev,
          {
            role: 'assistant',
            content: res.reply,
            products: res.products
          }
        ]);
      } else {
        const res = await api.queryPolicyHelp({
          question: text
        });
        setMessages(prev => [
          ...prev,
          {
            role: 'assistant',
            content: res.answer,
            citations: res.citations,
            abstain: res.abstain
          }
        ]);
      }
    } catch {
      setMessages(prev => [
        ...prev,
        {
          role: 'assistant',
          content: "I'm having trouble connecting right now. Please try searching directly in the marketplace or check our Help Center."
        }
      ]);
    } finally {
      setIsLoading(false);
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
        className={`fixed top-0 right-0 bottom-0 w-full sm:w-[440px] bg-white z-50 shadow-2xl flex flex-col transition-transform duration-300 ease-in-out ${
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
                  Gemini AI
                </span>
              </div>
              <p className="text-xs text-gray-300">Intelligent search & verified policy answers</p>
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
        <div className="grid grid-cols-2 p-1.5 bg-[#F5F6FC] border-b border-gray-200">
          <button
            onClick={() => setActiveTab('search')}
            className={`flex items-center justify-center gap-2 py-2 rounded-lg text-xs font-semibold transition ${
              activeTab === 'search'
                ? 'bg-white text-[#5B5FEF] shadow-xs'
                : 'text-[#697087] hover:text-[#171A2F]'
            }`}
          >
            <Search className="w-3.5 h-3.5" />
            Product Finder
          </button>
          <button
            onClick={() => setActiveTab('policy')}
            className={`flex items-center justify-center gap-2 py-2 rounded-lg text-xs font-semibold transition ${
              activeTab === 'policy'
                ? 'bg-white text-[#5B5FEF] shadow-xs'
                : 'text-[#697087] hover:text-[#171A2F]'
            }`}
          >
            <ShieldCheck className="w-3.5 h-3.5" />
            Policy & RAG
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
              key={index}
              className={`flex gap-2.5 ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              {msg.role === 'assistant' && (
                <div className="w-7 h-7 rounded-full bg-[#5B5FEF] text-white flex items-center justify-center shrink-0 text-xs">
                  <Bot className="w-4 h-4" />
                </div>
              )}

              <div className={`max-w-[85%] ${msg.role === 'user' ? 'order-1' : 'order-2'}`}>
                <div 
                  className={`p-3.5 rounded-2xl text-sm leading-relaxed ${
                    msg.role === 'user' 
                      ? 'bg-[#5B5FEF] text-white rounded-tr-xs shadow-xs' 
                      : 'bg-white text-[#171A2F] border border-gray-100 rounded-tl-xs shadow-xs'
                  }`}
                >
                  <p className="whitespace-pre-line">{msg.content}</p>

                  {/* Policy Citations Badge */}
                  {msg.citations && msg.citations.length > 0 && (
                    <div className="mt-2.5 pt-2 border-t border-gray-100 flex flex-wrap gap-1.5 items-center">
                      <span className="text-[10px] font-semibold text-[#697087] uppercase">Sources:</span>
                      {msg.citations.map((cite, cIdx) => (
                        <span 
                          key={cIdx} 
                          className="px-2 py-0.5 text-[10px] font-semibold bg-[#22C7B8]/15 text-[#0F8A7D] rounded-full border border-[#22C7B8]/30"
                        >
                          {cite}
                        </span>
                      ))}
                    </div>
                  )}

                  {msg.abstain && (
                    <div className="mt-2 flex items-center gap-1.5 text-xs text-[#E66B70]">
                      <Info className="w-3.5 h-3.5" />
                      <span>Unverified topic — abstained per safety rules</span>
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
                          onClick={() => {
                            setIsOpen(false);
                            navigate(`/products/${product.productId}`);
                          }}
                          className="p-2.5 bg-white rounded-xl border border-gray-200 hover:border-[#5B5FEF] shadow-xs hover:shadow-md cursor-pointer transition flex items-center gap-3 group"
                        >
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
                              {product.city || 'Bangalore'} • <span className="font-medium text-[#171A2F]">₹{product.dailyPrice}</span>/day
                            </p>
                            <span className="inline-block mt-0.5 px-1.5 py-0.5 text-[9px] font-medium bg-[#F5F6FC] text-[#697087] rounded">
                              {product.condition}
                            </span>
                          </div>
                          <ChevronRight className="w-4 h-4 text-gray-400 group-hover:text-[#5B5FEF] group-hover:translate-x-0.5 transition shrink-0" />
                        </div>
                      ))}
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
          <form 
            onSubmit={(e) => {
              e.preventDefault();
              handleSend();
            }}
            className="flex items-center gap-2"
          >
            <input
              type="text"
              value={inputMessage}
              onChange={(e) => setInputMessage(e.target.value)}
              placeholder={
                activeTab === 'search'
                  ? 'Ask about cameras, tents, drills...'
                  : 'Ask about security deposits, damage terms...'
              }
              className="flex-1 px-3.5 py-2.5 text-xs bg-[#F5F6FC] rounded-xl border border-gray-200 focus:outline-none focus:border-[#5B5FEF] focus:bg-white transition"
              disabled={isLoading}
            />
            <button
              type="submit"
              disabled={isLoading || !inputMessage.trim()}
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
