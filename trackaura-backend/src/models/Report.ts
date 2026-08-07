import mongoose, { Document, Schema } from 'mongoose';

export interface IReport extends Document {
  userId: mongoose.Types.ObjectId;
  month: number;
  year: number;
  pdfUrl?: string;
  generatedAt: Date;
  summaryData: {
    totalHabits: number;
    completedCount: number;
    completionPercentage: number;
    totalXPEarned: number;
    bestStreak: number;
    categoryBreakdown: { name: string; percentage: number; color: string }[];
    habitBreakdown: { title: string; completions: number; percentage: number; streak: number }[];
  };
}

const ReportSchema = new Schema<IReport>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    month: { type: Number, required: true },
    year: { type: Number, required: true },
    pdfUrl: { type: String },
    generatedAt: { type: Date, default: Date.now },
    summaryData: { type: Schema.Types.Mixed },
  }
);

export default mongoose.model<IReport>('Report', ReportSchema);
