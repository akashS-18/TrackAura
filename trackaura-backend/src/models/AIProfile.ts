import mongoose, { Document, Schema } from 'mongoose';

export interface IAIProfile extends Document {
  userId: mongoose.Types.ObjectId;
  coachTone: string;
  preferredReminderTime: string;
  focusGoal: string;
  riskTolerance: 'low' | 'medium' | 'high';
  updatedAt: Date;
}

const AIProfileSchema = new Schema<IAIProfile>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
    coachTone: { type: String, default: 'supportive and practical' },
    preferredReminderTime: { type: String, default: 'morning' },
    focusGoal: { type: String, default: 'stronger consistency' },
    riskTolerance: { type: String, enum: ['low', 'medium', 'high'], default: 'medium' },
  },
  { timestamps: true }
);

export default mongoose.model<IAIProfile>('AIProfile', AIProfileSchema);
