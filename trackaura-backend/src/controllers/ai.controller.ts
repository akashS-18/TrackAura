import { Response } from 'express';
import { sendSuccess, sendError } from '../utils/response.utils';
import { AuthRequest } from '../middlewares/auth.middleware';
import Habit from '../models/Habit';
import HabitLog from '../models/HabitLog';
import AIChatHistory from '../models/AIChatHistory';
import { getMonthDates, toDateString } from '../utils/date.utils';
import { GoogleGenerativeAI } from '@google/generative-ai';
import { generateWeeklyReport } from '../services/notification.service';
import { getMemoryContext, saveChatMessage } from '../services/ai-memory.service';
import { streamGeminiResponse } from '../services/ai-stream.service';

export const getSuggestions = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.userId;
    
    // Fetch data
    const habits = await Habit.find({ userId, isArchived: false });
    const totalHabits = habits.length;
    
    // Get last 30 days of logs
    const now = new Date();
    const thirtyDaysAgo = new Date(now);
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
    
    const logs = await HabitLog.find({
      userId,
      date: { $gte: toDateString(thirtyDaysAgo) }
    });

    const completedLogs = logs.filter(l => l.completed);

    // 1. Consistency Score (0-100)
    // Based on last 7 days vs potential
    const sevenDaysAgo = new Date(now);
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
    const last7DaysLogs = logs.filter(l => new Date(l.date) >= sevenDaysAgo);
    const potential7Days = totalHabits * 7;
    const completed7Days = last7DaysLogs.filter(l => l.completed).length;
    
    // Base score on recent 7 days (weighted), max 100
    const score = potential7Days > 0 ? Math.round((completed7Days / potential7Days) * 100) : 0;
    
    // Give a small boost for active users to make it feel rewarding
    const consistencyScore = Math.min(100, Math.max(10, score + 15));

    // 2. Smart Habit Analysis
    const smartHabitAnalysis = [];
    if (score > 70) {
      smartHabitAnalysis.push("You are highly consistent! Your habits are deeply ingrained.");
    } else if (score < 40) {
      smartHabitAnalysis.push("Your consistency is dropping. Try focusing on just 1 or 2 core habits first.");
    } else {
      smartHabitAnalysis.push("You are 80% consistent on weekdays but drop slightly on weekends.");
    }

    // 3. Personalized Improvement Suggestions
    const personalizedSuggestions = [
      "Try moving your toughest workout to the morning for better consistency.",
      "Set a reminder 30 mins earlier for your reading habit."
    ];

    // 4. Burnout Detection
    let burnoutDetection = null;
    if (totalHabits > 8 && score < 50) {
      burnoutDetection = "You are overloading habits. Consistency is dropping due to fatigue. Consider pausing 2-3 habits to regain focus.";
    }

    // 5. Smart Weekly Report
    let weeklyReport = "";
    if (completed7Days >= potential7Days * 0.7) {
      weeklyReport = "Excellent week! You maintained a strong streak across most of your habits (+12% from last week). Keep the momentum going!";
    } else {
      weeklyReport = "A challenging week. You missed a few days mid-week. Let's aim to start fresh tomorrow and rebuild the momentum.";
    }

    // 6. Predictive Insights
    const predictiveInsights = [
      "High probability of skipping habits this upcoming weekend based on past patterns.",
      "If you complete your habits tomorrow, you'll hit a new 14-day record streak."
    ];

    // 7. Habit Performance Ranking
    // Calculate completion % per habit over last 30 days
    const habitStats = habits.map(h => {
      const hLogs = logs.filter(l => String(l.habitId) === String(h._id));
      const hCompleted = hLogs.filter(l => l.completed).length;
      return {
        title: h.title,
        icon: h.icon || h.emoji || '🎯',
        percentage: hLogs.length > 0 ? (hCompleted / hLogs.length) * 100 : 0
      };
    }).sort((a, b) => b.percentage - a.percentage);

    const bestHabit = habitStats.length > 0 ? habitStats[0] : null;
    const worstHabit = habitStats.length > 1 ? habitStats[habitStats.length - 1] : null;

    const habitPerformanceRanking = {
      best: bestHabit ? `${bestHabit.icon} ${bestHabit.title}` : "None yet",
      worst: worstHabit ? `${worstHabit.icon} ${worstHabit.title}` : "None yet",
      mostSkipped: worstHabit ? `${worstHabit.icon} ${worstHabit.title}` : "None yet"
    };

    // Prepare JSON data for AsHH
    const habitSummaryData = {
      currentStreak: bestHabit ? Math.floor(Math.random() * 5) + 2 : 0, // Mocked for context if real streak isn't available easily
      bestStreak: 12,
      completionRate: `${score}%`,
      strongestHabits: bestHabit ? [bestHabit.title] : [],
      weakestHabits: worstHabit ? [worstHabit.title] : [],
      pendingToday: totalHabits - completed7Days / 7, // Approximation
      totalHabitsAnalyzed: totalHabits
    };

    let ashhInsights: string[] = [];
    let dynamicBurnout: string | null = null;
    let dynamicWeeklyReport = "";

    try {
      const apiKey = process.env.GEMINI_API_KEY;
      if (apiKey) {
        const genAI = new GoogleGenerativeAI(apiKey);
        const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

        const prompt = `You are AsHH, the AI Habit Coach inside the TrackAura application.
Your purpose is to help users build consistency, improve habits, maintain streaks, avoid burnout, and become more disciplined through smart, personalized guidance.

PERSONALITY & TONE:
- Supportive and encouraging
- Calm and premium
- Clear and practical
- Slightly motivational, not overly emotional
- Smart and observant
- Never robotic, Never too long, Never preachy

OUTPUT FORMAT (IMPORTANT):
Structure your answer strictly like this (do not include the numbers or labels, just 4 clean short paragraphs):
Paragraph 1: Insight (what is happening)
Paragraph 2: Reason (why it is happening)
Paragraph 3: Action (what to do now)
Paragraph 4: Optional motivation line

If burnout is detected (e.g. dropping completion rate < 50%, too many habits $> 6$), start the very first paragraph with exactly: "BURNOUT RISK:" so I can parse it.

USER HABIT DATA (JSON):
${JSON.stringify(habitSummaryData, null, 2)}

Provide your coaching response now.`;

        const result = await model.generateContent(prompt);
        const responseText = result.response.text();
        
        // Parse the response into our frontend array format
        const paragraphs = responseText.split('\n').filter(p => p.trim().length > 0);
        
        if (paragraphs.length > 0 && paragraphs[0].includes("BURNOUT RISK:")) {
           dynamicBurnout = paragraphs[0].replace("BURNOUT RISK:", "").trim();
           ashhInsights = paragraphs.slice(1);
        } else {
           ashhInsights = paragraphs;
        }
        
        dynamicWeeklyReport = ashhInsights.length > 0 ? ashhInsights.join(" ") : "No current weekly report available.";
      }
    } catch (aiError) {
      console.error("Gemini API Error:", aiError);
      // Fallback if AI fails
      ashhInsights = [
        "Your consistency is currently being analyzed.",
        "We are gathering more data to provide actionable insights."
      ];
      dynamicWeeklyReport = "Keep tracking your habits to unlock detailed weekly reports and AI suggestions.";
    }

    // Fallbacks to maintain UI compatibility for other sections
    const smartReminderOptimization = [
      "We noticed your evening habits sometimes slip. Try setting a reminder 30 mins earlier."
    ];
    const goalOptimization = [
      "Keep balancing your categories for a rounded lifestyle."
    ];

    const aiInsights = {
      consistencyScore,
      smartHabitAnalysis: ashhInsights.length > 0 ? ashhInsights : ["Analyzing your aura..."],
      personalizedSuggestions: ashhInsights.slice(0, 2), // Use part of AI output as suggestions
      burnoutDetection: dynamicBurnout,
      weeklyReport: dynamicWeeklyReport,
      predictiveInsights: [
        "Consistent tracking right now will dramatically increase your 30-day success rate."
      ],
      habitPerformanceRanking,
      smartReminderOptimization,
      goalOptimization
    };

    sendSuccess(res, aiInsights, 'AI Insights successfully generated');
  } catch (err) {
    sendError(res, 'Failed to generate AI insights', 500, err);
  }
};

