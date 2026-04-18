import * as React from 'react';
import Link from 'next/link';
import { AnimatedLogo } from '../common/AnimatedLogo';
import { usePathname } from 'next/navigation';
import { cn } from '../../lib/utils';
import { LayoutDashboard, CheckSquare, BarChart2, Folder, FileText, Settings, User, Sparkles, Timer, Users } from 'lucide-react';

const navItems = [
  { name: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
  { name: 'Tracker', href: '/tracker', icon: CheckSquare },
  { name: 'Focus', href: '/focus', icon: Timer },
  { name: 'Community', href: '/community', icon: Users },
  { name: 'Analytics', href: '/analytics', icon: BarChart2 },
  { name: 'Ask AsHH', href: '/ask-ashh', icon: Sparkles },
  { name: 'Categories', href: '/categories', icon: Folder },
  { name: 'Reports', href: '/reports', icon: FileText },
  { name: 'Profile', href: '/profile', icon: User },
  { name: 'Settings', href: '/settings', icon: Settings },
];

export const Sidebar = ({ isOpen, isCollapsed, onClose }: { isOpen: boolean; isCollapsed?: boolean; onClose: () => void }) => {
  const pathname = usePathname();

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
          "fixed inset-y-0 left-0 z-50 bg-[var(--background)] border-r border-[var(--border)] transition-all duration-300 ease-in-out lg:static overflow-y-auto lg:overflow-visible flex flex-col",
          isOpen ? "translate-x-0 w-64" : "-translate-x-full lg:translate-x-0",
          isCollapsed ? "lg:w-20" : "lg:w-64"
        )}
      >
        <div className="flex flex-col h-full py-6">
          <div className="px-6 mb-8 lg:hidden">
            <AnimatedLogo size={44} showText={true} textClassName="text-2xl" />
          </div>

          <nav className="flex-1 px-4 space-y-1">
            {navItems.map((item) => {
              const isActive = pathname === item.href;
              const Icon = item.icon;
              return (
                <Link
                  key={item.name}
                  href={item.href}
                  onClick={() => isOpen && onClose()}
                  className={cn(
                    "flex items-center gap-3 py-3 rounded-lg text-sm font-medium transition-colors group relative",
                    isCollapsed ? "justify-center px-0" : "px-4",
                    isActive
                      ? "bg-[var(--accent)]/10 text-[var(--foreground)] [&>svg]:text-[var(--accent)]"
                      : "text-[var(--muted)] hover:bg-[var(--elevated)] hover:text-[var(--foreground)]"
                  )}
                  title={isCollapsed ? item.name : undefined}
                >
                  <Icon size={20} className="flex-shrink-0" />
                  {!isCollapsed && <span>{item.name}</span>}
                  
                  {isCollapsed && (
                    <div className="absolute left-full ml-4 px-3 py-2 bg-[var(--elevated)] text-[var(--foreground)] rounded-md opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap z-50 pointer-events-none text-sm hidden lg:block shadow-lg border border-[var(--border)]">
                      {item.name}
                    </div>
                  )}
                </Link>
              );
            })}
          </nav>

          <div className="px-4 mt-auto">
            {isCollapsed ? (
              <div className="p-2 rounded-xl bg-[var(--card)] border border-[var(--accent)]/30 shadow-[0_0_15px_rgba(34,197,94,0.05)] relative overflow-visible group text-center flex flex-col items-center justify-center cursor-pointer transition-colors hover:bg-[var(--elevated)]">
                <Link href="/premium" className="flex items-center justify-center w-full h-full relative z-10 py-2">
                  <Sparkles size={18} className="text-[var(--accent)]" />
                 </Link>
                 <div className="absolute left-full ml-4 px-3 py-2 bg-[var(--elevated)] text-[var(--foreground)] rounded-md opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap z-50 pointer-events-none text-sm hidden lg:block shadow-lg border border-[var(--border)]">
                   Upgrade to Premium
                 </div>
              </div>
            ) : (
              <div className="p-4 rounded-xl bg-[var(--card)] border border-[var(--accent)]/30 shadow-[0_0_15px_rgba(34,197,94,0.05)] relative overflow-hidden group text-center">
                <div className="absolute inset-0 bg-[var(--accent)]/5 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                <h4 className="relative text-sm font-semibold text-[var(--foreground)] mb-1 z-10 flex items-center justify-center gap-1">
                  TrackAura Pro <Sparkles size={14} className="text-[var(--accent)]" />
                </h4>
                <p className="relative text-xs text-[var(--muted)] mb-3 z-10">Unlock AI Insights</p>
                <Link 
                  href="/premium"
                  onClick={() => isOpen && onClose()}
                >
                  <button className="relative z-10 w-full py-2 bg-[var(--accent)] text-black hover:bg-[var(--accent-hover)] rounded-lg text-xs font-bold transition-all duration-300">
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
