import mongoose, { Document, Schema } from 'mongoose';

// ── Predefined Challenge Template ──────────────────────────────────────────────
export interface IChallenge extends Document {
  title: string;
  description: string;
  emoji: string;
  category: string;
  durationDays: number;
  xpReward: number;
  badgeLabel: string;
  badgeEmoji: string;
  difficulty: 'easy' | 'medium' | 'hard' | 'extreme';
  rules: string[];
  isActive: boolean;
  createdBy?: mongoose.Types.ObjectId;
}

const ChallengeSchema = new Schema<IChallenge>(
  {
    title: { type: String, required: true },
    description: { type: String, required: true },
    emoji: { type: String, default: '🏆' },
    category: { type: String, default: 'Discipline' },
    durationDays: { type: Number, required: true },
    xpReward: { type: Number, default: 500 },
    badgeLabel: { type: String, required: true },
    badgeEmoji: { type: String, default: '🎖️' },
    difficulty: { type: String, enum: ['easy', 'medium', 'hard', 'extreme'], default: 'medium' },
    rules: [{ type: String }],
    isActive: { type: Boolean, default: true },
    createdBy: { type: Schema.Types.ObjectId, ref: 'User', default: null },
  },
  { timestamps: true }
);

export const Challenge = mongoose.model<IChallenge>('Challenge', ChallengeSchema);

// ── User Challenge Participation ───────────────────────────────────────────────
export interface IUserChallenge extends Document {
  userId: mongoose.Types.ObjectId;
  challengeId: mongoose.Types.ObjectId;
  startDate: string;
  currentDay: number;
  completedDays: string[]; // array of 'YYYY-MM-DD'
  status: 'active' | 'completed' | 'failed' | 'paused';
  xpEarned: number;
  completedAt?: Date;
}

const UserChallengeSchema = new Schema<IUserChallenge>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    challengeId: { type: Schema.Types.ObjectId, ref: 'Challenge', required: true },
    startDate: { type: String, required: true },
    currentDay: { type: Number, default: 1 },
    completedDays: [{ type: String }],
    status: { type: String, enum: ['active', 'completed', 'failed', 'paused'], default: 'active' },
    xpEarned: { type: Number, default: 0 },
    completedAt: { type: Date },
  },
  { timestamps: true }
);

UserChallengeSchema.index({ userId: 1, challengeId: 1 }, { unique: true });

export const UserChallenge = mongoose.model<IUserChallenge>('UserChallenge', UserChallengeSchema);