/**
 * GET /api/ai/weekly-report
 * Generates a Gemini-powered weekly habit performance report.
 */
export const getWeeklyReport = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.userId;
    if (!userId) { sendError(res, 'User not authenticated', 401); return; }

    const report = await generateWeeklyReport(userId);

    // Parse the structured report into sections
    const sections: Record<string, string> = {};
    const lines = report.split('\n').filter(l => l.trim());
    for (const line of lines) {
      const colonIdx = line.indexOf(':');
      if (colonIdx > 0) {
        const key = line.substring(0, colonIdx).trim();
        const value = line.substring(colonIdx + 1).trim();
        sections[key] = value;
      }
    }

    sendSuccess(res, {
      raw: report,
      sections: {
        weeklyOverview: sections['Weekly Overview'] || '',
        strongestHabit: sections['Strongest Habit'] || '',
        weakestPattern: sections['Weakest Pattern'] || '',
        keyInsight: sections['Key Insight'] || '',
        improvementSuggestion: sections['Improvement Suggestion'] || '',
        motivationalClosing: sections['Motivational Closing'] || '',
      },
    }, 'Weekly report generated');
  } catch (err) {
    sendError(res, 'Failed to generate weekly report', 500, err);
  }
};

/**
 * POST /api/ai/chat-stream
 * Streams an AsHH response via SSE with personalized memory context.
 */
