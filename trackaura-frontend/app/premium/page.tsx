'use client';

import React, { useState } from 'react';
import { PageContainer } from '../../components/layout/PageContainer';
import {
  Sparkles, BrainCircuit, Target, Activity, CalendarDays,
  TrendingUp, Award, Clock, AlertTriangle, ShieldCheck,
  MessageSquare, Zap, ArrowRight, CheckCircle, Flame,
  BarChart3, Brain, Lightbulb, Bell, Globe, Users,
  Palette, Mic, Database, WifiOff, LayoutDashboard,
  Infinity, Trophy, Star, Crown, Rocket, ChevronDown,
  ChevronUp, Lock, Unlock, Loader2
} from 'lucide-react';
import Link from 'next/link';
import { useAuthStore } from '../../store/authStore';

// ─── Data ──────────────────────────────────────────────────────────────────────

const features = [
  {
    id: 1,
    icon: Brain,
    emoji: '🧠',
    title: 'AsHH AI Pro Coach',
    color: 'from-violet-500 to-purple-600',
    glow: 'shadow-violet-500/20',
    border: 'border-violet-500/30',
    tag: 'Most Popular',
    tagColor: 'bg-violet-500/20 text-violet-300',
    description: 'Your personal AI coach that understands your behavior and guides you daily.',
    bullets: [
      'Unlimited AI conversations',
      'Daily personalized coaching sessions',
      'Deep habit behavior analysis',
      'Mood-aware recommendations',
      'AI explains why habits are failing',
      'AI builds recovery plans after streak breaks',
    ],
    example: '"Your focus drops after 3 PM. Try scheduling coding between 9 AM and 12 PM."',
  },
  {
    id: 2,
    icon: BarChart3,
    emoji: '📊',
    title: 'Advanced AI Analytics',
    color: 'from-blue-500 to-cyan-500',
    glow: 'shadow-blue-500/20',
    border: 'border-blue-500/30',
    tag: 'Data Driven',
    tagColor: 'bg-blue-500/20 text-blue-300',
    description: 'Unlock deep performance scores and interactive visualizations.',
    bullets: [
      'Habit Success Score',
      'Consistency Score & Productivity Score',
      'Focus Score & Wellness Score',
      'Weekly heatmap charts',
      'Monthly trend analysis',
      'Time-of-day performance & category insights',
    ],
    example: null,
  },
  {
    id: 3,
    icon: Flame,
    emoji: '🔮',
    title: 'Streak Intelligence Pro',
    color: 'from-orange-500 to-red-500',
    glow: 'shadow-orange-500/20',
    border: 'border-orange-500/30',
    tag: 'Predictive',
    tagColor: 'bg-orange-500/20 text-orange-300',
    description: 'Go beyond simple streaks with AI-powered streak intelligence.',
    bullets: [
      'Streak Risk Score (real-time)',
      'AI prediction of streak break',
      'Recovery probability score',
      'Best day prediction',
      'Weakest day detection',
    ],
    example: null,
  },
  {
    id: 4,
    icon: CalendarDays,
    emoji: '📅',
    title: 'AI Daily Planner',
    color: 'from-emerald-500 to-green-600',
    glow: 'shadow-emerald-500/20',
    border: 'border-emerald-500/30',
    tag: 'Daily AI',
    tagColor: 'bg-emerald-500/20 text-emerald-300',
    description: 'Every morning AsHH creates your perfect schedule based on your energy patterns.',
    bullets: [
      'Best habit schedule generation',
      'Recommended work blocks',
      'Smart break suggestions',
      'Energy-based planning',
    ],
    example: '8:00 AM Workout → 9:30 AM Coding → 11:00 AM Reading → 2:00 PM Meditation',
  },
  {
    id: 5,
    icon: Lightbulb,
    emoji: '🤖',
    title: 'AI Habit Generator',
    color: 'from-yellow-500 to-amber-500',
    glow: 'shadow-yellow-500/20',
    border: 'border-yellow-500/30',
    tag: 'Auto-Create',
    tagColor: 'bg-yellow-500/20 text-yellow-300',
    description: 'Tell AI your goal. It builds your complete habit stack automatically.',
    bullets: [
      'Goal-to-habit conversion',
      'Auto-schedules every habit',
      'Prioritizes by impact',
      'Suggests time slots',
    ],
    example: '"I want to become a better software engineer." → Coding, DSA, Reading, Exercise, Sleep — auto-scheduled.',
  },
  {
    id: 6,
    icon: TrendingUp,
    emoji: '📄',
    title: 'Premium AI Reports',
    color: 'from-indigo-500 to-blue-600',
    glow: 'shadow-indigo-500/20',
    border: 'border-indigo-500/30',
    tag: 'Export PDF',
    tagColor: 'bg-indigo-500/20 text-indigo-300',
    description: 'Generate stunning AI-written reports with graphs and insights.',
    bullets: [
      'Weekly, Monthly & Yearly reports',
      'Achievements & improvement tracking',
      'AI suggestions included',
      'Export as PDF',
    ],
    example: null,
  },
  {
    id: 7,
    icon: Target,
    emoji: '🎯',
    title: 'Smart Goal System',
    color: 'from-pink-500 to-rose-600',
    glow: 'shadow-pink-500/20',
    border: 'border-pink-500/30',
    tag: 'Goal AI',
    tagColor: 'bg-pink-500/20 text-pink-300',
    description: 'Set life goals and let AI track progress automatically.',
    bullets: [
      'Lose 5 kg → auto habit suggestions',
      'Complete 100 LeetCode problems',
      'Read 20 books this year',
      'AI tracks & adjusts daily',
    ],
    example: null,
  },
  {
    id: 8,
    icon: Trophy,
    emoji: '🏆',
    title: 'Premium Challenges',
    color: 'from-amber-500 to-yellow-600',
    glow: 'shadow-amber-500/20',
    border: 'border-amber-500/30',
    tag: 'Exclusive',
    tagColor: 'bg-amber-500/20 text-amber-300',
    description: 'Join elite challenges with XP rewards and exclusive badges.',
    bullets: [
      '30-Day Discipline Challenge',
      '100-Day Coding Challenge',
      'No Sugar Challenge',
      'Early Wake-Up Challenge',
      'Rewards: XP, Badges & Achievements',
    ],
    example: null,
  },
  {
    id: 9,
    icon: Award,
    emoji: '🎖️',
    title: 'Exclusive Badges',
    color: 'from-violet-600 to-pink-600',
    glow: 'shadow-violet-500/20',
    border: 'border-violet-500/30',
    tag: 'Prestige',
    tagColor: 'bg-violet-500/20 text-violet-300',
    description: 'Earn rare badges that show your elite performance.',
    bullets: [
      '🏅 Discipline Master',
      '🔥 365 Day Legend',
      '⚡ Focus Champion',
      '🧠 AI Learner',
      '👑 Elite Consistency',
    ],
    example: null,
  },
  {
    id: 10,
    icon: Bell,
    emoji: '🔔',
    title: 'Smart AI Notifications',
    color: 'from-teal-500 to-cyan-600',
    glow: 'shadow-teal-500/20',
    border: 'border-teal-500/30',
    tag: 'Context Aware',
    tagColor: 'bg-teal-500/20 text-teal-300',
    description: 'Hyper-personalized reminders based on your behavior patterns.',
    bullets: [
      'Behavior-based timing',
      'Streak preservation alerts',
      'Pattern-aware suggestions',
      'Never annoying, always helpful',
    ],
    example: '"Completing your workout in the next 20 minutes keeps your 42-day streak alive."',
  },
  {
    id: 11,
    icon: Activity,
    emoji: '📈',
    title: 'Habit Forecasting',
    color: 'from-sky-500 to-blue-600',
    glow: 'shadow-sky-500/20',
    border: 'border-sky-500/30',
    tag: 'Predictive AI',
    tagColor: 'bg-sky-500/20 text-sky-300',
    description: 'AI predicts your habit outcomes before they happen.',
    bullets: [
      'Success probability score',
      'Burnout risk detection',
      'Miss probability warning',
      'Best completion time prediction',
    ],
    example: null,
  },
  {
    id: 12,
    icon: ShieldCheck,
    emoji: '🧘',
    title: 'Burnout Prevention',
    color: 'from-green-500 to-emerald-600',
    glow: 'shadow-green-500/20',
    border: 'border-green-500/30',
    tag: 'Wellness',
    tagColor: 'bg-green-500/20 text-green-300',
    description: 'AI detects overload and suggests recovery before you crash.',
    bullets: [
      'Too-many-habits detection',
      'Low completion pattern alert',
      'Reduced focus detection',
      'Suggests recovery days',
    ],
    example: null,
  },
  {
    id: 13,
    icon: Globe,
    emoji: '🌍',
    title: 'Cross-Device Sync',
    color: 'from-blue-400 to-indigo-500',
    glow: 'shadow-blue-500/20',
    border: 'border-blue-500/30',
    tag: 'Sync',
    tagColor: 'bg-blue-500/20 text-blue-300',
    description: 'Your data follows you everywhere, instantly.',
    bullets: [
      'Desktop, Mobile & Tablet',
      'PWA support',
      'Real-time sync',
      'Zero data loss',
    ],
    example: null,
  },
  {
    id: 14,
    icon: Users,
    emoji: '👥',
    title: 'Private Community',
    color: 'from-fuchsia-500 to-purple-600',
    glow: 'shadow-fuchsia-500/20',
    border: 'border-fuchsia-500/30',
    tag: 'Social',
    tagColor: 'bg-fuchsia-500/20 text-fuchsia-300',
    description: 'Join a private community of high-performers.',
    bullets: [
      'Join accountability groups',
      'Create habit circles',
      'Compete with friends',
      'Weekly team challenges',
    ],
    example: null,
  },
  {
    id: 15,
    icon: Palette,
    emoji: '🎨',
    title: 'Premium Themes',
    color: 'from-rose-500 to-pink-600',
    glow: 'shadow-rose-500/20',
    border: 'border-rose-500/30',
    tag: 'Exclusive UI',
    tagColor: 'bg-rose-500/20 text-rose-300',
    description: 'Exclusive themes that make your dashboard feel premium.',
    bullets: [
      '🟢 Emerald', '🌙 Midnight', '🌈 Aurora',
      '💚 Cyber Green', '⬛ AMOLED Black',
    ],
    example: null,
  },
  {
    id: 16,
    icon: Mic,
    emoji: '🎙️',
    title: 'Voice AI (Coming Soon)',
    color: 'from-slate-500 to-gray-600',
    glow: 'shadow-slate-500/20',
    border: 'border-slate-500/30',
    tag: 'Future',
    tagColor: 'bg-slate-500/20 text-slate-300',
    description: 'Talk to AsHH naturally with your voice.',
    bullets: [
      'Voice-based habit check-ins',
      'Ask "How did I perform this week?"',
      'AsHH replies with voice',
      'Hands-free tracking',
    ],
    example: null,
  },
  {
    id: 17,
    icon: Database,
    emoji: '🧠',
    title: 'AI Memory',
    color: 'from-violet-500 to-indigo-600',
    glow: 'shadow-violet-500/20',
    border: 'border-violet-500/30',
    tag: 'Personalized',
    tagColor: 'bg-violet-500/20 text-violet-300',
    description: 'AsHH remembers everything about you for deep personalization.',
    bullets: [
      'Remembers your goals',
      'Preferred schedule & timing',
      'Motivation style learning',
      'Long-term progress tracking',
    ],
    example: null,
  },
  {
    id: 18,
    icon: WifiOff,
    emoji: '📱',
    title: 'Offline Mode',
    color: 'from-gray-500 to-slate-600',
    glow: 'shadow-gray-500/20',
    border: 'border-gray-500/30',
    tag: 'Always On',
    tagColor: 'bg-gray-500/20 text-gray-300',
    description: 'Track habits even without internet. Sync happens automatically.',
    bullets: [
      'Full offline habit tracking',
      'Automatic sync when online',
      'PWA installable',
      'Zero interruptions',
    ],
    example: null,
  },
  {
    id: 19,
    icon: LayoutDashboard,
    emoji: '📊',
    title: 'Premium Dashboard',
    color: 'from-cyan-500 to-teal-600',
    glow: 'shadow-cyan-500/20',
    border: 'border-cyan-500/30',
    tag: 'Power User',
    tagColor: 'bg-cyan-500/20 text-cyan-300',
    description: 'Extra widgets and insights that power users love.',
    bullets: [
      'AI Insight of the Day',
      'Focus Score & Discipline Score',
      "Today's Prediction widget",
      'Weekly Win summary',
      'Habit Momentum tracker',
    ],
    example: null,
  },
  {
    id: 20,
    icon: Infinity,
    emoji: '⚡',
    title: 'Unlimited Everything',
    color: 'from-green-500 to-emerald-500',
    glow: 'shadow-green-500/20',
    border: 'border-green-500/30',
    tag: 'No Limits',
    tagColor: 'bg-green-500/20 text-green-300',
    description: 'Remove every limit. Track, export, and chat without restrictions.',
    bullets: [
      'Unlimited habits & categories',
      'Unlimited AI chats & reports',
      'Unlimited exports & reminders',
      'Priority support',
    ],
    example: null,
  },
];

