'use client';

import { useState } from 'react';
import TrackAuraLogoIntro from './TrackAuraLogoIntro';

export const SplashScreen = () => {
  const [visible, setVisible] = useState(true);
  const [fading, setFading] = useState(false);

  const handleComplete = () => {
    setFading(true);
    setTimeout(() => {
      setVisible(false);
    }, 1000);
  };

  if (!visible) return null;

  return (
    <div className={`fixed inset-0 z-[100] bg-[var(--background)] flex items-center justify-center transition-opacity duration-1000 ease-in-out ${fading ? 'opacity-0' : 'opacity-100'}`}>
      <TrackAuraLogoIntro 
        onComplete={handleComplete} 
        className="w-full h-full" 
      />
    </div>
  );
};
