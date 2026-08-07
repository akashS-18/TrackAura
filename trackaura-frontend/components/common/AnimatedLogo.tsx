import React from 'react';

export const AnimatedLogo = ({
  size = 40,
  showText = false,
  className = '',
  textClassName = 'text-2xl',
}: {
  size?: number;
  showText?: boolean;
  className?: string;
  textClassName?: string;
}) => {
  return (
    <div className={`flex items-center justify-center gap-2 ${className}`}>
      <div style={{ width: size, height: size }} className="transition-all duration-300 hover:scale-105">
        <svg viewBox="0 0 100 100" className="w-full h-full drop-shadow-[0_0_15px_rgba(59,130,246,0.3)]">
          <defs>
            <linearGradient id="splashGrad" x1="0%" y1="100%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#3b82f6" />
              <stop offset="50%" stopColor="#d946ef" />
              <stop offset="100%" stopColor="#4ade80" />
            </linearGradient>
            <style>
              {`
                .float-subtle { animation: float-subtle 4s ease-in-out infinite; }
                .pulse-glow { animation: pulse-glow 3s infinite alternate; }
                .draw-graph { 
                  stroke-dasharray: 100;
                  stroke-dashoffset: 100;
                  animation: draw-graph 2.5s cubic-bezier(0.4, 0, 0.2, 1) infinite;
                }
                @keyframes float-subtle {
                  0%, 100% { transform: translateY(0px); }
                  50% { transform: translateY(-3px); }
                }
                @keyframes pulse-glow {
                  0% { filter: drop-shadow(0px 0px 8px rgba(59,130,246,0.6)); }
                  50% { filter: drop-shadow(0px 0px 12px rgba(217,70,239,0.5)); }
                  100% { filter: drop-shadow(0px 0px 16px rgba(74,222,128,0.7)); }
                }
                @keyframes draw-graph {
                  0% { stroke-dashoffset: 100; opacity: 0; }
                  10% { opacity: 1; }
                  70% { stroke-dashoffset: 0; opacity: 1; }
                  90% { stroke-dashoffset: 0; opacity: 0; }
                  100% { stroke-dashoffset: 100; opacity: 0; }
                }
                .pulse-glow { animation: pulse-glow 3s infinite alternate; }
                @keyframes float-subtle {
                  0%, 100% { transform: translateY(0px); }
                  50% { transform: translateY(-3px); }
                }
                @keyframes pulse-glow {
                  0% { filter: drop-shadow(0px 0px 5px rgba(59,130,246,0.4)); }
                  100% { filter: drop-shadow(0px 0px 15px rgba(74,222,128,0.7)); }
                }
              `}
            </style>
          </defs>
          <g className="float-subtle pulse-glow">
            {/* Droplet Base */}
            <path
              d="M 50 5 C 30 25 15 45 15 65 C 15 85 30 98 50 98 C 70 98 85 85 85 65 C 85 50 75 35 60 25 C 65 35 60 45 50 50 C 40 45 40 30 50 5 Z"
              fill="url(#splashGrad)"
              stroke="rgba(255,255,255,0.8)"
              strokeWidth="2"
            />
            {/* Inner Growth Graph */}
            <path
              d="M 25 65 L 40 48 L 55 58 L 75 32"
              stroke="#ffffff"
              strokeWidth="6"
              strokeLinecap="round"
              strokeLinejoin="round"
              fill="none"
              className="draw-graph drop-shadow-[0_0_6px_rgba(255,255,255,0.8)]"
            />
            {/* Graph Nodes (Dots) - Optional, for extra clarity */}
            <g className="draw-graph" style={{ animationDelay: '0.1s' }}>
              <circle cx="25" cy="65" r="2.5" fill="#ffffff" />
              <circle cx="40" cy="48" r="2.5" fill="#ffffff" />
              <circle cx="55" cy="58" r="2.5" fill="#ffffff" />
              <circle cx="75" cy="32" r="3.5" fill="#ffffff" className="drop-shadow-[0_0_8px_rgba(255,255,255,0.9)]" />
            </g>
            {/* Star Sparkle */}
            <path
              d="M 75 18 L 78 27 L 87 30 L 78 33 L 75 42 L 72 33 L 63 30 L 72 27 Z"
              fill="white"
            />
          </g>
        </svg>
      </div>
      {showText && (
        <span className={`${textClassName} font-bold text-transparent bg-clip-text bg-gradient-to-r from-indigo-500 to-emerald-500 tracking-tight`}>
          TrackAura
        </span>
      )}
    </div>
  );
};
