import AIProfile from '../models/AIProfile';
import AIChatHistory from '../models/AIChatHistory';
import User from '../models/User';
import { buildHabitInsightSummary } from './notification.service';

/**
 * Builds a structured memory context for Gemini by combining:
 * 1. User profile preferences (AIProfile)
 * 2. Behavioral summary (habit analytics)
 * 3. Recent chat history (last 5 messages)
 *
 * Returns a formatted string to prepend to every Gemini prompt.
 */
export async function getMemoryContext(userId: string): Promise<string> {
  // 1. User basic info
  const user = await User.findById(userId).select('name currentStreak bestStreak');

  // 2. AI profile preferences (create default if not exists)
  let profile = await AIProfile.findOne({ userId });
  if (!profile) {
    profile = await AIProfile.create({ userId });
  }

  // 3. Behavioral summary
  const summary = await buildHabitInsightSummary(userId);

  // 4. Recent chat history (last 5 messages)
  const recentChats = await AIChatHistory.find({ userId })
    .sort({ createdAt: -1 })
    .limit(5)
    .lean();

  const chatHistoryBlock = recentChats.length > 0
    ? recentChats
        .reverse()
        .map((c) => `${c.role === 'user' ? 'User' : 'AsHH'}: ${c.message}`)
        .join('\n')
    : 'No previous conversations.';

  // Build structured context
  const context = `
USER MEMORY CONTEXT (use this to personalize your response):

User profile:
- Name: ${user?.name || 'User'}
- Preferred coaching tone: ${profile.coachTone}
- Focus goal: ${profile.focusGoal}
- Risk tolerance: ${profile.riskTolerance}
- Preferred reminder time: ${profile.preferredReminderTime}

Behavioral summary:
- Current streak: ${summary.currentStreak}
- Best streak: ${summary.bestStreak}
- Completion rate (last 7 days): ${summary.completionRate}%
- Total active habits: ${summary.totalHabits}
- Strongest habits: ${summary.strongestHabits.join(', ') || 'None identified yet'}
- Weakest habits: ${summary.weakestHabits.join(', ') || 'None identified yet'}
- Pending today: ${summary.pendingToday.join(', ') || 'All completed!'}
- Missed days (last 7): ${summary.missedDays}
- Recent performance drop: ${summary.recentDrop ? 'Yes' : 'No'}

Recent conversation:
${chatHistoryBlock}

Use this memory to personalize the answer. Do not repeat raw data back to the user.
`.trim();

  return context;
}

/**
 * Saves a chat message to the history.
 */
export async function saveChatMessage(
  userId: string,
  role: 'user' | 'assistant',
  message: string,
  contextSnapshot?: Record<string, any>
) {
  await AIChatHistory.create({ userId, role, message, contextSnapshot });

  // Prune: keep only the last 50 messages per user
  const count = await AIChatHistory.countDocuments({ userId });
  if (count > 50) {
    const oldest = await AIChatHistory.find({ userId })
      .sort({ createdAt: 1 })
      .limit(count - 50)
      .select('_id');
    await AIChatHistory.deleteMany({
      _id: { $in: oldest.map((d) => d._id) },
    });
  }
}
