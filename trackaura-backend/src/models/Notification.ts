import mongoose, { Document, Schema } from 'mongoose';

export type TriggerType =
  | 'STREAK_RISK'
  | 'LOW_CONSISTENCY'
  | 'HABIT_RISK'
  | 'BURNOUT_WARNING'
  | 'REMINDER_OPTIMIZATION'
  | 'MISSED_HABIT_ALERT'
  | 'MOTIVATIONAL_NUDGE'
  | 'STREAK_CELEBRATION';

export interface INotification extends Document {
  userId: mongoose.Types.ObjectId;
  trigger: TriggerType;
  message: string;
  isRead: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const NotificationSchema = new Schema<INotification>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    trigger: {
      type: String,
      enum: ['STREAK_RISK', 'LOW_CONSISTENCY', 'HABIT_RISK', 'BURNOUT_WARNING', 'REMINDER_OPTIMIZATION', 'MISSED_HABIT_ALERT', 'MOTIVATIONAL_NUDGE', 'STREAK_CELEBRATION'],
      required: true,
    },
    message: { type: String, required: true },
    isRead: { type: Boolean, default: false },
  },
  { timestamps: true }
);

// Index for efficient queries: user's unread notifications sorted by date
NotificationSchema.index({ userId: 1, isRead: 1, createdAt: -1 });

export default mongoose.model<INotification>('Notification', NotificationSchema);
