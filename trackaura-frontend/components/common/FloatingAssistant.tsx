import * as React from 'react';
import { AnimatedLogo } from './AnimatedLogo';
import { Sparkles } from 'lucide-react';
import { useRouter } from 'next/navigation';

export const FloatingAssistant = () => {
  const router = useRouter();

  return (
    <div 
      className="fixed bottom-6 right-6 z-50 animate-float"
    >
      <button 
        onClick={() => router.push('/ask-ashh')}
        className="relative group flex items-center justify-center w-14 h-14 md:w-16 md:h-16 rounded-full bg-[var(--card)] border border-[var(--accent)]/30 shadow-[0_4px_20px_rgba(34,197,94,0.15)] hover:shadow-[0_4px_25px_rgba(34,197,94,0.3)] transition-all duration-300 hover:scale-105"
        aria-label="Ask AsHH Assistant"
      >
        <div className="absolute inset-0 bg-[var(--accent)]/10 rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none" />
        <div className="absolute -top-1 -right-1 pointer-events-none">
           <Sparkles size={16} className="text-[var(--accent)] animate-pulse" />
        </div>
        <AnimatedLogo size={36} showText={false} />
      </button>
    </div>
  );
};