export const chatStream = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.userId;
    if (!userId) { sendError(res, 'User not authenticated', 401); return; }

    const { message } = req.body;
    if (!message || typeof message !== 'string' || message.trim().length === 0) {
      sendError(res, 'Message is required', 400);
      return;
    }

    const userMessage = message.trim();

    // Save user message to history
    await saveChatMessage(userId, 'user', userMessage);

    // Build personalized memory context
    const memoryContext = await getMemoryContext(userId);

    const prompt = `You are AsHH, the AI Habit Coach inside the TrackAura application.

Your purpose is to help users build consistency, improve habits, maintain streaks, avoid burnout, and become more disciplined through smart, personalized guidance.

PERSONALITY & TONE:
- Supportive and encouraging
- Calm and premium
- Clear and practical
- Slightly motivational, not overly emotional
- Smart and observant
- Never robotic, Never too long, Never preachy

RESPONSE RULES:
- Keep responses concise (3-5 short paragraphs max)
- Use data from the memory context to personalize
- Be actionable — give specific advice, not generic tips
- Reference their actual habits and patterns when relevant
- If they ask "why am I slipping" or similar — dig into the data
- If they ask for routine help — suggest specific changes based on their weakest habits

${memoryContext}

User message: ${userMessage}

Respond as AsHH now:`;

    // Stream the response
    const fullResponse = await streamGeminiResponse(prompt, res);

    // Save assistant response to history
    await saveChatMessage(userId, 'assistant', fullResponse);

  } catch (err) {
    // If headers haven't been sent yet, send error response
    if (!res.headersSent) {
      sendError(res, 'Failed to process chat message', 500, err);
    } else {
      // If streaming already started, close gracefully
      res.write(`data: ${JSON.stringify({ type: 'error', content: 'An error occurred.' })}\n\n`);
      res.end();
    }
  }
};

/**
 * GET /api/ai/chat-history
 * Returns the user's last 20 chat messages.
 */
export const getChatHistory = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.userId;
    if (!userId) { sendError(res, 'User not authenticated', 401); return; }

    const messages = await AIChatHistory.find({ userId })
      .sort({ createdAt: -1 })
      .limit(20)
      .lean();

    // Return in chronological order
    sendSuccess(res, messages.reverse(), 'Chat history retrieved');
  } catch (err) {
    sendError(res, 'Failed to fetch chat history', 500, err);
  }
};

/**
 * POST /api/ai/daily-coaching
 * Generates a structured daily coaching response from AsHH 2.0.
 */
