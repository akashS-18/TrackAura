'use client';

import * as React from 'react';
import { Navbar } from './Navbar';
import { Sidebar } from './Sidebar';
import { FloatingAssistant } from '../common/FloatingAssistant';

export const PageContainer = ({ children }: { children: React.ReactNode }) => {
  const [isMobileOpen, setIsMobileOpen] = React.useState(false);
  const [isDesktopCollapsed, setIsDesktopCollapsed] = React.useState(false);

  const handleMenuClick = () => {
    if (window.innerWidth < 1024) {
      setIsMobileOpen(true);
    } else {
      setIsDesktopCollapsed(!isDesktopCollapsed);
    }
  };

  return (
    <div className="flex h-screen overflow-hidden bg-[var(--background)]">
      <Sidebar 
        isOpen={isMobileOpen} 
        isCollapsed={isDesktopCollapsed}
        onClose={() => setIsMobileOpen(false)} 
      />
      
      <div className="flex flex-col flex-1 w-0 overflow-hidden">
        <Navbar onMenuClick={handleMenuClick} />
        
        <main className="flex-1 relative overflow-y-auto focus:outline-none scroll-smooth">
          <div className="max-w-8xl mx-auto px-4 sm:px-6 lg:px-8 py-8 animate-fade-in relative min-h-full">
            {children}
            <FloatingAssistant />
          </div>
        </main>
      </div>
    </div>
  );
};
