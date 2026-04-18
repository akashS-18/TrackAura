import mongoose, { Document, Schema } from 'mongoose';

export interface IDailyPlan extends Document {
  userId: mongoose.Types.ObjectId;
  date: string; // 'YYYY-MM-DD'
  burnoutRisk: 'low' | 'medium' | 'high';
  difficultyBalance: {
    easy: number;
    medium: number;
    hard: number;
  };
  recommendedOrder: {
    habitId: mongoose.Types.ObjectId;
    title: string;
    bestTimeWindow: string;
    priorityScore: number;
    reasoning: string;
  }[];
  fallbackPlan: {
    habitId: mongoose.Types.ObjectId;
    title: string;
    reducedTarget: string;
  }[];
  createdAt: Date;
  updatedAt: Date;
}

const DailyPlanSchema = new Schema<IDailyPlan>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    date: { type: String, required: true },
    burnoutRisk: { type: String, enum: ['low', 'medium', 'high'], default: 'low' },
    difficultyBalance: {
      easy: { type: Number, default: 0 },
      medium: { type: Number, default: 0 },
      hard: { type: Number, default: 0 },
    },
    recommendedOrder: [
      {
        habitId: { type: Schema.Types.ObjectId, ref: 'Habit', required: true },
        title: { type: String, required: true },
        bestTimeWindow: { type: String },
        priorityScore: { type: Number, default: 50 },
        reasoning: { type: String },
      },
    ],
    fallbackPlan: [
      {
        habitId: { type: Schema.Types.ObjectId, ref: 'Habit', required: true },
        title: { type: String, required: true },
        reducedTarget: { type: String },
      },
    ],
  },
  { timestamps: true }
);

// One plan per user per day
DailyPlanSchema.index({ userId: 1, date: 1 }, { unique: true });

export default mongoose.model<IDailyPlan>('DailyPlan', DailyPlanSchema);
