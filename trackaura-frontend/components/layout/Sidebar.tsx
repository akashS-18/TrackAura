import * as React from 'react';
import Link from 'next/link';
import { AnimatedLogo } from '../common/AnimatedLogo';
import { usePathname } from 'next/navigation';
import { cn } from '../../lib/utils';
import { LayoutDashboard, CheckSquare, BarChart2, Folder, FileText, Settings, User, Sparkles, Timer, Users, CalendarDays, Lightbulb, Target, Trophy, Crown, CheckCircle } from 'lucide-react';
import { useAuthStore } from '../../store/authStore';

const navItems = [
  { name: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
  { name: 'Tracker', href: '/tracker', icon: CheckSquare },
  { name: 'Focus', href: '/focus', icon: Timer },
  { name: 'Community', href: '/community', icon: Users },
  { name: 'Analytics', href: '/analytics', icon: BarChart2 },
  { name: 'Ask AsHH', href: '/ask-ashh', icon: Sparkles, pro: true },
  { name: 'Daily Plan', href: '/daily-plan', icon: CalendarDays, pro: true },
  { name: 'Habit Generator', href: '/habit-generator', icon: Lightbulb, pro: true },
  { name: 'Smart Goals', href: '/goals', icon: Target, pro: true },
  { name: 'Challenges', href: '/challenges', icon: Trophy, pro: true },
  { name: 'Categories', href: '/categories', icon: Folder },
  { name: 'Reports', href: '/reports', icon: FileText },
  { name: 'Profile', href: '/profile', icon: User },
  { name: 'Settings', href: '/settings', icon: Settings },
];

export const Sidebar = ({ isOpen, isCollapsed, onClose }: { isOpen: boolean; isCollapsed?: boolean; onClose: () => void }) => {
  const pathname = usePathname();
  const { user } = useAuthStore();
  const isPremium = Boolean(user?.isPremium);

  return (
    <>
      {/* Mobile overlay */}
      {isOpen && (
        <div 
          className="fixed inset-0 z-40 bg-black/50 lg:hidden"
          onClick={onClose}
        />
      )}

      {/* Sidebar container */}
      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-50 bg-[var(--background)] border-r border-[var(--border)] transition-all duration-300 ease-in-out lg:static h-screen flex flex-col overflow-hidden",
          isOpen ? "translate-x-0 w-64" : "-translate-x-full lg:translate-x-0",
          isCollapsed ? "lg:w-20" : "lg:w-64"
        )}
      >
        <div className="flex flex-col h-full py-4 overflow-hidden">
          <div className="px-6 mb-4 lg:hidden">
            <AnimatedLogo size={44} showText={true} textClassName="text-2xl" />
          </div>

          <nav className="flex-1 px-3 space-y-1 overflow-y-auto min-h-0 scrollbar-thin scrollbar-thumb-gray-800">
            {navItems.map((item) => {
              const isActive = pathname === item.href;
              const Icon = item.icon;
              return (
                <Link
                  key={item.name}
                  href={item.href}
                  onClick={() => isOpen && onClose()}
                  className={cn(
                    "flex items-center gap-3 py-2.5 rounded-lg text-sm font-medium transition-colors group relative",
                    isCollapsed ? "justify-center px-0" : "px-3",
                    isActive
                      ? "bg-[var(--accent)]/10 text-[var(--foreground)] [&>svg]:text-[var(--accent)]"
                      : "text-[var(--muted)] hover:bg-[var(--elevated)] hover:text-[var(--foreground)]"
                  )}
                  title={isCollapsed ? item.name : undefined}
                >
                  <Icon size={18} className="flex-shrink-0" />
                  {!isCollapsed && (
                    <div className="flex items-center justify-between w-full min-w-0">
                      <span className="truncate">{item.name}</span>
                      {item.pro && (
                        <span className={cn(
                          "text-[10px] font-bold px-1.5 py-0.5 rounded uppercase tracking-wider flex-shrink-0 ml-1",
                          isPremium ? "bg-green-500/20 text-green-400 border border-green-500/30" : "bg-violet-500/20 text-violet-300 border border-violet-500/30"
                        )}>
                          PRO
                        </span>
                      )}
                    </div>
                  )}
                  
                  {isCollapsed && (
                    <div className="absolute left-full ml-4 px-3 py-2 bg-[var(--elevated)] text-[var(--foreground)] rounded-md opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap z-50 pointer-events-none text-sm hidden lg:block shadow-lg border border-[var(--border)]">
                      {item.name} {item.pro ? '(PRO)' : ''}
                    </div>
                  )}
                </Link>
              );
            })}
          </nav>

          <div className="px-3 pt-3 mt-2 flex-shrink-0 border-t border-[var(--border)]">
            {isCollapsed ? (
              <div className="p-2 rounded-xl bg-[var(--card)] border border-[var(--accent)]/30 shadow-[0_0_15px_rgba(34,197,94,0.05)] relative overflow-visible group text-center flex flex-col items-center justify-center cursor-pointer transition-colors hover:bg-[var(--elevated)]">
                <Link href="/premium" className="flex items-center justify-center w-full h-full relative z-10 py-1.5">
                  {isPremium ? <Crown size={18} className="text-amber-400" /> : <Sparkles size={18} className="text-[var(--accent)]" />}
                 </Link>
                 <div className="absolute left-full ml-4 px-3 py-2 bg-[var(--elevated)] text-[var(--foreground)] rounded-md opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap z-50 pointer-events-none text-sm hidden lg:block shadow-lg border border-[var(--border)]">
                   {isPremium ? 'Manage Subscription' : 'Upgrade to Premium'}
                 </div>
              </div>
            ) : isPremium ? (
              <div className="p-3 rounded-xl bg-gradient-to-br from-violet-950/40 to-green-950/20 border border-amber-500/30 shadow-[0_0_15px_rgba(245,158,11,0.05)] relative overflow-hidden text-center">
                <h4 className="text-xs font-bold text-white mb-0.5 flex items-center justify-center gap-1.5">
                  <Crown size={14} className="text-amber-400" /> TrackAura PRO
                </h4>
                <p className="text-[11px] text-amber-400/90 font-medium mb-2 capitalize">
                  {user?.plan ? `${user.plan} Plan Active` : 'Pro Active'} ✓
                </p>
                <Link href="/premium" onClick={() => isOpen && onClose()}>
                  <button className="w-full py-1.5 bg-amber-500/20 text-amber-300 border border-amber-500/40 hover:bg-amber-500/30 rounded-lg text-xs font-bold transition-all">
                    Manage Plan
                  </button>
                </Link>
              </div>
            ) : (
              <div className="p-3 rounded-xl bg-[var(--card)] border border-[var(--accent)]/30 shadow-[0_0_15px_rgba(34,197,94,0.05)] relative overflow-hidden group text-center">
                <div className="absolute inset-0 bg-[var(--accent)]/5 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                <h4 className="relative text-xs font-semibold text-[var(--foreground)] mb-0.5 z-10 flex items-center justify-center gap-1">
                  TrackAura Pro <Sparkles size={13} className="text-[var(--accent)]" />
                </h4>
                <p className="relative text-[11px] text-[var(--muted)] mb-2 z-10">Unlock AI Insights</p>
                <Link 
                  href="/premium"
                  onClick={() => isOpen && onClose()}
                >
                  <button className="relative z-10 w-full py-1.5 bg-[var(--accent)] text-black hover:bg-[var(--accent-hover)] rounded-lg text-xs font-bold transition-all duration-300">
                    Upgrade Now
                  </button>
                </Link>
              </div>
            )}
          </div>
        </div>
      </aside>
    </>
  );
};
