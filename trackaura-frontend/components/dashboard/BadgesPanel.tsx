'use client';

import * as React from 'react';
import { useGamificationStore, Badge } from '../../store/gamificationStore';
import { Card, CardContent } from '../common/Card';
import { FireLoader } from '../common/FireLoader';
import { Trophy, Lock } from 'lucide-react';

const TYPE_COLORS: Record<string, string> = {
  streak: '#EF4444',
  completion: '#3B82F6',
  consistency: '#8B5CF6',
  special: '#F59E0B',
};

export function BadgesPanel() {
  const { badges, badgesLoading, fetchBadges } = useGamificationStore();

  React.useEffect(() => {
    fetchBadges();
  }, [fetchBadges]);

  if (badgesLoading) {
    return (
      <Card className="border border-[var(--accent)]/20 bg-[var(--card)]">
        <CardContent className="p-6 flex items-center justify-center min-h-[160px]">
          <FireLoader size="sm" />
        </CardContent>
      </Card>
    );
  }

  const earned = badges.filter(b => b.earned);
  const locked = badges.filter(b => !b.earned);

  return (
    <Card className="border border-[var(--accent)]/20 bg-[var(--card)] shadow-[0_0_15px_rgba(34,197,94,0.05)]">
      <CardContent className="p-6">
        {/* Header */}
        <div className="flex items-center justify-between mb-5">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-500/10 flex items-center justify-center border border-amber-500/30">
              <Trophy size={18} className="text-amber-500" />
            </div>
            <div>
              <h3 className="text-base font-bold text-[var(--foreground)]">Badges & Achievements</h3>
              <p className="text-xs text-[var(--muted)]">{earned.length}/{badges.length} unlocked</p>
            </div>
          </div>
        </div>

        {/* Earned Badges */}
        {earned.length > 0 && (
          <div className="mb-4">
            <p className="text-xs font-semibold uppercase tracking-wider text-[var(--accent)] mb-3">Unlocked</p>
            <div className="grid grid-cols-4 sm:grid-cols-5 md:grid-cols-6 gap-3">
              {earned.map(badge => (
                <BadgeItem key={badge.key} badge={badge} />
              ))}
            </div>
          </div>
        )}

        {/* Locked Badges */}
        {locked.length > 0 && (
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[var(--muted)] mb-3">Locked</p>
            <div className="grid grid-cols-4 sm:grid-cols-5 md:grid-cols-6 gap-3">
              {locked.map(badge => (
                <BadgeItem key={badge.key} badge={badge} />
              ))}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

function BadgeItem({ badge }: { badge: Badge }) {
  const [showTooltip, setShowTooltip] = React.useState(false);
  const borderColor = badge.earned ? TYPE_COLORS[badge.type] || '#22C55E' : 'var(--border)';

  return (
    <div
      className="relative group"
      onMouseEnter={() => setShowTooltip(true)}
      onMouseLeave={() => setShowTooltip(false)}
    >
      <div
        className={`
          w-full aspect-square rounded-xl flex flex-col items-center justify-center gap-1 p-2 transition-all duration-200 border
          ${badge.earned
            ? 'bg-[var(--elevated)] shadow-sm cursor-default scale-100 hover:scale-105'
            : 'bg-[var(--background)] opacity-40 grayscale cursor-default'
          }
        `}
        style={{ borderColor }}
      >
        <span className="text-2xl">{badge.earned ? badge.icon : '🔒'}</span>
        <span className="text-[9px] font-semibold text-center leading-tight text-[var(--foreground)] line-clamp-2">
          {badge.title}
        </span>
      </div>

      {/* Tooltip */}
      {showTooltip && (
        <div className="absolute z-50 bottom-full left-1/2 -translate-x-1/2 mb-2 w-48 p-3 rounded-xl bg-[var(--elevated)] border border-[var(--border)] shadow-xl text-center">
          <p className="text-lg mb-1">{badge.icon}</p>
          <p className="text-xs font-bold text-[var(--foreground)]">{badge.title}</p>
          <p className="text-[10px] text-[var(--muted)] mt-1">{badge.description}</p>
          {badge.earned && badge.unlockedAt && (
            <p className="text-[9px] text-[var(--accent)] mt-2 font-semibold">
              Unlocked {new Date(badge.unlockedAt).toLocaleDateString()}
            </p>
          )}
          {!badge.earned && (
            <div className="flex items-center justify-center gap-1 mt-2 text-[9px] text-[var(--muted)]">
              <Lock size={8} /> Locked
            </div>
          )}
          <div className="absolute top-full left-1/2 -translate-x-1/2 w-2 h-2 bg-[var(--elevated)] border-r border-b border-[var(--border)] rotate-45 -mt-1" />
        </div>
      )}
    </div>
  );
}
