'use client';

import React, { useEffect } from 'react';
import { PageContainer } from '../../components/layout/PageContainer';
import { useAIStore } from '../../store/aiStore';
import { 
  Sparkles, BrainCircuit, Target, Activity, CalendarDays, 
  TrendingUp, Award, Clock, AlertTriangle, ShieldCheck,
  MessageSquare, Zap, ArrowRight, CheckCircle
} from 'lucide-react';
import { Card, CardContent } from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import { FireLoader } from '../../components/common/FireLoader';
import Link from 'next/link';

export default function PremiumPage() {
  const { insights, isLoading, error, fetchInsights } = useAIStore();

  useEffect(() => {
    fetchInsights();
  }, [fetchInsights]);

  if (isLoading || !insights) {
    return (
      <PageContainer>
        <div className="min-h-[80vh] flex flex-col items-center justify-center gap-4">
          <FireLoader size="lg" text="AI is analyzing your habits..." />
        </div>
      </PageContainer>
    );
  }

  if (error) {
    return (
      <PageContainer>
        <div className="flex flex-col items-center justify-center min-h-[50vh] text-center max-w-md mx-auto">
          <AlertTriangle className="w-16 h-16 text-red-500 mb-4" />
          <h2 className="text-2xl font-bold mb-2">Analysis Failed</h2>
          <p className="text-gray-500 mb-6">{error}</p>
          <Button onClick={fetchInsights}>Try Again</Button>
        </div>
      </PageContainer>
    );
  }

  return (
    <PageContainer>
      {/* Header Section */}
      <div className="text-center max-w-3xl mx-auto mb-12 mt-6">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-purple-500/10 text-purple-600 dark:text-purple-400 text-sm font-semibold mb-6 border border-purple-500/20">
          <Sparkles size={16} /> TrackAura Premium
        </div>
        <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight mb-4">
          Unlock <span className="text-transparent bg-clip-text bg-gradient-to-r from-purple-600 to-green-500">AI Insights</span>
        </h1>
        <p className="text-lg text-gray-600 dark:text-gray-400">
          Move beyond simple tracking. Let our powerful AI analyze your behavior, predict drop-offs, and optimize your routine.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-12">
        {/* Main Score Card */}
        <Card className="lg:col-span-1 overflow-hidden relative group bg-gradient-to-br from-gray-900 to-gray-800 text-white rounded-3xl border-0 shadow-2xl">
          <div className="absolute inset-0 bg-gradient-to-br from-purple-500/20 to-green-500/20 opacity-0 group-hover:opacity-100 transition-opacity"></div>
          <CardContent className="p-8 flex flex-col items-center justify-center h-full relative z-10">
            <h3 className="text-lg font-medium text-gray-300 mb-6 flex items-center gap-2">
              <Activity size={20} className="text-green-400" /> Discipline Score
            </h3>
            
            <div className="relative w-48 h-48 flex items-center justify-center">
              <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
                <circle cx="50" cy="50" r="45" fill="none" stroke="rgba(255,255,255,0.1)" strokeWidth="10" />
                <circle 
                  cx="50" cy="50" r="45" fill="none" stroke="url(#gradient)" strokeWidth="10"
                  strokeDasharray={`${insights.consistencyScore * 2.82} 282`}
                  strokeLinecap="round"
                  className="transition-all duration-1000 ease-out"
                />
                <defs>
                  <linearGradient id="gradient" x1="0%" y1="0%" x2="100%" y2="0%">
                    <stop offset="0%" stopColor="#8B5CF6" />
                    <stop offset="100%" stopColor="#3B82F6" />
                  </linearGradient>
                </defs>
              </svg>
              <div className="absolute flex flex-col items-center justify-center">
                <span className="text-5xl font-bold">{insights.consistencyScore}</span>
                <span className="text-sm text-gray-400 mt-1">out of 100</span>
              </div>
            </div>
            
            <p className="mt-8 text-center text-sm text-gray-300">Powered by AI Behavior Analysis</p>
          </CardContent>
        </Card>

        {/* Smart Analysis & Predictions */}
        <div className="lg:col-span-2 flex flex-col gap-6">
          <Card className="border border-purple-100 dark:border-purple-900/50 shadow-md">
            <CardContent className="p-6">
              <div className="flex items-center gap-3 mb-4 text-purple-600 dark:text-purple-400">
                <BrainCircuit size={24} />
                <h2 className="text-xl font-bold text-gray-900 dark:text-white">Smart Habit Analysis</h2>
              </div>
              <ul className="space-y-3">
                {insights.smartHabitAnalysis.map((analysis, i) => (
                  <li key={i} className="flex gap-3 items-start">
                    <span className="w-6 h-6 rounded-full bg-purple-100 dark:bg-purple-900/50 text-purple-600 dark:text-purple-400 flex items-center justify-center text-xs shrink-0 mt-0.5">
                      <CheckCircle size={14} />
                    </span>
                    <span className="text-gray-700 dark:text-gray-300 leading-relaxed">{analysis}</span>
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card className="border border-orange-100 dark:border-orange-900/50 shadow-sm bg-orange-50/50 dark:bg-orange-950/20">
              <CardContent className="p-5">
                <div className="flex items-center gap-2 mb-3 text-orange-600 dark:text-orange-400">
                  <Zap size={20} />
                  <h3 className="font-bold text-gray-900 dark:text-white">Predictive Insights</h3>
                </div>
                {insights.predictiveInsights.map((insight, i) => (
                  <p key={i} className="text-sm text-gray-700 dark:text-gray-300 mb-2 last:mb-0">
                    &bull; {insight}
                  </p>
                ))}
              </CardContent>
            </Card>

            <Card className="border border-green-100 dark:border-green-900/50 shadow-sm bg-green-50/50 dark:bg-green-950/20">
              <CardContent className="p-5">
                <div className="flex items-center gap-2 mb-3 text-green-600 dark:text-green-400">
                  <Target size={20} />
                  <h3 className="font-bold text-gray-900 dark:text-white">Goal Optimization</h3>
                </div>
                {insights.goalOptimization.map((opt, i) => (
                  <p key={i} className="text-sm text-gray-700 dark:text-gray-300 mb-2 last:mb-0">
                    &bull; {opt}
                  </p>
                ))}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
        {/* Weekly Report */}
        <Card className="shadow-sm hover:shadow-md transition-shadow">
          <CardContent className="p-6">
            <div className="w-10 h-10 rounded-lg bg-indigo-100 dark:bg-indigo-900/50 flex items-center justify-center text-indigo-600 dark:text-indigo-400 mb-4">
              <CalendarDays size={20} />
            </div>
            <h3 className="font-bold text-lg mb-2">Smart Weekly Report</h3>
            <p className="text-gray-600 dark:text-gray-400 text-sm leading-relaxed">
              {insights.weeklyReport}
            </p>
          </CardContent>
        </Card>

        {/* Personalized Suggestions */}
        <Card className="shadow-sm hover:shadow-md transition-shadow">
          <CardContent className="p-6">
            <div className="w-10 h-10 rounded-lg bg-emerald-100 dark:bg-emerald-900/50 flex items-center justify-center text-emerald-600 dark:text-emerald-400 mb-4">
              <TrendingUp size={20} />
            </div>
            <h3 className="font-bold text-lg mb-2">AI Suggestions</h3>
            <ul className="space-y-2">
              {insights.personalizedSuggestions.map((s, i) => (
                <li key={i} className="text-sm text-gray-600 dark:text-gray-400 flex items-start gap-2">
                  <ArrowRight size={14} className="mt-1 shrink-0 text-emerald-500" />
                  <span>{s}</span>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>

        {/* Habit Ranking */}
        <Card className="shadow-sm hover:shadow-md transition-shadow">
          <CardContent className="p-6">
            <div className="w-10 h-10 rounded-lg bg-amber-100 dark:bg-amber-900/50 flex items-center justify-center text-amber-600 dark:text-amber-400 mb-4">
              <Award size={20} />
            </div>
            <h3 className="font-bold text-lg mb-4">Performance Ranking</h3>
            <div className="space-y-3">
              <div className="flex justify-between items-center text-sm border-b border-gray-100 dark:border-gray-800 pb-2">
                <span className="text-gray-500">🏆 Best Habit</span>
                <span className="font-semibold">{insights.habitPerformanceRanking.best}</span>
              </div>
              <div className="flex justify-between items-center text-sm border-b border-gray-100 dark:border-gray-800 pb-2">
                <span className="text-gray-500">📉 Worst Habit</span>
                <span className="font-semibold">{insights.habitPerformanceRanking.worst}</span>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Smart Reminders */}
        <Card className="shadow-sm hover:shadow-md transition-shadow">
          <CardContent className="p-6">
            <div className="w-10 h-10 rounded-lg bg-pink-100 dark:bg-pink-900/50 flex items-center justify-center text-pink-600 dark:text-pink-400 mb-4">
              <Clock size={20} />
            </div>
            <h3 className="font-bold text-lg mb-2">Reminder Optimization</h3>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              {insights.smartReminderOptimization[0]}
            </p>
          </CardContent>
        </Card>

        {/* Burnout Detection (Unique feature) */}
        {insights.burnoutDetection ? (
          <Card className="shadow-sm bg-red-50 dark:bg-red-950/20 border border-red-200 dark:border-red-900/50 lg:col-span-2">
            <CardContent className="p-6 flex gap-4 items-start">
              <div className="w-12 h-12 rounded-full bg-red-100 dark:bg-red-900/50 flex items-center justify-center text-red-600 dark:text-red-400 shrink-0">
                <AlertTriangle size={24} />
              </div>
              <div>
                <h3 className="font-bold text-lg text-red-900 dark:text-red-300 mb-2">Burnout Detected 🔥</h3>
                <p className="text-red-800 dark:text-red-400 text-sm leading-relaxed">
                  {insights.burnoutDetection}
                </p>
              </div>
            </CardContent>
          </Card>
        ) : (
          <Card className="shadow-sm bg-green-50 dark:bg-green-950/20 border border-green-200 dark:border-green-900/50 lg:col-span-2">
            <CardContent className="p-6 flex gap-4 items-start">
              <div className="w-12 h-12 rounded-full bg-green-100 dark:bg-green-900/50 flex items-center justify-center text-green-600 dark:text-green-400 shrink-0">
                <ShieldCheck size={24} />
              </div>
              <div>
                <h3 className="font-bold text-lg text-green-900 dark:text-green-300 mb-2">Healthy Workload</h3>
                <p className="text-green-800 dark:text-green-400 text-sm leading-relaxed">
                  You are maintaining a healthy balance of habits without signs of burnout!
                </p>
              </div>
            </CardContent>
          </Card>
        )}
      </div>

      {/* Live AI Chat Assistant Link */}
      <Card className="mb-16 border-0 shadow-xl bg-white dark:bg-gray-800 overflow-hidden relative group">
        <div className="absolute top-0 w-full h-1 bg-gradient-to-r from-purple-500 to-green-500"></div>
        <CardContent className="p-0 flex flex-col md:flex-row">
          <div className="p-8 md:w-1/2 flex flex-col justify-center">
            <MessageSquare size={32} className="text-purple-500 mb-4 group-hover:scale-110 transition-transform" />
            <h2 className="text-2xl font-bold mb-3">Ask AsHH Chat</h2>
            <p className="text-gray-600 dark:text-gray-400 mb-6">
              Chat directly with your AI coach. Ask things like:
            </p>
            <div className="space-y-3 mb-6">
              <div className="bg-gray-50 dark:bg-gray-900 p-3 rounded-lg text-sm text-gray-700 dark:text-gray-300 shadow-inner">
                "Why am I not consistent with my gym habit?"
              </div>
              <div className="bg-gray-50 dark:bg-gray-900 p-3 rounded-lg text-sm text-gray-700 dark:text-gray-300 shadow-inner">
                "Suggest a better routine for the mornings."
              </div>
            </div>
            <Link href="/ask-ashh" className="inline-block">
              <Button className="w-full sm:w-auto gap-2 bg-gradient-to-r from-purple-500 to-green-500 hover:opacity-90 border-0">
                <Sparkles size={16} /> Start Chatting Now
              </Button>
            </Link>
          </div>
          <div className="md:w-1/2 bg-gray-50 dark:bg-gray-900 p-8 flex flex-col justify-center relative overflow-hidden border-l border-gray-100 dark:border-gray-800">
            {/* Mock chat bubbles for visual flair */}
            <div className="bg-gradient-to-br from-[#7B61FF] to-[#3B82F6] text-white p-3 rounded-2xl rounded-tr-none self-end max-w-[80%] mb-4 text-sm shadow-sm relative z-10">
              I've noticed your reading habit drops on weekends. Want to try a 5-minute version to keep the streak?
            </div>
            <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-800 dark:text-gray-200 p-3 rounded-2xl rounded-tl-none self-start max-w-[80%] text-sm shadow-sm relative z-10">
              That's a great idea, AsHH. Send me a reminder.
            </div>
            {/* Decorative background elements */}
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 bg-purple-500/5 rounded-full blur-3xl" />
            <div className="absolute bottom-[-10%] right-[-10%] w-32 h-32 bg-green-500/10 rounded-full blur-2xl" />
          </div>
        </CardContent>
      </Card>

      {/* Pricing Section */}
      <div className="max-w-4xl mx-auto text-center mb-16">
        <h2 className="text-3xl font-bold mb-8">Upgrade to Premium</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-2xl mx-auto">
          <Card className="border-2 border-transparent hover:border-purple-200 dark:hover:border-purple-800 transition-colors">
            <CardContent className="p-8">
              <h3 className="text-xl font-bold mb-2">Monthly</h3>
              <div className="text-4xl font-extrabold mb-4">₹99<span className="text-lg text-gray-500 font-normal">/mo</span></div>
              <Button className="w-full bg-gray-900 dark:bg-gray-100 text-white dark:text-gray-900 hover:opacity-90">Choose Monthly</Button>
            </CardContent>
          </Card>
          <Card className="border-2 border-purple-500 shadow-xl shadow-purple-500/10 relative transform md:-translate-y-4">
            <div className="absolute top-0 left-1/2 transform -translate-x-1/2 -translate-y-1/2 bg-gradient-to-r from-purple-500 to-green-500 text-white px-4 py-1 rounded-full text-xs font-bold uppercase tracking-wider">
              Best Value
            </div>
            <CardContent className="p-8">
              <h3 className="text-xl font-bold mb-2">Yearly</h3>
              <div className="text-4xl font-extrabold mb-4">₹999<span className="text-lg text-gray-500 font-normal">/yr</span></div>
              <p className="text-sm text-purple-600 dark:text-purple-400 mb-6 font-medium">Save ~15% annually</p>
              <Button className="w-full bg-gradient-to-r from-purple-500 to-green-500 hover:opacity-90 text-white border-0">Choose Yearly</Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </PageContainer>
  );
}
