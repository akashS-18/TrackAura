import { Response } from 'express';
import { AuthRequest } from '../middlewares/auth.middleware';
import { sendSuccess, sendError } from '../utils/response.utils';
import { Challenge, UserChallenge } from '../models/Challenge';
import mongoose from 'mongoose';

// Predefined challenges to seed on first request
const SEED_CHALLENGES = [
  {
    title: '30-Day Discipline Challenge',
    description: 'Build ironclad discipline by completing all your habits every single day for 30 days straight.',
    emoji: '⚡',
    category: 'Discipline',
    durationDays: 30,
    xpReward: 1000,
    badgeLabel: 'Discipline Master',
    badgeEmoji: '🏅',
    difficulty: 'hard',
    rules: [
      'Complete all habits every day',
      'No skipping — even on weekends',
      'Log your completion before midnight',
      'Missing a day resets your streak',
    ],
  },
  {
    title: '100-Day Coding Challenge',
    description: 'Code every single day for 100 days. Build real projects, solve DSA, and grow as a developer.',
    emoji: '💻',
    category: 'Career',
    durationDays: 100,
    xpReward: 3000,
    badgeLabel: '100-Day Coder',
    badgeEmoji: '🧠',
    difficulty: 'extreme',
    rules: [
      'Code for at least 1 hour daily',
      'Document your progress publicly',
      'Build at least 1 project per week',
      'No breaks allowed',
    ],
  },
  {
    title: 'No Sugar Challenge',
    description: 'Eliminate added sugars for 21 days. Reset your taste buds and improve your energy levels.',
    emoji: '🥗',
    category: 'Health',
    durationDays: 21,
    xpReward: 750,
    badgeLabel: 'Clean Eater',
    badgeEmoji: '🌿',
    difficulty: 'medium',
    rules: [
      'No added sugars or sweets',
      'No soda or fruit juices',
      'Natural fruits are allowed',
      'Read all food labels carefully',
    ],
  },
  {
    title: 'Early Wake-Up Challenge',
    description: 'Wake up at 5 AM every day for 21 days and own your mornings before the world wakes up.',
    emoji: '🌅',
    category: 'Mindfulness',
    durationDays: 21,
    xpReward: 700,
    badgeLabel: 'Early Bird',
    badgeEmoji: '🌄',
    difficulty: 'hard',
    rules: [
      'Wake up by 5:00 AM daily',
      'No snooze allowed',
      'Complete a morning routine within 1 hour',
      'Sleep by 10 PM for recovery',
    ],
  },
  {
    title: '7-Day Meditation Sprint',
    description: 'Meditate for at least 10 minutes every day for 7 days and experience mental clarity.',
    emoji: '🧘',
    category: 'Mindfulness',
    durationDays: 7,
    xpReward: 250,
    badgeLabel: 'Zen Beginner',
    badgeEmoji: '☮️',
    difficulty: 'easy',
    rules: [
      'Meditate for at least 10 minutes',
      'Use a timer or guided session',
      'No phone during meditation',
      'Same time daily for best results',
    ],
  },
  {
    title: '30-Day Reading Challenge',
    description: 'Read at least 20 pages every day for 30 days. Expand your mind and finish 2+ books.',
    emoji: '📚',
    category: 'Study',
    durationDays: 30,
    xpReward: 800,
    badgeLabel: 'Bookworm',
    badgeEmoji: '📖',
    difficulty: 'medium',
    rules: [
      'Read at least 20 pages daily',
      'No audiobooks count for this',
      'Log the book title and pages',
      'Any genre is welcome',
    ],
  },
  {
    title: '14-Day Fitness Streak',
    description: 'Work out every day for 2 weeks. No rest days — build an unbreakable fitness habit.',
    emoji: '🏋️',
    category: 'Fitness',
    durationDays: 14,
    xpReward: 600,
    badgeLabel: 'Fitness Warrior',
    badgeEmoji: '💪',
    difficulty: 'hard',
    rules: [
      'Exercise for at least 30 minutes',
      'Any workout counts (gym, run, yoga)',
      'Track intensity and duration',
      'Rest is for after the challenge',
    ],
  },
  {
    title: '21-Day Gratitude Challenge',
    description: 'Write 3 things you are grateful for every day for 21 days. Rewire your brain for positivity.',
    emoji: '🙏',
    category: 'Mindfulness',
    durationDays: 21,
    xpReward: 500,
    badgeLabel: 'Gratitude Master',
    badgeEmoji: '✨',
    difficulty: 'easy',
    rules: [
      'Write 3 specific things daily',
      'Be genuine — no repetition',
      'Reflect for at least 5 minutes',
      'Handwrite for best results',
    ],
  },
];

async function seedChallenges() {
  const count = await Challenge.countDocuments();
  if (count === 0) {
    await Challenge.insertMany(SEED_CHALLENGES);
  }
}

