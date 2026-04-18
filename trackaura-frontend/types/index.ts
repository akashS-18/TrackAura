export interface Report {
  _id: string;
  month: number;
  year: number;
  generatedAt: string;
  pdfUrl?: string;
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

export interface AISuggestion {
  id: number;
  text: string;
  type: string;
  createdAt: string;
  isRead: boolean;
}
