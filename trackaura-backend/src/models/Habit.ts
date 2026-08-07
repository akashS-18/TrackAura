import mongoose, { Document, Schema } from 'mongoose';

export interface IHabit extends Document {
  userId: mongoose.Types.ObjectId;
  title: string;
  icon: string;
  emoji: string;
  categoryId?: mongoose.Types.ObjectId;
  categoryName?: string;
  categoryColor?: string;
  targetFrequency: 'daily' | 'weekly' | 'custom';
  difficulty: 'easy' | 'medium' | 'hard';
  weight: number;
  scheduleDays: number[]; // 0=Sun..6=Sat, empty=daily
  preferredTime: 'morning' | 'afternoon' | 'evening' | 'anytime';
  reminderTime?: string;
  notes?: string;
  isArchived: boolean;
  currentStreak: number;
  bestStreak: number;
  totalCompletions: number;
  createdAt: Date;
  updatedAt: Date;
}

const HabitSchema = new Schema<IHabit>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    title: { type: String, required: true, trim: true },
    icon: { type: String, default: '✨' },
    emoji: { type: String, default: '✨' },
    categoryId: { type: Schema.Types.ObjectId, ref: 'Category' },
    categoryName: { type: String },
    categoryColor: { type: String },
    targetFrequency: { type: String, enum: ['daily', 'weekly', 'custom'], default: 'daily' },
    difficulty: { type: String, enum: ['easy', 'medium', 'hard'], default: 'medium' },
    weight: { type: Number, default: 1, min: 1, max: 5 },
    scheduleDays: [{ type: Number }],
    preferredTime: { type: String, enum: ['morning', 'afternoon', 'evening', 'anytime'], default: 'anytime' },
    reminderTime: { type: String },
    notes: { type: String },
    isArchived: { type: Boolean, default: false },
    currentStreak: { type: Number, default: 0 },
    bestStreak: { type: Number, default: 0 },
    totalCompletions: { type: Number, default: 0 },
  },
  { timestamps: true }
);

export default mongoose.model<IHabit>('Habit', HabitSchema);
