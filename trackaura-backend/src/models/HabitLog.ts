import mongoose, { Document, Schema } from 'mongoose';

export interface IHabitLog extends Document {
  userId: mongoose.Types.ObjectId;
  habitId: mongoose.Types.ObjectId;
  date: string; // YYYY-MM-DD format
  completed: boolean;
  xpEarned: number;
  completionTimestamp?: Date;
  completionHour?: number; // 0-23
  notes?: string;
}

const HabitLogSchema = new Schema<IHabitLog>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    habitId: { type: Schema.Types.ObjectId, ref: 'Habit', required: true },
    date: { type: String, required: true }, // YYYY-MM-DD
    completed: { type: Boolean, default: false },
    xpEarned: { type: Number, default: 0 },
    completionTimestamp: { type: Date },
    completionHour: { type: Number },
    notes: { type: String },
  },
  { timestamps: true }
);

// Compound unique index: one log per habit per day
HabitLogSchema.index({ habitId: 1, date: 1 }, { unique: true });

export default mongoose.model<IHabitLog>('HabitLog', HabitLogSchema);
