import mongoose, { Document, Schema } from 'mongoose';

export interface IGoal extends Document {
  userId: mongoose.Types.ObjectId;
  title: string;
  description?: string;
  emoji: string;
  category: string;
  targetValue: number;
  currentValue: number;
  unit: string;
  deadline?: string; // 'YYYY-MM-DD'
  status: 'active' | 'completed' | 'paused';
  aiPrediction?: string;
  milestones: {
    label: string;
    targetValue: number;
    achieved: boolean;
    achievedAt?: Date;
  }[];
  createdAt: Date;
  updatedAt: Date;
}

const GoalSchema = new Schema<IGoal>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    title: { type: String, required: true, trim: true },
    description: { type: String, trim: true },
    emoji: { type: String, default: '🎯' },
    category: { type: String, default: 'Personal' },
    targetValue: { type: Number, required: true },
    currentValue: { type: Number, default: 0 },
    unit: { type: String, required: true },
    deadline: { type: String },
    status: { type: String, enum: ['active', 'completed', 'paused'], default: 'active' },
    aiPrediction: { type: String },
    milestones: [
      {
        label: { type: String, required: true },
        targetValue: { type: Number, required: true },
        achieved: { type: Boolean, default: false },
        achievedAt: { type: Date },
      },
    ],
  },
  { timestamps: true }
);

export default mongoose.model<IGoal>('Goal', GoalSchema);
