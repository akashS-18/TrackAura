import mongoose, { Document, Schema } from 'mongoose';

export interface IAchievement extends Document {
  userId: mongoose.Types.ObjectId;
  title: string;
  description: string;
  icon: string;
  type: 'streak' | 'completion' | 'consistency' | 'special';
  badgeKey: string;
  criteria?: Record<string, any>;
  unlockedAt: Date;
}

const AchievementSchema = new Schema<IAchievement>({
  userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  title: { type: String, required: true },
  description: { type: String },
  icon: { type: String, default: '🏆' },
  type: { type: String, enum: ['streak', 'completion', 'consistency', 'special'], default: 'special' },
  badgeKey: { type: String, required: true },
  criteria: { type: Schema.Types.Mixed },
  unlockedAt: { type: Date, default: Date.now },
});

// One badge per user
AchievementSchema.index({ userId: 1, badgeKey: 1 }, { unique: true });

export default mongoose.model<IAchievement>('Achievement', AchievementSchema);
