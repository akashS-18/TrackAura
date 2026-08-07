import mongoose, { Document, Schema } from 'mongoose';

export interface IFocusSession extends Document {
  userId: mongoose.Types.ObjectId;
  duration: number; // in minutes
  type: 'pomodoro' | 'short_break' | 'long_break';
  completed: boolean;
  habitId?: mongoose.Types.ObjectId; // Optional link to a specific habit
  startTime: Date;
  endTime?: Date;
}

const FocusSessionSchema = new Schema<IFocusSession>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    duration: { type: Number, required: true },
    type: { type: String, enum: ['pomodoro', 'short_break', 'long_break'], required: true },
    completed: { type: Boolean, default: false },
    habitId: { type: Schema.Types.ObjectId, ref: 'Habit' },
    startTime: { type: Date, default: Date.now },
    endTime: { type: Date },
  },
  { timestamps: true }
);

// Index for getting user's recent sessions
FocusSessionSchema.index({ userId: 1, startTime: -1 });

export default mongoose.models.FocusSession || mongoose.model<IFocusSession>('FocusSession', FocusSessionSchema);
