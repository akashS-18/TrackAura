import { Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import User from '../models/User';
import Category from '../models/Category';
import { sendSuccess, sendError } from '../utils/response.utils';
import { DEFAULT_CATEGORIES } from '../config/constants';

const generateToken = (userId: string): string => {
  return jwt.sign({ userId }, process.env.JWT_SECRET || 'fallback_secret', {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  } as jwt.SignOptions);
};

export const register = async (req: Request, res: Response): Promise<void> => {
  try {
    const { name, email, password } = req.body;
    if (!name || !email || !password) {
      sendError(res, 'Name, email, and password are required.', 400);
      return;
    }
    const existing = await User.findOne({ email });
    if (existing) {
      sendError(res, 'Email already in use.', 409);
      return;
    }
    const user = await User.create({ name, email, passwordHash: password });

    // Create default categories for new user
    const defaultCats = DEFAULT_CATEGORIES.map((c) => ({ ...c, userId: user._id }));
    await Category.insertMany(defaultCats);

    const token = generateToken(String(user._id));
    sendSuccess(res, { token, user: { id: user._id, name: user.name, email: user.email, totalXP: user.totalXP, level: user.level, isPremium: user.isPremium, plan: user.plan } }, 'Registered successfully', 201);
  } catch (err) {
    sendError(res, 'Registration failed', 500, err);
  }
};

export const login = async (req: Request, res: Response): Promise<void> => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      sendError(res, 'Email and password are required.', 400);
      return;
    }
    const user = await User.findOne({ email });
    if (!user) {
      sendError(res, 'Invalid credentials.', 401);
      return;
    }
    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      sendError(res, 'Invalid credentials.', 401);
      return;
    }
    const token = generateToken(String(user._id));
    sendSuccess(res, {
      token,
      user: { id: user._id, name: user.name, email: user.email, totalXP: user.totalXP, level: user.level, currentStreak: user.currentStreak, bestStreak: user.bestStreak, themeMode: user.themeMode, isPremium: user.isPremium, plan: user.plan },
    }, 'Login successful');
  } catch (err) {
    sendError(res, 'Login failed', 500, err);
  }
};

export const getMe = async (req: Request & { userId?: string }, res: Response): Promise<void> => {
  try {
    const user = await User.findById(req.userId).select('-passwordHash');
    if (!user) { sendError(res, 'User not found', 404); return; }
    sendSuccess(res, user);
  } catch (err) {
    sendError(res, 'Failed to get user', 500, err);
  }
};

export const updateTheme = async (req: Request & { userId?: string }, res: Response): Promise<void> => {
  try {
    const { themeMode } = req.body;
    const user = await User.findByIdAndUpdate(req.userId, { themeMode }, { new: true }).select('-passwordHash');
    sendSuccess(res, user, 'Theme updated');
  } catch (err) {
    sendError(res, 'Failed to update theme', 500, err);
  }
};

export const updateProfile = async (req: Request & { userId?: string }, res: Response): Promise<void> => {
  try {
    const { name, avatar } = req.body;
    const updateData: any = {};
    if (name) updateData.name = name;
    if (avatar !== undefined) updateData.avatar = avatar;

    const user = await User.findByIdAndUpdate(req.userId, updateData, { new: true }).select('-passwordHash');
    if (!user) { sendError(res, 'User not found', 404); return; }
    
    sendSuccess(res, user, 'Profile updated successfully');
  } catch (err) {
    sendError(res, 'Failed to update profile', 500, err);
  }
};

export const upgradePremium = async (req: Request & { userId?: string }, res: Response): Promise<void> => {
  try {
    const { plan = 'monthly', enable = true } = req.body;
    const isPremium = Boolean(enable);
    const expires = new Date();
    expires.setMonth(expires.getMonth() + (plan === 'yearly' ? 12 : 1));

    const user = await User.findByIdAndUpdate(
      req.userId,
      { isPremium, plan: isPremium ? plan : 'free', premiumExpiresAt: isPremium ? expires : null },
      { new: true }
    ).select('-passwordHash');

    if (!user) { sendError(res, 'User not found', 404); return; }
    sendSuccess(res, user, isPremium ? `Upgraded to TrackAura Premium (${plan})! 🚀` : 'Subscription downgraded');
  } catch (err) {
    sendError(res, 'Failed to update premium status', 500, err);
  }
};


