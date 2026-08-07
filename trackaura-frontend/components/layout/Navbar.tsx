import * as React from 'react';
import Link from 'next/link';
import { AnimatedLogo } from '../common/AnimatedLogo';
import { useAuthStore } from '../../store/authStore';
import { LogOut, Menu, UserCircle } from 'lucide-react';
import { Button } from '../common/Button';

export const Navbar = ({ onMenuClick }: { onMenuClick?: () => void }) => {
  const { user, logout } = useAuthStore();

  return (
    <nav className="sticky top-0 z-40 w-full backdrop-blur flex-none border-b border-[var(--border)] bg-[var(--background)]/80">
      <div className="max-w-8xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between">
          <div className="flex items-center gap-4">
            <button 
              className="p-2 -ml-2 text-[var(--muted)] hover:text-white transition-colors"
              onClick={onMenuClick}
            >
              <Menu size={24} />
            </button>
            <Link href="/" className="flex items-center gap-none hover:opacity-80 transition-opacity">
              <AnimatedLogo size={44} showText={true} textClassName="text-2xl" />
            </Link>
          </div>

          <div className="flex items-center gap-4">
            {user ? (
              <div className="flex items-center gap-4">
                <Link href="/profile" className="hidden md:flex items-center gap-2 hover:opacity-80 transition-opacity">
                  <div className="text-right">
                    <p className="text-sm font-medium leading-none text-[var(--foreground)]">{user.name}</p>
                    <p className="text-xs text-[var(--muted)]">Level {user.level} • {user.totalXP} XP</p>
                  </div>
                  {user.avatar ? (
                    <img src={user.avatar} alt={user.name} className="w-8 h-8 rounded-full object-cover border-2 border-[var(--accent)]" />
                  ) : (
                    <UserCircle size={32} className="text-[var(--accent)]" />
                  )}
                </Link>
                <Button variant="ghost" size="icon" onClick={() => logout()} title="Logout">
                  <LogOut size={20} />
                </Button>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <Link href="/login">
                  <Button variant="ghost">Login</Button>
                </Link>
                <Link href="/register">
                  <Button>Sign Up</Button>
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
};