// ── GET all challenges + user participation ────────────────────────────────────
export const getChallenges = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    await seedChallenges();
    const [challenges, userChallenges] = await Promise.all([
      Challenge.find({ isActive: true }).sort({ xpReward: -1 }),
      UserChallenge.find({ userId: req.userId }),
    ]);

    const result = challenges.map(c => {
      const uc = userChallenges.find(u => String(u.challengeId) === String(c._id));
      return { ...c.toObject(), userChallenge: uc || null };
    });

    sendSuccess(res, result, 'Challenges fetched');
  } catch (err) {
    sendError(res, 'Failed to fetch challenges', 500, err);
  }
};

// ── POST join a challenge ──────────────────────────────────────────────────────
export const joinChallenge = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { challengeId } = req.params;
    const challenge = await Challenge.findById(challengeId);
    if (!challenge) { sendError(res, 'Challenge not found', 404); return; }

    const existing = await UserChallenge.findOne({ userId: req.userId, challengeId });
    if (existing) { sendError(res, 'Already joined this challenge', 400); return; }

    const today = new Date().toISOString().split('T')[0];
    const uc = await UserChallenge.create({
      userId: req.userId,
      challengeId,
      startDate: today,
      currentDay: 1,
      completedDays: [],
      status: 'active',
      xpEarned: 0,
    });

    sendSuccess(res, uc, 'Joined challenge!', 201);
  } catch (err) {
    sendError(res, 'Failed to join challenge', 500, err);
  }
};

// ── POST check-in for today ────────────────────────────────────────────────────
export const checkIn = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params; // UserChallenge _id
    const uc = await UserChallenge.findOne({ _id: id, userId: req.userId }).populate('challengeId');
    if (!uc) { sendError(res, 'Challenge participation not found', 404); return; }
    if (uc.status !== 'active') { sendError(res, 'Challenge is not active', 400); return; }

    const today = new Date().toISOString().split('T')[0];
    if (uc.completedDays.includes(today)) {
      sendError(res, 'Already checked in today', 400); return;
    }

    const challenge = uc.challengeId as any;
    uc.completedDays.push(today);
    uc.currentDay = uc.completedDays.length + 1;

    // Award XP per day
    const dailyXP = Math.round(challenge.xpReward / challenge.durationDays);
    uc.xpEarned += dailyXP;

    // Check completion
    if (uc.completedDays.length >= challenge.durationDays) {
      uc.status = 'completed';
      uc.xpEarned = challenge.xpReward; // full XP on completion
      uc.completedAt = new Date();
    }

    await uc.save();
    sendSuccess(res, uc, 'Checked in!');
  } catch (err) {
    sendError(res, 'Failed to check in', 500, err);
  }
};

// ── DELETE quit a challenge ────────────────────────────────────────────────────
export const quitChallenge = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    await UserChallenge.findOneAndDelete({ _id: id, userId: req.userId });
    sendSuccess(res, null, 'Left the challenge');
  } catch (err) {
    sendError(res, 'Failed to quit challenge', 500, err);
  }
};

// ── POST create custom challenge ───────────────────────────────────────────────
export const createChallenge = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { title, description, emoji, category, durationDays, xpReward, badgeLabel, badgeEmoji, difficulty, rules } = req.body;

    if (!title || !description || !durationDays || !badgeLabel) {
      sendError(res, 'title, description, durationDays and badgeLabel are required', 400);
      return;
    }

    const challenge = await Challenge.create({
      title,
      description,
      emoji: emoji || '🏆',
      category: category || 'Custom',
      durationDays: Number(durationDays),
      xpReward: xpReward ? Number(xpReward) : Math.round(Number(durationDays) * 20),
      badgeLabel,
      badgeEmoji: badgeEmoji || '🎖️',
      difficulty: difficulty || 'medium',
      rules: rules || [],
      isActive: true,
      createdBy: new mongoose.Types.ObjectId(req.userId),
    });

    sendSuccess(res, { ...challenge.toObject(), userChallenge: null }, 'Challenge created', 201);
  } catch (err) {
    sendError(res, 'Failed to create challenge', 500, err);
  }
};

// ── DELETE custom challenge ────────────────────────────────────────────────────
export const deleteChallenge = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { challengeId } = req.params;

    const challenge = await Challenge.findOne({ _id: challengeId, createdBy: req.userId });
    if (!challenge) {
      sendError(res, 'Challenge not found or you do not have permission to delete it', 404);
      return;
    }

    // Also remove all user participations for this challenge
    await UserChallenge.deleteMany({ challengeId });
    await Challenge.findByIdAndDelete(challengeId);

    sendSuccess(res, null, 'Challenge deleted');
  } catch (err) {
    sendError(res, 'Failed to delete challenge', 500, err);
  }
};

