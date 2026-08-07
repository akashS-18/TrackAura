"use client";

import React, { useState, useEffect } from "react";

export default function TrackAuraLogoIntro({
  onComplete,
  className = "",
}: {
  onComplete?: () => void;
  className?: string;
}) {
  // phase 0 is before mount, phases 1 through 6 map to the 12 second timeline
  const [phase, setPhase] = useState(0);

  useEffect(() => {
    // Phase 1 (0-1s): Soft fade-in start
    setPhase(1);

    const timers = [
      // Phase 2 (0.8s): Aura ring forms
      setTimeout(() => setPhase(2), 800),
      // Phase 3 (1.6s): Energy build-up, green/green highlights
      setTimeout(() => setPhase(3), 1600),
      // Phase 4 (2.4s): Lightning strike & impact
      setTimeout(() => setPhase(4), 2400),
      // Phase 5 (3.2s): Neon transformation, green/green
      setTimeout(() => setPhase(5), 3200),
      // Phase 6 (4.0s): Final polished reveal, text appears
      setTimeout(() => setPhase(6), 4000),
      // Animation complete trigger (4.8s)
      setTimeout(() => {
        if (onComplete) onComplete();
      }, 4800),
    ];

    return () => timers.forEach(clearTimeout);
  }, [onComplete]);

  return (
    <div
      className={`relative flex flex-col items-center justify-center w-full min-h-screen bg-gradient-to-br from-[#ffffff] via-[#f8fafc] to-[#e2e8f0] overflow-hidden ${className}`}
    >
      <style
        dangerouslySetInnerHTML={{
          __html: `
        /* Premium Keyframes */
        @keyframes float {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-12px); }
        }
        @keyframes flash {
          0% { opacity: 0; }
          15% { opacity: 0.9; }
          100% { opacity: 0; }
        }
        @keyframes pulse-ring {
          0% { transform: scale(0.9); opacity: 0.5; }
          100% { transform: scale(1.4); opacity: 0; }
        }
        @keyframes aura-spin {
          0% { transform: rotate(0deg) scale(1); }
          50% { transform: rotate(180deg) scale(1.03); }
          100% { transform: rotate(360deg) scale(1); }
        }
        @keyframes aura-spin-reverse {
          0% { transform: rotate(360deg) scale(1.05); }
          50% { transform: rotate(180deg) scale(1); }
          100% { transform: rotate(0deg) scale(1.05); }
        }
        @keyframes lightning {
          0% { stroke-dashoffset: 150; opacity: 1; }
          20% { stroke-dashoffset: 0; opacity: 1; }
          80% { opacity: 1; filter: drop-shadow(0 0 10px #ffffff); }
          100% { opacity: 0; filter: drop-shadow(0 0 20px #ffffff); }
        }
        @keyframes crack-expand {
          0% { stroke-dashoffset: 120; opacity: 1; transform: scale(1); }
          100% { stroke-dashoffset: 0; opacity: 0; transform: scale(1.1); }
        }
        @keyframes spark-burst {
          0% { transform: scale(0) rotate(0deg); opacity: 1; }
          100% { transform: scale(1.5) rotate(45deg); opacity: 0; }
        }
        @keyframes wave-expand {
          0% { transform: scaleX(1) scaleY(1); opacity: 0.8; }
          100% { transform: scaleX(2.5) scaleY(1.5); opacity: 0; border-width: 0px; }
        }
        
        .animate-float { animation: float 3s ease-in-out infinite; }
        .animate-flash { animation: flash 0.5s ease-out forwards; }
        .animate-aura-spin { animation: aura-spin 4s linear infinite; }
        .animate-aura-spin-reverse { animation: aura-spin-reverse 5s linear infinite; }
        .animate-lightning { animation: lightning 0.2s ease-out forwards; }
        .animate-crack { animation: crack-expand 0.6s ease-out forwards; }
        @keyframes draw-graph-once {
          0% { stroke-dashoffset: 100; opacity: 0.5; }
          100% { stroke-dashoffset: 0; opacity: 1; }
        }
        @keyframes fade-in {
          0% { opacity: 0; }
          100% { opacity: 1; }
        }
        
        .core-transition {
           transition: all 0.6s cubic-bezier(0.4, 0, 0.2, 1);
        }
      `,
        }}
      />

      {/* Background Floating Particles (Phase 1+) */}
      <div
        className={`fixed inset-0 pointer-events-none transition-opacity duration-[2000ms] ${
          phase >= 1 ? "opacity-100" : "opacity-0"
        }`}
      >
        <div className="absolute top-[20%] left-[25%] w-2 h-2 rounded-full bg-pink-300 blur-[1px] animate-float" style={{ animationDelay: '0s' }} />
        <div className="absolute top-[70%] left-[20%] w-3 h-3 rounded-full bg-green-300 blur-[2px] animate-float" style={{ animationDelay: '1s' }} />
        <div className="absolute top-[30%] right-[30%] w-1.5 h-1.5 rounded-full bg-purple-300 animate-float" style={{ animationDelay: '2s' }} />
        <div className="absolute bottom-[25%] right-[25%] w-2.5 h-2.5 rounded-full bg-cyan-300 blur-[1px] animate-float" style={{ animationDelay: '0.5s' }} />
      </div>

      {/* Master Flash Overlay for Phase 4 Lightning Impact */}
      {phase === 4 && (
        <div className="absolute inset-0 bg-white z-50 pointer-events-none animate-flash mix-blend-overlay" />
      )}

      {/* Main Logo Container */}
      <div
        className={`relative flex items-center justify-center z-10 core-transition animate-float
        ${phase >= 1 ? "opacity-100 scale-100" : "opacity-0 scale-90"}
        ${phase >= 3 ? "scale-110" : ""}
        ${phase >= 5 ? "scale-105" : ""}
        ${phase === 6 ? "scale-100 transform -translate-y-8" : ""}
      `}
      >
        {/* === LAYER 1: GLOWS & AURAS (BEHIND LOGO) === */}
        
        {/* Soft Center Glow (Diffused Background) */}
        <div
          className={`absolute rounded-full blur-[60px] core-transition
          ${phase >= 1 ? "w-64 h-64 opacity-30 bg-pink-200" : "w-48 h-48 opacity-0 bg-green-100"}
          ${phase >= 2 ? "w-72 h-72 opacity-40 bg-purple-300" : ""}
          ${phase >= 3 ? "w-80 h-80 opacity-50 bg-cyan-400" : ""}
          ${phase >= 5 ? "w-96 h-96 opacity-60 bg-green-300" : ""}
          ${phase === 6 ? "w-64 h-64 opacity-40 bg-green-200 blur-[40px]" : ""}
        `}
        />

        {/* Inner Aura Ring (Phase 2+) */}
        <div
          className={`absolute rounded-full core-transition animate-aura-spin
          ${
            phase >= 2
              ? "opacity-100 w-56 h-56 border border-transparent border-t-pink-400 border-r-purple-500 shadow-[0_0_20px_rgba(236,72,153,0.3)]"
              : "opacity-0 w-48 h-48"
          }
          ${
            phase >= 3
              ? "border-[2px] border-cyan-400 border-t-green-500 border-r-transparent shadow-[0_0_30px_rgba(59,130,246,0.5)]"
              : ""
          }
          ${
            phase >= 5
              ? "border-[3px] border-green-400 border-b-green-400 shadow-[0_0_40px_rgba(74,222,128,0.6)]"
              : ""
          }
          ${phase === 6 ? "opacity-50 scale-90 border-green-300 shadow-sm border-[1px]" : ""}
        `}
        />

        {/* Outer Energy Ring (Phase 3+) */}
        <div
          className={`absolute rounded-full core-transition animate-aura-spin-reverse
          ${
            phase >= 3
              ? "opacity-100 w-72 h-72 border border-dashed border-cyan-300 border-r-green-300"
              : "opacity-0 w-56 h-56"
          }
          ${
            phase >= 5
              ? "scale-110 border-t-green-400 border-b-green-500 border-solid opacity-60"
              : ""
          }
          ${phase === 6 ? "opacity-0 scale-125" : ""}
        `}
        />

        {/* === LAYER 2: LIGHTNING & IMPACT EFFECTS (PHASE 4) === */}
        {phase === 4 && (
          <div className="absolute inset-0 flex items-center justify-center z-20 pointer-events-none">
            {/* Lightning Strike from top right */}
            <svg
              className="absolute w-[200px] h-[200px] top-[-100px] right-[-80px] drop-shadow-[0_0_15px_rgba(255,255,255,1)]"
              viewBox="0 0 100 100"
            >
              <path
                stroke="white"
                strokeWidth="2"
                fill="none"
                d="M 90 5 L 60 40 L 70 45 L 35 85"
                style={{ strokeDasharray: 150 }}
                className="animate-lightning"
              />
            </svg>

            {/* Impact Radials */}
            <div
              className="absolute rounded-full border border-green-200"
              style={{ padding: "80px", animation: "wave-expand 0.4s ease-out forwards" }}
            />
            <div
              className="absolute rounded-full border-[2px] border-white"
              style={{
                padding: "60px",
                animation: "wave-expand 0.5s ease-out forwards",
                animationDelay: "0.05s",
              }}
            />

            {/* Impact Cracks around Logo */}
            <svg
              className="absolute w-[300px] h-[300px] pointer-events-none drop-shadow-md"
              viewBox="0 0 100 100"
            >
              <path
                stroke="rgba(59,130,246,0.6)"
                strokeWidth="0.5"
                fill="none"
                d="M40 40 L25 20 L15 25 L5 5"
                style={{ strokeDasharray: 120 }}
                className="animate-crack"
              />
              <path
                stroke="rgba(168,85,247,0.6)"
                strokeWidth="0.75"
                fill="none"
                d="M60 60 L80 75 L75 85 L95 95"
                style={{ strokeDasharray: 120 }}
                className="animate-crack text-purple-400"
              />
              <path
                stroke="rgba(255,255,255,0.8)"
                strokeWidth="1"
                fill="none"
                d="M60 40 L75 25 L85 30 L90 15"
                style={{ strokeDasharray: 120 }}
                className="animate-crack"
              />
            </svg>
            
            {/* Spark bursts */}
            {[...Array(6)].map((_, i) => (
               <div key={i} className="absolute w-[150px] h-[2px] bg-gradient-to-r from-transparent via-white to-transparent"
                    style={{ 
                       transform: `rotate(${i * 60}deg)`, 
                       animation: 'spark-burst 0.3s ease-out forwards' 
                    }} />
            ))}
          </div>
        )}

        {/* Side Energy Waves (Phase 5) */}
        {phase === 5 && (
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
            <div className="absolute rounded-[50%] border-x-4 border-green-300 w-[280px] h-[120px] opacity-0" 
                 style={{ animation: 'wave-expand 1.5s ease-out infinite' }} />
            <div className="absolute rounded-[50%] border-x-2 border-green-300 w-[350px] h-[160px] opacity-0" 
                 style={{ animation: 'wave-expand 1.5s ease-out infinite', animationDelay: '0.4s' }} />
          </div>
        )}

        {/* === LAYER 3: CORE SVG LOGO === */}
        <div
          className={`relative z-30 w-36 h-36 md:w-44 md:h-44 core-transition
          ${
            phase >= 5
              ? "drop-shadow-[0_0_25px_rgba(74,222,128,0.7)]"
              : "drop-shadow-[0_0_15px_rgba(168,85,247,0.3)]"
          }
          ${phase === 6 ? "drop-shadow-[0_0_20px_rgba(59,130,246,0.4)]" : ""}
        `}
        >
          <svg
            viewBox="0 0 100 100"
            className="w-full h-full overflow-visible"
            xmlns="http://www.w3.org/2000/svg"
          >
            <defs>
              {/* Premium Gradient that transitions colors smoothly */}
              <linearGradient id="dropletGradient" x1="0%" y1="100%" x2="100%" y2="0%">
                <stop
                  offset="0%"
                  stopColor={
                    phase >= 5 ? "#3b82f6" : phase >= 3 ? "#0ea5e9" : "#ec4899"
                  }
                  style={{ transition: "stop-color 0.8s ease" }}
                />
                <stop
                  offset="50%"
                  stopColor={
                    phase >= 5 ? "#d946ef" : phase >= 3 ? "#8b5cf6" : "#ec4899"
                  }
                  style={{ transition: "stop-color 0.8s ease" }}
                />
                <stop
                  offset="100%"
                  stopColor={
                    phase >= 5 ? "#4ade80" : phase >= 3 ? "#3b82f6" : "#a855f7"
                  }
                  style={{ transition: "stop-color 0.8s ease" }}
                />
              </linearGradient>

              {/* Glowing Stroke Def */}
              <linearGradient id="strokeGradient" x1="0%" y1="100%" x2="50%" y2="0%">
                <stop offset="0%" stopColor="#7dd3fc" />
                <stop offset="100%" stopColor="#ffffff" />
              </linearGradient>
            </defs>

            {/* Droplet / Flame Outline */}
            <path
              d="M 50 5 C 30 25 15 45 15 65 C 15 85 30 98 50 98 C 70 98 85 85 85 65 C 85 50 75 35 60 25 C 65 35 60 45 50 50 C 40 45 40 30 50 5 Z"
              fill="url(#dropletGradient)"
              stroke={phase >= 5 ? "url(#strokeGradient)" : "rgba(255,255,255,0.6)"}
              strokeWidth="2"
              className="core-transition"
            />

            {/* Inner Growth Graph */}
            <g className={`core-transition ${phase >= 4 ? "drop-shadow-[0_0_8px_rgba(255,255,255,0.9)]" : "opacity-0"}`}>
              <path
                d="M 25 65 L 40 48 L 55 58 L 75 32"
                stroke="#ffffff"
                strokeWidth="6"
                strokeLinecap="round"
                strokeLinejoin="round"
                fill="none"
                style={phase >= 4 ? { strokeDasharray: 100, strokeDashoffset: 100, animation: "draw-graph-once 1.2s cubic-bezier(0.4, 0, 0.2, 1) forwards" } : {}}
              />
              {/* Graph Nodes (Dots) - Optional, for extra clarity */}
              {phase >= 4 && (
                <g style={{ animation: "fade-in 1s ease forwards", animationDelay: "1s", opacity: 0 }}>
                  <circle cx="25" cy="65" r="2.5" fill="#ffffff" />
                  <circle cx="40" cy="48" r="2.5" fill="#ffffff" />
                  <circle cx="55" cy="58" r="2.5" fill="#ffffff" />
                  <circle cx="75" cy="32" r="3.5" fill="#ffffff" className="drop-shadow-[0_0_8px_rgba(255,255,255,0.9)]" />
                </g>
              )}
            </g>

            {/* Star / Sparkle Accent (Top Right) */}
            <g
              className={`core-transition origin-[75px_25px] 
              ${phase >= 1 ? "opacity-100 scale-100" : "opacity-0 scale-50"}
              ${phase >= 3 ? "scale-125" : ""}
              ${phase >= 4 ? "drop-shadow-[0_0_12px_rgba(255,255,255,1)]" : "drop-shadow-[0_0_4px_rgba(255,255,255,0.5)]"}
              ${phase >= 5 ? "rotate-[15deg] fill-green-100" : "fill-white"}
              ${phase === 6 ? "rotate-[0deg] fill-white" : ""}
              `}
            >
              <path
                d="M 75 18 L 78 27 L 87 30 L 78 33 L 75 42 L 72 33 L 63 30 L 72 27 Z"
              />
            </g>
          </svg>
        </div>
      </div>

      {/* === LAYER 4: BRAND TEXT REVEAL (PHASE 6) === */}
      <div
        className={`absolute bottom-24 md:bottom-32 flex flex-col items-center justify-center core-transition
        ${
          phase === 6
            ? "opacity-100 transform translate-y-0"
            : "opacity-0 transform translate-y-12 pointer-events-none"
        }
      `}
      >
        <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight pb-2 bg-clip-text text-transparent bg-gradient-to-r from-indigo-500 via-green-500 to-emerald-500">
          TrackAura
        </h1>
        <p className="text-base md:text-lg font-medium tracking-wide mt-2 text-slate-500 max-w-sm text-center">
          Build your aura, one habit at a time.
        </p>
      </div>
    </div>
  );
}