const plans = [
  {
    name: 'Free',
    price: '₹0',
    period: '',
    description: 'Get started with basic habit tracking',
    color: 'border-gray-700',
    badge: null,
    cta: 'Current Plan',
    ctaStyle: 'bg-gray-800 text-gray-400 cursor-default',
    features: [
      'Up to 5 habits',
      'Basic streak tracking',
      'Simple reminders',
      'Basic analytics',
    ],
    locked: ['AI Coach', 'Advanced Analytics', 'AI Reports', 'Smart Goals'],
  },
  {
    name: 'Premium Monthly',
    price: '₹199',
    period: '/month',
    description: 'Full AI-powered performance coaching',
    color: 'border-violet-500',
    badge: 'Most Popular',
    badgeColor: 'from-violet-500 to-purple-600',
    cta: 'Start Premium',
    ctaStyle: 'bg-gradient-to-r from-violet-500 to-purple-600 text-white hover:opacity-90',
    features: [
      'Everything in Free',
      'Unlimited AI conversations',
      'All 20 Premium Features',
      'AI Daily Planner',
      'Smart Goal System',
      'Priority Support',
    ],
    locked: [],
  },
  {
    name: 'Premium Yearly',
    price: '₹1,499',
    period: '/year',
    description: 'Save ₹889 vs monthly — best value',
    color: 'border-green-500',
    badge: 'Best Value',
    badgeColor: 'from-green-500 to-emerald-600',
    cta: 'Save 37% Yearly',
    ctaStyle: 'bg-gradient-to-r from-green-500 to-emerald-600 text-white hover:opacity-90',
    features: [
      'Everything in Monthly',
      '2 months free',
      'Early access to Voice AI',
      'Exclusive Yearly Badge',
    ],
    locked: [],
  },
  {
    name: 'Student Plan',
    price: '₹99',
    period: '/month',
    description: 'Verified students get 50% off',
    color: 'border-blue-500',
    badge: 'Student',
    badgeColor: 'from-blue-500 to-cyan-600',
    cta: 'Verify & Subscribe',
    ctaStyle: 'bg-gradient-to-r from-blue-500 to-cyan-600 text-white hover:opacity-90',
    features: [
      'All Premium features',
      'Student discount 50%',
      'Study habit templates',
      'Focus session tools',
    ],
    locked: [],
  },
  {
    name: 'Lifetime',
    price: '₹4,999',
    period: ' one-time',
    description: '🚀 Launch offer — pay once, own forever',
    color: 'border-amber-500',
    badge: '🔥 Launch Offer',
    badgeColor: 'from-amber-500 to-orange-600',
    cta: 'Get Lifetime Access',
    ctaStyle: 'bg-gradient-to-r from-amber-500 to-orange-600 text-white hover:opacity-90',
    features: [
      'Everything, forever',
      'All future features included',
      'Lifetime Badge',
      'Founding Member status',
    ],
    locked: [],
  },
];

