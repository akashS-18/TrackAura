import React from 'react';

interface FireLoaderProps {
  className?: string;
  size?: 'sm' | 'md' | 'lg';
  text?: string;
}

const SIZES = {
  sm: { wrapper: 48, flame: 28, inner: 16, core: 8  },
  md: { wrapper: 72, flame: 44, inner: 26, core: 12 },
  lg: { wrapper: 96, flame: 58, inner: 34, core: 16 },
};

export const FireLoader = ({ className = '', size = 'md', text }: FireLoaderProps) => {
  const s = SIZES[size];

  return (
    <>
      <style>{`
        @keyframes ta-flame-outer {
          0%   { transform: scaleX(1)   scaleY(1)   skewX(-3deg) translateY(0px);   opacity: 0.95; }
          25%  { transform: scaleX(0.9) scaleY(1.07) skewX(4deg)  translateY(-2px); opacity: 1;    }
          50%  { transform: scaleX(1.05) scaleY(0.95) skewX(-5deg) translateY(1px); opacity: 0.9;  }
          75%  { transform: scaleX(0.95) scaleY(1.05) skewX(3deg)  translateY(-1px); opacity: 1;   }
          100% { transform: scaleX(1)   scaleY(1)   skewX(-3deg) translateY(0px);   opacity: 0.95; }
        }
        @keyframes ta-flame-mid {
          0%   { transform: scaleX(1)   scaleY(1)   skewX(4deg)  translateY(0px);  opacity: 0.8; }
          33%  { transform: scaleX(0.85) scaleY(1.1) skewX(-6deg) translateY(-3px); opacity: 1;  }
          66%  { transform: scaleX(1.1) scaleY(0.9) skewX(5deg)  translateY(2px);  opacity: 0.7; }
          100% { transform: scaleX(1)   scaleY(1)   skewX(4deg)  translateY(0px);  opacity: 0.8; }
        }
        @keyframes ta-flame-inner {
          0%   { transform: scaleX(1)   scaleY(1)   translateY(0px);  opacity: 0.9; }
          40%  { transform: scaleX(0.8) scaleY(1.15) translateY(-4px); opacity: 1;  }
          80%  { transform: scaleX(1.1) scaleY(0.85) translateY(2px);  opacity: 0.8; }
          100% { transform: scaleX(1)   scaleY(1)   translateY(0px);  opacity: 0.9; }
        }
        @keyframes ta-glow-ring {
          0%, 100% { opacity: 0.3; transform: scale(1);   }
          50%       { opacity: 0.6; transform: scale(1.08); }
        }
        @keyframes ta-ember-1 {
          0%   { transform: translate(0px, 0px) scale(1);    opacity: 0;   }
          15%  { opacity: 1; }
          100% { transform: translate(12px, -45px) scale(0); opacity: 0;   }
        }
        @keyframes ta-ember-2 {
          0%   { transform: translate(0px, 0px) scale(1);    opacity: 0;   }
          15%  { opacity: 1; }
          100% { transform: translate(-14px, -55px) scale(0); opacity: 0;  }
        }
        @keyframes ta-ember-3 {
          0%   { transform: translate(0px, 0px) scale(1);    opacity: 0;   }
          20%  { opacity: 0.8; }
          100% { transform: translate(5px, -38px) scale(0);  opacity: 0;   }
        }
        @keyframes ta-ember-4 {
          0%   { transform: translate(0px, 0px) scale(1);    opacity: 0;   }
          20%  { opacity: 0.9; }
          100% { transform: translate(-8px, -48px) scale(0); opacity: 0;   }
        }
        @keyframes ta-float {
          0%, 100% { transform: translateY(0px); }
          50%       { transform: translateY(-5px); }
        }
        @keyframes ta-text-pulse {
          0%, 100% { opacity: 0.5; }
          50%       { opacity: 1; }
        }
      `}</style>

      <div
        className={className}
        style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '16px' }}
      >
        {/* Flame container */}
        <div
          style={{
            position: 'relative',
            width: s.wrapper,
            height: s.wrapper,
            display: 'flex',
            alignItems: 'flex-end',
            justifyContent: 'center',
            animation: 'ta-float 3s ease-in-out infinite',
          }}
        >
          {/* Ambient glow ring */}
          <div style={{
            position: 'absolute',
            bottom: 0,
            left: '50%',
            transform: 'translateX(-50%)',
            width: s.wrapper * 0.9,
            height: s.wrapper * 0.25,
            borderRadius: '50%',
            background: 'radial-gradient(ellipse, rgba(34,197,94,0.35) 0%, transparent 70%)',
            filter: 'blur(6px)',
            animation: 'ta-glow-ring 1.8s ease-in-out infinite',
          }} />

          {/* === OUTER FLAME (wide, green-dark) === */}
          <div style={{
            position: 'absolute',
            bottom: '2%',
            width: s.flame,
            height: s.flame * 1.35,
            background: 'linear-gradient(to top, #15803d 0%, #22c55e 55%, #4ade80 100%)',
            borderRadius: '50% 50% 20% 20% / 60% 60% 40% 40%',
            clipPath: 'polygon(50% 0%, 80% 30%, 100% 70%, 85% 100%, 15% 100%, 0% 70%, 20% 30%)',
            filter: `drop-shadow(0 0 ${s.flame * 0.18}px rgba(34,197,94,0.7)) drop-shadow(0 0 ${s.flame * 0.35}px rgba(34,197,94,0.3))`,
            transformOrigin: 'bottom center',
            animation: 'ta-flame-outer 0.55s ease-in-out infinite',
          }} />

          {/* === MID FLAME (tighter, lighter green) === */}
          <div style={{
            position: 'absolute',
            bottom: '4%',
            width: s.inner * 1.4,
            height: s.inner * 2.0,
            background: 'linear-gradient(to top, #22c55e 0%, #86efac 60%, #d1fae5 100%)',
            borderRadius: '50% 50% 20% 20% / 60% 60% 40% 40%',
            clipPath: 'polygon(50% 0%, 80% 30%, 95% 65%, 80% 100%, 20% 100%, 5% 65%, 20% 30%)',
            filter: `blur(1px) drop-shadow(0 0 ${s.inner * 0.3}px rgba(134,239,172,0.6))`,
            transformOrigin: 'bottom center',
            animation: 'ta-flame-mid 0.45s ease-in-out infinite 0.1s',
          }} />

          {/* === INNER CORE (white-hot center) === */}
          <div style={{
            position: 'absolute',
            bottom: '8%',
            width: s.core,
            height: s.core * 1.6,
            background: 'linear-gradient(to top, #dcfce7 0%, #ffffff 100%)',
            borderRadius: '50% 50% 30% 30% / 60% 60% 40% 40%',
            clipPath: 'polygon(50% 0%, 80% 35%, 90% 70%, 70% 100%, 30% 100%, 10% 70%, 20% 35%)',
            filter: `blur(0.5px) drop-shadow(0 0 ${s.core * 0.5}px white)`,
            transformOrigin: 'bottom center',
            animation: 'ta-flame-inner 0.35s ease-in-out infinite 0.05s',
          }} />

          {/* === EMBER PARTICLES === */}
          <div style={{
            position: 'absolute', bottom: '20%', left: '52%',
            width: size === 'sm' ? 3 : 4, height: size === 'sm' ? 3 : 4,
            borderRadius: '50%', background: '#4ade80',
            boxShadow: '0 0 4px #22c55e',
            animation: 'ta-ember-1 1.4s ease-out infinite',
          }} />
          <div style={{
            position: 'absolute', bottom: '18%', left: '45%',
            width: size === 'sm' ? 2 : 3, height: size === 'sm' ? 2 : 3,
            borderRadius: '50%', background: '#ffffff',
            boxShadow: '0 0 3px white',
            animation: 'ta-ember-2 1.9s ease-out infinite 0.5s',
          }} />
          <div style={{
            position: 'absolute', bottom: '25%', left: '55%',
            width: 2, height: 2,
            borderRadius: '50%', background: '#86efac',
            animation: 'ta-ember-3 1.2s ease-out infinite 0.3s',
          }} />
          <div style={{
            position: 'absolute', bottom: '22%', left: '40%',
            width: 2, height: 2,
            borderRadius: '50%', background: '#d1fae5',
            animation: 'ta-ember-4 1.6s ease-out infinite 0.8s',
          }} />
        </div>

        {/* Loading text */}
        {text && (
          <span style={{
            fontSize: '0.85rem',
            fontWeight: 500,
            letterSpacing: '0.05em',
            color: 'var(--muted, #9CA3AF)',
            animation: 'ta-text-pulse 2s ease-in-out infinite',
          }}>
            {text}
          </span>
        )}
      </div>
    </>
  );
};