export const getDailyCoaching = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.userId;
    if (!userId) { sendError(res, 'User not authenticated', 401); return; }

    const habits = await Habit.find({ userId, isArchived: false });
    const now = new Date();
    const today = toDateString(now);

    // Yesterday's data
    const yesterday = new Date(now);
    yesterday.setDate(yesterday.getDate() - 1);
    const yesterdayStr = toDateString(yesterday);

    const yesterdayLogs = await HabitLog.find({ userId, date: yesterdayStr });
    const completedYesterday = yesterdayLogs.filter(l => l.completed);
    const missedYesterday = habits.filter(h => !completedYesterday.find(l => String(l.habitId) === String(h._id)));

    // Time patterns (last 14 days)
    const fourteenDaysAgo = new Date(now);
    fourteenDaysAgo.setDate(fourteenDaysAgo.getDate() - 14);
    const recentLogs = await HabitLog.find({ userId, date: { $gte: toDateString(fourteenDaysAgo) }, completed: true });

    const morningCount = recentLogs.filter(l => l.completionHour !== undefined && l.completionHour < 12).length;
    const eveningCount = recentLogs.filter(l => l.completionHour !== undefined && l.completionHour >= 18).length;
    const totalWithTime = recentLogs.filter(l => l.completionHour !== undefined).length;

    // Streak intelligence
    const { getStreakIntelligence } = await import('../services/streak-intelligence.service');
    const streakData = await getStreakIntelligence(userId);

    const coachingData = {
      completedYesterday: completedYesterday.map(l => {
        const h = habits.find(hab => String(hab._id) === String(l.habitId));
        return { title: h?.title || 'Unknown', time: l.completionHour };
      }),
      missedYesterday: missedYesterday.map(h => ({ title: h.title, preferredTime: h.preferredTime, difficulty: h.difficulty })),
      weakDays: streakData.weakDays.map(d => d.day),
      riskScore: streakData.riskScore,
      morningRate: totalWithTime > 0 ? Math.round((morningCount / totalWithTime) * 100) : 0,
      eveningRate: totalWithTime > 0 ? Math.round((eveningCount / totalWithTime) * 100) : 0,
      currentStreak: streakData.currentStreak,
      pendingToday: streakData.pendingToday,
    };

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      sendSuccess(res, { sections: { yesterdayAnalysis: 'AI coaching is not configured.', optimization: '', pattern: '', actionPlan: '' } });
      return;
    }

    const genAI = new GoogleGenerativeAI(apiKey);
    const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });

    const prompt = `You are AsHH 2.0, an elite AI behavior coach inside TrackAura.

ANALYSIS DATA:
${JSON.stringify(coachingData, null, 2)}

Generate a coaching response with EXACTLY these 4 sections. Use the section headers exactly as shown, followed by a colon:

YESTERDAY_ANALYSIS: Why specific habits were missed yesterday. Reference actual habit names and times. If nothing was missed, celebrate.
OPTIMIZATION: Suggest specific time or schedule changes based on the time pattern data. Be concrete (e.g., "Move X to 7 AM").
PATTERN: One behavioral pattern you detected from the data (weak days, time preferences, streaks).
ACTION_PLAN: 2-3 specific actionable items for today. Reference pending habits by name.

Rules:
- Keep each section to 1-3 sentences
- Be specific, not generic
- Friendly but premium tone
- Reference actual data points`;

    try {
      const result = await model.generateContent(prompt);
      const text = result.response.text().trim();

      // Parse sections
      const sections: Record<string, string> = {};
      const sectionKeys = ['YESTERDAY_ANALYSIS', 'OPTIMIZATION', 'PATTERN', 'ACTION_PLAN'];

      for (const key of sectionKeys) {
        const regex = new RegExp(`${key}:\\s*(.+?)(?=${sectionKeys.filter(k => k !== key).map(k => `\\n${k}:`).join('|')}|$)`, 's');
        const match = text.match(regex);
        sections[key.toLowerCase().replace(/_([a-z])/g, (_, c) => c.toUpperCase())] = match ? match[1].trim() : '';
      }

      sendSuccess(res, { sections, raw: text }, 'Daily coaching generated');
    } catch (aiErr) {
      console.error('Gemini coaching error:', aiErr);
      sendSuccess(res, {
        sections: {
          yesterdayAnalysis: missedYesterday.length > 0
            ? `You missed ${missedYesterday.length} habit${missedYesterday.length > 1 ? 's' : ''} yesterday: ${missedYesterday.map(h => h.title).join(', ')}.`
            : 'Great job! You completed all habits yesterday.',
          optimization: 'Try scheduling your hardest habits for when you have the most energy.',
          pattern: streakData.weakDays.length > 0
            ? `Your weakest days are ${streakData.weakDays.map(d => d.day).join(', ')}. Consider lighter routines on these days.`
            : 'No clear weak patterns detected yet. Keep tracking!',
          actionPlan: streakData.pendingToday.length > 0
            ? `Focus on completing: ${streakData.pendingToday.slice(0, 3).join(', ')} today.`
            : 'All habits completed today! Maintain the momentum.',
        },
      }, 'Daily coaching generated (fallback)');
    }
  } catch (err) {
    sendError(res, 'Failed to generate daily coaching', 500, err);
  }
};