const freeVsPremium = [
  { label: 'Habit Tracking', free: true, premium: true },
  { label: 'Basic Streaks', free: true, premium: true },
  { label: 'Simple Reminders', free: true, premium: true },
  { label: 'AI Predicts Failures', free: false, premium: true },
  { label: 'AI Plans Your Day', free: false, premium: true },
  { label: 'AI Daily Coaching', free: false, premium: true },
  { label: 'Burnout Detection', free: false, premium: true },
  { label: 'AI Reports (PDF)', free: false, premium: true },
  { label: 'Smart Goals', free: false, premium: true },
  { label: 'Streak Intelligence', free: false, premium: true },
  { label: 'Premium Themes', free: false, premium: true },
  { label: 'Unlimited Everything', free: false, premium: true },
];

// ─── Sub-components ────────────────────────────────────────────────────────────

function FeatureCard({ feature }: { feature: typeof features[0] }) {
  const [expanded, setExpanded] = useState(false);
  const Icon = feature.icon;

  return (
    <div
      className={`relative rounded-2xl border ${feature.border} bg-gray-900/60 backdrop-blur-sm p-6 flex flex-col gap-4 hover:scale-[1.02] transition-all duration-300 hover:shadow-xl ${feature.glow} group`}
    >
      {/* Glow blob on hover */}
      <div className={`absolute inset-0 rounded-2xl bg-gradient-to-br ${feature.color} opacity-0 group-hover:opacity-5 transition-opacity duration-300 pointer-events-none`} />

      {/* Header */}
      <div className="flex items-start justify-between gap-3">
        <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${feature.color} flex items-center justify-center text-white shadow-lg flex-shrink-0`}>
          <Icon size={22} />
        </div>
        <span className={`text-xs font-semibold px-2 py-1 rounded-full ${feature.tagColor} border border-current/20`}>
          {feature.tag}
        </span>
      </div>

      <div>
        <h3 className="text-lg font-bold text-white mb-1">
          {feature.emoji} {feature.title}
        </h3>
        <p className="text-sm text-gray-400 leading-relaxed">{feature.description}</p>
      </div>

      {/* Bullets */}
      <ul className="space-y-2">
        {(expanded ? feature.bullets : feature.bullets.slice(0, 3)).map((b, i) => (
          <li key={i} className="flex items-start gap-2 text-sm text-gray-300">
            <CheckCircle size={14} className="text-green-400 mt-0.5 flex-shrink-0" />
            {b}
          </li>
        ))}
      </ul>

      {feature.bullets.length > 3 && (
        <button
          onClick={() => setExpanded(!expanded)}
          className="flex items-center gap-1 text-xs text-gray-500 hover:text-gray-300 transition-colors mt-auto"
        >
          {expanded ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
          {expanded ? 'Show less' : `+${feature.bullets.length - 3} more`}
        </button>
      )}

      {/* Example quote */}
      {feature.example && (
        <div className={`mt-2 p-3 rounded-xl bg-gradient-to-br ${feature.color} bg-opacity-10 border border-white/5 text-xs text-gray-300 italic leading-relaxed`}>
          💬 {feature.example}
        </div>
      )}
    </div>
  );
}

function PlanCard({ plan }: { plan: typeof plans[0] }) {
  const { user, updatePremiumStatus } = useAuthStore();
  const [loading, setLoading] = useState(false);
  const isPopular = plan.badge === 'Most Popular';

  const planKeyMap: Record<string, string> = {
    'Free': 'free',
    'Premium Monthly': 'monthly',
    'Premium Yearly': 'yearly',
    'Student Plan': 'student',
    'Lifetime': 'lifetime',
  };

  const planKey = planKeyMap[plan.name] || 'monthly';
  const isCurrentPlan = (user?.plan || 'free') === planKey;
  const isUserPremium = Boolean(user?.isPremium);

  const handleSubscribe = async () => {
    if (loading || isCurrentPlan) return;
    setLoading(true);
    try {
      if (planKey === 'free') {
        await updatePremiumStatus('free', false);
      } else {
        await updatePremiumStatus(planKey, true);
      }
    } catch {
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={`relative rounded-2xl border-2 ${plan.color} bg-gray-900/80 backdrop-blur-sm p-6 flex flex-col gap-4 ${isPopular ? 'scale-[1.03]' : ''} hover:scale-[1.02] transition-all duration-300`}>
      {plan.badge && (
        <div className={`absolute -top-3 left-1/2 -translate-x-1/2 px-4 py-1 rounded-full text-xs font-bold text-white bg-gradient-to-r ${plan.badgeColor} whitespace-nowrap`}>
          {plan.badge}
        </div>
      )}
      <div>
        <h3 className="text-lg font-bold text-white">{plan.name}</h3>
        <p className="text-xs text-gray-400 mt-1">{plan.description}</p>
      </div>
      <div className="flex items-end gap-1">
        <span className="text-4xl font-extrabold text-white">{plan.price}</span>
        <span className="text-gray-400 text-sm mb-1">{plan.period}</span>
      </div>
      <ul className="space-y-2 flex-1">
        {plan.features.map((f, i) => (
          <li key={i} className="flex items-center gap-2 text-sm text-gray-300">
            <CheckCircle size={14} className="text-green-400 flex-shrink-0" />
            {f}
          </li>
        ))}
        {plan.locked.map((f, i) => (
          <li key={i} className="flex items-center gap-2 text-sm text-gray-600">
            <Lock size={14} className="flex-shrink-0" />
            {f}
          </li>
        ))}
      </ul>
      <button
        onClick={handleSubscribe}
        disabled={loading || isCurrentPlan}
        className={`w-full py-3 rounded-xl font-semibold text-sm transition-all duration-200 ${
          isCurrentPlan
            ? 'bg-gray-800 text-green-400 border border-green-500/30 cursor-default'
            : plan.ctaStyle
        } disabled:opacity-60 flex items-center justify-center gap-2`}
      >
        {loading ? (
          <Loader2 size={16} className="animate-spin" />
        ) : isCurrentPlan ? (
          '✓ Active Plan'
        ) : (
          plan.cta
        )}
      </button>
    </div>
  );
}

// ─── Main Page ─────────────────────────────────────────────────────────────────

export default function PremiumPage() {
  return (
    <PageContainer>

      {/* ── Hero ── */}
      <div className="relative text-center max-w-4xl mx-auto mb-16 mt-6 px-4">
        {/* Glow background */}
        <div className="absolute inset-0 -z-10 pointer-events-none">
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[600px] h-[300px] bg-gradient-to-b from-violet-600/20 to-transparent rounded-full blur-3xl" />
        </div>

        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-gradient-to-r from-violet-500/20 to-green-500/20 border border-violet-500/30 text-sm font-semibold text-violet-300 mb-6">
          <Crown size={15} /> TrackAura Premium
        </div>

        <h1 className="text-4xl md:text-6xl font-extrabold tracking-tight mb-5 leading-tight">
          Unlock Your{' '}
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-violet-400 via-purple-400 to-green-400">
            Best Self
          </span>{' '}
          with AI
        </h1>

        <p className="text-lg text-gray-400 max-w-2xl mx-auto mb-8 leading-relaxed">
          Transform TrackAura from a habit tracker into a{' '}
          <span className="text-white font-semibold">personal AI performance coach</span> — with deep
          analytics, personalized planning, and 20 premium features that predict your success.
        </p>

        <div className="flex flex-wrap items-center justify-center gap-4">
          <button className="px-8 py-3.5 rounded-xl bg-gradient-to-r from-violet-500 to-green-500 text-white font-bold text-base hover:opacity-90 transition-opacity flex items-center gap-2 shadow-lg shadow-violet-500/25">
            <Rocket size={18} /> Upgrade Now
          </button>
          <Link href="/ask-ashh">
            <button className="px-8 py-3.5 rounded-xl border border-gray-700 text-gray-300 font-semibold text-base hover:border-gray-500 hover:text-white transition-all flex items-center gap-2">
              <MessageSquare size={18} /> Try AsHH Free
            </button>
          </Link>
        </div>

        {/* Social proof */}
        <div className="mt-8 flex items-center justify-center gap-6 text-sm text-gray-500">
          <span className="flex items-center gap-1.5"><Star size={14} className="text-amber-400" /> 4.9/5 rating</span>
          <span className="flex items-center gap-1.5"><Users size={14} className="text-green-400" /> 10k+ users</span>
          <span className="flex items-center gap-1.5"><ShieldCheck size={14} className="text-blue-400" /> Cancel anytime</span>
        </div>
      </div>

      {/* ── Free vs Premium comparison ── */}
      <div className="max-w-3xl mx-auto mb-16 px-4">
        <h2 className="text-2xl font-bold text-center mb-2 text-white">Free vs Premium</h2>
        <p className="text-center text-gray-500 text-sm mb-8">
          Premium doesn't just add features — it adds <span className="text-white">better outcomes</span>.
        </p>
        <div className="rounded-2xl border border-gray-800 overflow-hidden">
          <div className="grid grid-cols-3 bg-gray-900 px-6 py-3 text-xs font-bold text-gray-400 uppercase tracking-wider">
            <span>Feature</span>
            <span className="text-center">Free</span>
            <span className="text-center text-violet-400">Premium</span>
          </div>
          {freeVsPremium.map((row, i) => (
            <div
              key={i}
              className={`grid grid-cols-3 px-6 py-3.5 items-center ${i % 2 === 0 ? 'bg-gray-900/40' : 'bg-transparent'} border-t border-gray-800/50`}
            >
              <span className="text-sm text-gray-300">{row.label}</span>
              <span className="text-center">
                {row.free
                  ? <CheckCircle size={16} className="text-green-400 mx-auto" />
                  : <span className="text-gray-700 text-xs mx-auto block text-center">—</span>}
              </span>
              <span className="text-center">
                {row.premium
                  ? <CheckCircle size={16} className="text-violet-400 mx-auto" />
                  : <span className="text-gray-700 text-xs">—</span>}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* ── 20 Features Grid ── */}
      <div className="mb-16 px-4">
        <div className="text-center mb-10">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-green-500/10 border border-green-500/20 text-green-400 text-sm font-semibold mb-3">
            <Sparkles size={14} /> 20 Premium Features
          </div>
          <h2 className="text-3xl font-bold text-white">Everything You Get</h2>
          <p className="text-gray-400 mt-2">Click any feature to learn more</p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {features.map(f => <FeatureCard key={f.id} feature={f} />)}
        </div>
      </div>

      {/* ── AI Coach Spotlight ── */}
      <div className="max-w-5xl mx-auto mb-16 px-4">
        <div className="relative rounded-3xl overflow-hidden border border-violet-500/30 bg-gradient-to-br from-gray-900 to-gray-950">
          <div className="absolute inset-0 bg-gradient-to-br from-violet-600/10 to-green-600/5 pointer-events-none" />
          <div className="absolute top-0 right-0 w-72 h-72 bg-violet-500/10 rounded-full blur-3xl pointer-events-none" />
          <div className="relative p-8 md:p-12 flex flex-col md:flex-row gap-8 items-center">
            <div className="flex-1">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-violet-500/20 text-violet-300 text-xs font-bold mb-4 border border-violet-500/30">
                <Brain size={12} /> AsHH AI Pro Coach
              </div>
              <h2 className="text-3xl font-extrabold text-white mb-4 leading-tight">
                Your AI coach that<br />
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-violet-400 to-green-400">
                  adapts to you daily
                </span>
              </h2>
              <p className="text-gray-400 leading-relaxed mb-6">
                AsHH doesn't just track — it understands your behavior, predicts failures before
                they happen, builds recovery plans after streak breaks, and coaches you every
                single morning with a personalized plan.
              </p>
              <div className="flex flex-wrap gap-3">
                {['Unlimited Chats', 'Daily Coaching', 'Behavior Analysis', 'Recovery Plans'].map(tag => (
                  <span key={tag} className="px-3 py-1 rounded-full bg-white/5 border border-white/10 text-xs text-gray-300">
                    {tag}
                  </span>
                ))}
              </div>
            </div>
            {/* Mock chat UI */}
            <div className="flex-shrink-0 w-full md:w-80 space-y-3">
              {[
                { role: 'ai', msg: 'Good morning! Your energy is usually highest at 9 AM. I\'ve scheduled your coding session then. 🚀' },
                { role: 'user', msg: 'What if I skip the gym today?' },
                { role: 'ai', msg: 'Skipping now puts your 28-day streak at risk. Try a 10-min walk instead — it counts! 🔥' },
              ].map((m, i) => (
                <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                  <div className={`max-w-[85%] px-4 py-2.5 rounded-2xl text-sm leading-relaxed ${
                    m.role === 'ai'
                      ? 'bg-gray-800 text-gray-200 rounded-tl-none'
                      : 'bg-gradient-to-r from-violet-500 to-purple-600 text-white rounded-tr-none'
                  }`}>
                    {m.msg}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* ── Pricing ── */}
      <div className="mb-16 px-4">
        <div className="text-center mb-10">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/10 border border-amber-500/20 text-amber-400 text-sm font-semibold mb-3">
            <Zap size={14} /> Simple Pricing
          </div>
          <h2 className="text-3xl font-bold text-white">Choose Your Plan</h2>
          <p className="text-gray-400 mt-2">All premium plans include all 20 features. Cancel anytime.</p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-6 max-w-7xl mx-auto items-start">
          {plans.map(p => <PlanCard key={p.name} plan={p} />)}
        </div>
        <p className="text-center text-xs text-gray-600 mt-6">
          🔒 Secure payment · Cancel anytime · 7-day free trial on Monthly & Yearly
        </p>
      </div>

      {/* ── Final CTA ── */}
      <div className="max-w-2xl mx-auto text-center mb-16 px-4">
        <div className="relative rounded-3xl bg-gradient-to-br from-violet-900/40 to-green-900/20 border border-violet-500/20 p-10">
          <div className="absolute inset-0 bg-gradient-to-br from-violet-600/5 to-green-600/5 rounded-3xl pointer-events-none" />
          <Crown size={40} className="text-amber-400 mx-auto mb-4" />
          <h2 className="text-3xl font-extrabold text-white mb-3">
            Start Your Premium Journey
          </h2>
          <p className="text-gray-400 mb-8 leading-relaxed">
            Join thousands of high-performers who use TrackAura Premium to build
            life-changing habits with AI coaching.
          </p>
          <button className="px-10 py-4 rounded-xl bg-gradient-to-r from-violet-500 to-green-500 text-white font-bold text-base hover:opacity-90 transition-opacity shadow-xl shadow-violet-500/25 flex items-center gap-2 mx-auto">
            <Unlock size={18} /> Unlock Premium — Start Free Trial
          </button>
          <p className="text-xs text-gray-600 mt-4">No credit card required for trial</p>
        </div>
      </div>

    </PageContainer>
  );
}
