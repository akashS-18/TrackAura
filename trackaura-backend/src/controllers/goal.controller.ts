import { Response } from 'express';
import { AuthRequest } from '../middlewares/auth.middleware';
import { sendSuccess, sendError } from '../utils/response.utils';
import Goal from '../models/Goal';
import { GoogleGenerativeAI } from '@google/generative-ai';

// ── GET all goals ──────────────────────────────────────────────────────────────
export const getGoals = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const goals = await Goal.find({ userId: req.userId }).sort({ createdAt: -1 });
    sendSuccess(res, goals, 'Goals fetched');
  } catch (err) {
    sendError(res, 'Failed to fetch goals', 500, err);
  }
};

// ── POST create goal ───────────────────────────────────────────────────────────
export const createGoal = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { title, description, emoji, category, targetValue, unit, deadline, milestones } = req.body;

    if (!title || !targetValue || !unit) {
      sendError(res, 'title, targetValue and unit are required', 400);
      return;
    }

    // Auto-generate AI prediction
    let aiPrediction: string | undefined;
    try {
      const apiKey = process.env.GEMINI_API_KEY;
      if (apiKey) {
        const genAI = new GoogleGenerativeAI(apiKey);
        const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });
        const result = await model.generateContent(
          `You are AsHH, an AI habit coach. A user set this goal: "${title}" — target: ${targetValue} ${unit}${deadline ? `, deadline: ${deadline}` : ''}. Write ONE short, motivating AI prediction sentence (max 20 words) about their chance of success and what will help most.`
        );
        aiPrediction = result.response.text().trim().replace(/["*]/g, '');
      }
    } catch { /* skip if API fails */ }

    const goal = await Goal.create({
      userId: req.userId,
      title,
      description,
      emoji: emoji || '🎯',
      category: category || 'Personal',
      targetValue,
      currentValue: 0,
      unit,
      deadline,
      aiPrediction,
      milestones: milestones || [],
    });

    sendSuccess(res, goal, 'Goal created', 201);
  } catch (err) {
    sendError(res, 'Failed to create goal', 500, err);
  }
};

// ── PATCH update progress ──────────────────────────────────────────────────────
export const updateProgress = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const goal = await Goal.findOne({ _id: req.params.id, userId: req.userId });
    if (!goal) { sendError(res, 'Goal not found', 404); return; }

    const { currentValue } = req.body;
    if (currentValue === undefined) { sendError(res, 'currentValue is required', 400); return; }

    goal.currentValue = Math.min(currentValue, goal.targetValue);

    // Auto-complete milestones
    goal.milestones = goal.milestones.map(m => {
      const obj = typeof (m as any).toObject === 'function' ? (m as any).toObject() : m;
      if (!obj.achieved && goal.currentValue >= obj.targetValue) {
        return { ...obj, achieved: true, achievedAt: new Date() };
      }
      return obj;
    });

    // Auto-complete goal
    if (goal.currentValue >= goal.targetValue) {
      goal.status = 'completed';
    }

    await goal.save();
    sendSuccess(res, goal, 'Progress updated');
  } catch (err) {
    sendError(res, 'Failed to update progress', 500, err);
  }
};

// ── PATCH toggle status ────────────────────────────────────────────────────────
export const toggleStatus = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const goal = await Goal.findOne({ _id: req.params.id, userId: req.userId });
    if (!goal) { sendError(res, 'Goal not found', 404); return; }

    const { status } = req.body;
    if (!['active', 'paused', 'completed'].includes(status)) {
      sendError(res, 'Invalid status', 400); return;
    }
    goal.status = status;
    await goal.save();
    sendSuccess(res, goal, 'Status updated');
  } catch (err) {
    sendError(res, 'Failed to update status', 500, err);
  }
};

// ── DELETE goal ────────────────────────────────────────────────────────────────
export const deleteGoal = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const goal = await Goal.findOneAndDelete({ _id: req.params.id, userId: req.userId });
    if (!goal) { sendError(res, 'Goal not found', 404); return; }
    sendSuccess(res, null, 'Goal deleted');
  } catch (err) {
    sendError(res, 'Failed to delete goal', 500, err);
  }
};