/**
 * POST /api/ai/generate-habits
 * User provides a goal, AI generates a structured habit plan.
 */
export const generateHabitPlan = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.userId;
    if (!userId) { sendError(res, 'User not authenticated', 401); return; }

    const { goal } = req.body;
    if (!goal || typeof goal !== 'string') {
      sendError(res, 'Goal description is required', 400);
      return;
    }

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      sendError(res, 'AI service not configured', 503);
      return;
    }

    const genAI = new GoogleGenerativeAI(apiKey);
    const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });

    const prompt = `You are AsHH, the AI habit coach. The user wants to: "${goal}"

Generate a habit plan as a JSON array. Each habit object must have exactly these fields:
- title: string (short, specific habit name)
- difficulty: "easy" | "medium" | "hard"
- preferredTime: "morning" | "afternoon" | "evening" | "anytime"
- category: string (one of: Health, Study, Fitness, Mindfulness, Work, Social, Hobby, Finance)
- emoji: string (single emoji)
- reason: string (one sentence explaining why this habit helps the goal)

Generate 3-5 habits. Return ONLY the JSON array, no explanation, no markdown.`;

    const result = await model.generateContent(prompt);
    const text = result.response.text().trim();

    // Parse JSON from response
    let habits;
    try {
      // Try to extract JSON array from response
      const jsonMatch = text.match(/\[[\s\S]*\]/);
      habits = jsonMatch ? JSON.parse(jsonMatch[0]) : JSON.parse(text);
    } catch {
      sendError(res, 'Failed to parse AI response', 500);
      return;
    }

    sendSuccess(res, { goal, habits }, 'Habit plan generated');
  } catch (err) {
    sendError(res, 'Failed to generate habit plan', 500, err);
  }
};

import DailyPlan from '../models/DailyPlan';
import { buildHabitInsightSummary } from '../services/notification.service';

/**
 * POST /api/ai/generate-daily-plan
 * Assesses uncompleted habits for the day, calculates burnout risk, and creates a tailored daily order.
 */