// ============================================================================
// BONUS: Shorter Reusable Version for Splash Screens
// ============================================================================
export function TrackAuraSplash({ className = "" }: { className?: string }) {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  return (
    <div className={`flex flex-col items-center justify-center p-8 ${className}`}>
        <div className={`w-24 h-24 mb-6 transition-all duration-1000 ${mounted ? 'opacity-100 scale-100' : 'opacity-0 scale-90'}`}>
          {/* Static SVG representation of final phase */}
          <svg viewBox="0 0 100 100" className="w-full h-full drop-shadow-[0_0_15px_rgba(59,130,246,0.3)]">
            <defs>
              <linearGradient id="splashGrad" x1="0%" y1="100%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#3b82f6" />
                <stop offset="50%" stopColor="#d946ef" />
                <stop offset="100%" stopColor="#4ade80" />
              </linearGradient>
              <style>
                {`
                  .draw-splash { 
                    stroke-dasharray: 100;
                    stroke-dashoffset: 100;
                    animation: draw-splash-graph 2.5s cubic-bezier(0.4, 0, 0.2, 1) infinite;
                  }
                  @keyframes draw-splash-graph {
                    0% { stroke-dashoffset: 100; opacity: 0; }
                    10% { opacity: 1; }
                    70% { stroke-dashoffset: 0; opacity: 1; }
                    90% { stroke-dashoffset: 0; opacity: 0; }
                    100% { stroke-dashoffset: 100; opacity: 0; }
                  }
                `}
              </style>
            </defs>
            <path
              d="M 50 5 C 30 25 15 45 15 65 C 15 85 30 98 50 98 C 70 98 85 85 85 65 C 85 50 75 35 60 25 C 65 35 60 45 50 50 C 40 45 40 30 50 5 Z"
              fill="url(#splashGrad)"
              stroke="rgba(255,255,255,0.8)"
              strokeWidth="2"
            />
            <path
              d="M 25 65 L 40 48 L 55 58 L 75 32"
              stroke="#ffffff"
              strokeWidth="6"
              strokeLinecap="round"
              strokeLinejoin="round"
              fill="none"
              className="draw-splash drop-shadow-[0_0_6px_rgba(255,255,255,0.6)]"
            />
            <g className="draw-splash" style={{ animationDelay: '0.1s' }}>
              <circle cx="25" cy="65" r="2.5" fill="#ffffff" />
              <circle cx="40" cy="48" r="2.5" fill="#ffffff" />
              <circle cx="55" cy="58" r="2.5" fill="#ffffff" />
              <circle cx="75" cy="32" r="3.5" fill="#ffffff" className="drop-shadow-[0_0_8px_rgba(255,255,255,0.9)]" />
            </g>
            <path
              d="M 75 18 L 78 27 L 87 30 L 78 33 L 75 42 L 72 33 L 63 30 L 72 27 Z"
              fill="white"
            />
          </svg>
        </div>
        <h2 className={`text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-indigo-500 to-emerald-500 transition-all duration-1000 delay-300 ${mounted ? 'opacity-100 transform translate-y-0' : 'opacity-0 transform translate-y-4'}`}>
            TrackAura
        </h2>
    </div>
  );
}

// ============================================================================
// TIPS FOR CUSTOMIZATION
// ============================================================================
/*
1. REPLACING THE SVG LOGO
   If you export your final logo from Figma/Illustrator:
   - Export as SVG code.
   - Replace the <svg> block inside the `<div className="relative z-30...">`.
   - Remove hardcoded fills inside your path and apply `fill="currentColor"`.
   - Use our React `logoGrad` linearGradient to keep the glowing effect alive.

2. ADJUSTING TIMING
   - Find the `timers` array inside the `useEffect`.
   - Adjust the delay milliseconds:
     - e.g. `setTimeout(() => setPhase(2), 2000)` means Phase 2 begins at 2.0s.
     - Speed up the entire animation by scaling these numbers down (e.g. 1000, 2000, 3000...).

3. BACKGROUND
   - If bringing this onto a splash screen or an existing page that already has a background color,
     remove or edit the `bg-gradient-to-br from-[#ffffff] via-[#f8fafc] to-[#e2e8f0]` class on the root wrapper.
*/
