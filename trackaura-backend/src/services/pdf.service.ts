import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import fs from 'fs';
import path from 'path';

export const generateReportPDF = async (reportData: any): Promise<string> => {
  // In a real production app with cloud storage (S3), 
  // you would generate a buffer and upload it, returning an S3 URL.
  // For this local prototype, we generate base64 or save locally.
  
  const doc = new jsPDF();
  
  // Header
  doc.setFontSize(22);
  doc.setTextColor(239, 163, 177); // trackaura-rose
  doc.text('TrackAura Monthly Report', 14, 22);
  
  doc.setFontSize(12);
  doc.setTextColor(100, 100, 100);
  doc.text(`Period: ${reportData.month}/${reportData.year}`, 14, 30);
  doc.text(`Generated on: ${new Date(reportData.generatedAt).toLocaleDateString()}`, 14, 36);

  // Summary Metrics
  doc.setFontSize(16);
  doc.setTextColor(50, 50, 50);
  doc.text('Key Achievements', 14, 50);

  const metricsBody = [
    ['Total Habits Tracked', reportData.summaryData.totalHabits.toString()],
    ['Total Check-ins', reportData.summaryData.completedCount.toString()],
    ['Success Rate', `${reportData.summaryData.completionPercentage}%`],
    ['XP Earned this Month', `+${reportData.summaryData.totalXPEarned}`],
    ['Best Streak', `${reportData.summaryData.bestStreak} days`]
  ];

  autoTable(doc, {
    startY: 55,
    head: [['Metric', 'Value']],
    body: metricsBody,
    theme: 'grid',
    headStyles: { fillColor: [239, 163, 177] },
    alternateRowStyles: { fillColor: [253, 236, 239] }
  });

  // Habit Breakdown
  const finalY = (doc as any).lastAutoTable.finalY || 120;
  
  doc.setFontSize(16);
  doc.text('Habit Performance Breakdown', 14, finalY + 15);

  const habitBody = reportData.summaryData.habitBreakdown.map((h: any) => [
    h.title,
    h.completions.toString(),
    `${h.percentage}%`,
    `${h.streak} 🔥`
  ]);

  autoTable(doc, {
    startY: finalY + 20,
    head: [['Habit', 'Completions', 'Success Rate', 'Current Streak']],
    body: habitBody,
    theme: 'striped',
    headStyles: { fillColor: [76, 175, 80] }, // trackaura-green
  });

  // Export
  // We'll create a mock uploads dir if it doesn't exist
  const uploadsDir = path.join(process.cwd(), 'uploads', 'reports');
  if (!fs.existsSync(uploadsDir)) {
    fs.mkdirSync(uploadsDir, { recursive: true });
  }

  const filename = `trackaura-report-${reportData.month}-${reportData.year}-${Date.now()}.pdf`;
  const filePath = path.join(uploadsDir, filename);

  doc.save(filePath);

  // Return local static path reference (in actual app, configure express static routing)
  return `/uploads/reports/${filename}`;
};
