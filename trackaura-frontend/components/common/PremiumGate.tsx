'use client';

import React, { useState } from 'react';
import { useAuthStore } from '../../store/authStore';
import { Sparkles, Lock, Crown, ShieldAlert, ArrowRight, CheckCircle2, Zap } from 'lucide-react';
import Link from 'next/link';

interface PremiumGateProps {
  children: React.ReactNode;
  title?: string;
  description?: string;
  featureName?: string;
}

export const PremiumGate: React.FC<PremiumGateProps> = ({
  children,
  title = 'TrackAura Pro Feature',
  description = 'Unlock advanced AI intelligence, habit optimization, and exclusive tools with TrackAura Premium.',
  featureName = 'this feature',
}) => {
  const { user, updatePremiumStatus } = useAuthStore();
  const [upgrading, setUpgrading] = useState(false);

  const isPremium = user?.isPremium;

  if (isPremium) {
    return <>{children}</>;
  }

  const handleQuickUpgrade = async () => {
    setUpgrading(true);
    try {
      await updatePremiumStatus('monthly', true);
    } catch {
    } finally {
      setUpgrading(false);
    }
  };

  return (
    <div className="relative rounded-3xl border border-violet-500/30 bg-gray-950/80 p-8 md:p-12 overflow-hidden shadow-2xl text-center my-6">
      {/* Background Glow */}
      <div className="absolute inset-0 pointer-events-none -z-10">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[300px] bg-gradient-to-tr from-violet-600/20 via-green-500/10 to-transparent rounded-full blur-3xl" />
      </div>

      {/* Lock Icon */}
      <div className="inline-flex items-center justify-center w-20 h-20 rounded-3xl bg-gradient-to-br from-violet-500/20 to-green-500/20 border border-violet-500/30 text-amber-400 mb-6 shadow-lg shadow-violet-500/10">
        <Lock size={36} />
      </div>

      <div className="max-w-md mx-auto">
        <div className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-gradient-to-r from-amber-500/20 to-violet-500/20 border border-amber-500/30 text-amber-300 text-xs font-bold mb-3">
          <Crown size={14} /> PRO EXCLUSIVE
        </div>

        <h2 className="text-2xl md:text-3xl font-extrabold text-white mb-3">
          {title}
        </h2>
        <p className="text-gray-400 text-sm leading-relaxed mb-6">
          {description}
        </p>

        {/* Benefits list */}
        <div className="bg-gray-900/60 border border-gray-800 rounded-2xl p-4 mb-8 text-left space-y-2 text-xs text-gray-300">
          <div className="flex items-center gap-2">
            <CheckCircle2 size={14} className="text-green-400 flex-shrink-0" />
            <span>Unlimited AsHH AI Coaching & Schedule Intelligence</span>
          </div>
          <div className="flex items-center gap-2">
            <CheckCircle2 size={14} className="text-green-400 flex-shrink-0" />
            <span>Smart Goal Progress Tracking & AI Predictions</span>
          </div>
          <div className="flex items-center gap-2">
            <CheckCircle2 size={14} className="text-green-400 flex-shrink-0" />
            <span>Custom Challenges & XP Multipliers</span>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
          <button
            onClick={handleQuickUpgrade}
            disabled={upgrading}
            className="w-full sm:w-auto px-6 py-3 rounded-xl bg-gradient-to-r from-violet-500 to-green-500 text-white font-bold text-sm hover:opacity-90 transition-all flex items-center justify-center gap-2 shadow-lg shadow-violet-500/25"
          >
            {upgrading ? (
              'Unlocking Pro Access...'
            ) : (
              <>
                <Zap size={16} /> Instant 1-Click Upgrade (₹199/mo)
              </>
            )}
          </button>

          <Link
            href="/premium"
            className="w-full sm:w-auto px-6 py-3 rounded-xl border border-gray-700 text-gray-300 font-semibold text-sm hover:border-gray-500 hover:text-white transition-all flex items-center justify-center gap-1.5"
          >
            View All Plans <ArrowRight size={14} />
          </Link>
        </div>
      </div>
    </div>
  );
};