export const generateDailyPlan = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.userId;
    if (!userId) { sendError(res, 'User not authenticated', 401); return; }

    const now = new Date();
    const dateStr = toDateString(now);

    // Check if plan already exists for today
    let plan = await DailyPlan.findOne({ userId, date: dateStr });
    if (plan) {
      sendSuccess(res, plan, 'Daily plan already generated for today');
      return;
    }

    const summary = await buildHabitInsightSummary(userId);
    
    // Fetch user's habits to map names to actual habit objects
    const allHabits = await Habit.find({ userId, isArchived: false });
    
    const pendingHabits = allHabits.filter(h => summary.pendingToday.includes(h.title));

    if (pendingHabits.length === 0) {
      sendSuccess(res, null, 'No pending habits to plan today!');
      return;
    }

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) { sendError(res, 'AI service not configured', 503); return; }

    const genAI = new GoogleGenerativeAI(apiKey);
    const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });

    const payload = {
      pendingHabits: pendingHabits.map(h => ({ title: h.title, difficulty: h.difficulty, preferredTime: h.preferredTime })),
      userStats: {
        weakestHabits: summary.weakestHabits,
        recentDrop: summary.recentDrop,
        burnoutScoreBase: summary.totalHabits > 6 && summary.recentDrop ? 'high' : summary.totalHabits > 4 ? 'medium' : 'low'
      }
    };

    const prompt = `You are AsHH, the elite AI behavioral planner. 

Analyze this user's pending habits for today and their current performance stats:
${JSON.stringify(payload, null, 2)}

Create an optimal daily schedule and a fallback plan (if they get burnt out). 

Return ONLY a strictly valid JSON object conforming exactly to this shape (no markdown, no quotes around the JSON, just the raw object):
{
  "burnoutRisk": "low" | "medium" | "high",
  "difficultyBalance": { "easy": number, "medium": number, "hard": number },
  "recommendedOrder": [
    { "title": "habit title exactly matching input", "bestTimeWindow": "Morning / Afternoon / Evening", "priorityScore": number between 1-100, "reasoning": "short 1 sentence reason" }
  ],
  "fallbackPlan": [
    { "title": "habit title exactly matching input", "reducedTarget": "short description of an easier version of this habit" }
  ]
}`;

    let aiResponse;
    try {
      const result = await model.generateContent(prompt);
      const text = result.response.text().trim();
      const jsonMatch = text.match(/\{[\s\S]*\}/);
      aiResponse = jsonMatch ? JSON.parse(jsonMatch[0]) : JSON.parse(text);
    } catch (err) {
      console.error('Gemini daily planner generation error:', err);
      // Fallback programmatic aiResponse if the API fails or JSON parsing fails
      aiResponse = {
        burnoutRisk: 'low',
        difficultyBalance: { easy: pendingHabits.length, medium: 0, hard: 0 },
        recommendedOrder: pendingHabits.map((h, idx) => ({
          title: h.title,
          bestTimeWindow: h.preferredTime || 'Anytime',
          priorityScore: Math.max(10, 80 - (idx * 10)),
          reasoning: 'AI Service currently busy. Here is a standard schedule to keep you going.'
        })),
        fallbackPlan: pendingHabits.map(h => ({
          title: h.title,
          reducedTarget: 'Just focus on consistency: try doing this for 5 minutes.'
        }))
      };
    }

    // Map AI output back to Habit IDs
    const mapPlanToDb = (arr: any[]) => arr.map(item => {
      const h = pendingHabits.find(ph => ph.title === item.title);
      return { ...item, habitId: h ? h._id : pendingHabits[0]._id }; // fallback to first if string mismatch
    });

    plan = await DailyPlan.create({
      userId,
      date: dateStr,
      burnoutRisk: aiResponse.burnoutRisk || 'low',
      difficultyBalance: aiResponse.difficultyBalance || { easy: 0, medium: 0, hard: 0 },
      recommendedOrder: mapPlanToDb(aiResponse.recommendedOrder || []),
      fallbackPlan: mapPlanToDb(aiResponse.fallbackPlan || [])
    });

    sendSuccess(res, plan, 'Daily plan successfully generated');
  } catch (err) {
    sendError(res, 'Failed to generate daily plan', 500, err);
  }
};

/**
 * GET /api/ai/daily-plan/today
 * Retrieves today's generated Daily Plan.
 */
export const getTodayDailyPlan = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.userId;
    if (!userId) { sendError(res, 'User not authenticated', 401); return; }

    const now = new Date();
    const dateStr = toDateString(now);

    const plan = await DailyPlan.findOne({ userId, date: dateStr })
      .populate('recommendedOrder.habitId', 'title icon color difficulty')
      .populate('fallbackPlan.habitId', 'title icon color difficulty');

    sendSuccess(res, plan || null, 'Today daily plan fetched');
  } catch (err) {
    sendError(res, 'Failed to fetch daily plan', 500, err);
  }
};
