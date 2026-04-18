import mongoose, { Document, Schema } from 'mongoose';

export interface IAIChatHistory extends Document {
  userId: mongoose.Types.ObjectId;
  role: 'user' | 'assistant';
  message: string;
  contextSnapshot?: Record<string, any>;
  createdAt: Date;
}

const AIChatHistorySchema = new Schema<IAIChatHistory>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    role: { type: String, enum: ['user', 'assistant'], required: true },
    message: { type: String, required: true },
    contextSnapshot: { type: Schema.Types.Mixed },
  },
  { timestamps: true }
);

// Auto-cleanup: keep only the last 50 messages per user via TTL or app-level pruning
AIChatHistorySchema.index({ userId: 1, createdAt: -1 });

export default mongoose.model<IAIChatHistory>('AIChatHistory', AIChatHistorySchema);
