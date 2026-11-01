import React from 'react';
import { MessageCircle } from 'lucide-react';

export const SupportChatPill: React.FC = () => {
  const whatsappNumber = "919876543210";
  const defaultMessage = encodeURIComponent("Hi Rentora Support, I have a question regarding a rental listing/policy.");
  const whatsappUrl = `https://wa.me/${whatsappNumber}?text=${defaultMessage}`;

  return (
    <a
      href={whatsappUrl}
      target="_blank"
      rel="noopener noreferrer"
      className="fixed bottom-6 left-6 z-40 hidden sm:flex items-center gap-2.5 px-4 py-2.5 bg-white text-[#171A2F] rounded-full shadow-xl hover:shadow-2xl transition-all duration-300 transform hover:scale-105 border border-gray-200 group"
      aria-label="Chat with Rentora Support on WhatsApp"
    >
      <div className="w-8 h-8 rounded-full bg-[#25D366] text-white flex items-center justify-center shrink-0 shadow-xs">
        <MessageCircle className="w-4 h-4 fill-white text-[#25D366]" />
      </div>
      <div className="text-left">
        <div className="text-xs font-bold text-[#171A2F] group-hover:text-[#5B5FEF] transition flex items-center gap-1.5">
          <span>Chat with Us</span>
          <span className="w-1.5 h-1.5 rounded-full bg-[#25D366] animate-pulse" />
        </div>
        <p className="text-[10px] text-[#697087]">Online • 9 AM - 9 PM</p>
      </div>
    </a>
  );
};
