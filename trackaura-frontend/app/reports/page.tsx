'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';
import { PageContainer } from '../../components/layout/PageContainer';
import { Card, CardHeader, CardTitle, CardContent, CardDescription, CardFooter } from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import { useAuthStore } from '../../store/authStore';
import api from '../../lib/api';
import { Download, FileText, Loader2, Calendar } from 'lucide-react';

interface ReportData {
  _id: string;
  month: number;
  year: number;
  generatedAt: string;
  pdfUrl?: string;
  summaryData: any;
}

export default function ReportsPage() {
  const router = useRouter();
  const { isAuthenticated, isLoading: authLoading } = useAuthStore();
  const [reports, setReports] = React.useState<ReportData[]>([]);
  const [isLoading, setIsLoading] = React.useState(true);
  const [isGenerating, setIsGenerating] = React.useState(false);
  const [selectedMonth, setSelectedMonth] = React.useState(new Date().getMonth() + 1);
  const [selectedYear, setSelectedYear] = React.useState(new Date().getFullYear());

  React.useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      router.push('/login');
    }
  }, [authLoading, isAuthenticated, router]);

  const fetchReports = React.useCallback(async () => {
    if (!isAuthenticated) return;
    try {
      const { data } = await api.get('/reports');
      setReports(data);
    } catch (error) {
      console.error('Failed to fetch reports');
    } finally {
      setIsLoading(false);
    }
  }, [isAuthenticated]);

  React.useEffect(() => {
    fetchReports();
  }, [fetchReports]);

  const handleGenerateReport = async () => {
    setIsGenerating(true);
    try {
      await api.post('/reports/generate', { month: selectedMonth, year: selectedYear });
      await fetchReports();
      alert('Report generated! In a full prod app this would return a PDF buffer to download.');
    } catch (error: any) {
      alert(error.response?.data?.message || 'Failed to generate report');
    } finally {
      setIsGenerating(false);
    }
  };

  const months = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];

  if (authLoading || isLoading) return null;

  return (
    <PageContainer>
      <div className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight">Reports & Export</h1>
        <p className="text-gray-500 dark:text-gray-400 mt-1">Generate and download monthly PDF summaries of your progress.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-1">
          <Card className="border-green-100 dark:border-green-900/30 shadow-xl bg-gradient-to-br from-[var(--card)] to-green-50/50 dark:to-green-900/10">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileText className="text-green-500" /> Generate New Report
              </CardTitle>
              <CardDescription>Creates a snapshot of your analytics</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <label className="text-sm font-medium">Month</label>
                <select 
                  className="flex h-10 w-full rounded-md border border-gray-300 dark:border-gray-700 bg-[var(--card)] px-3 py-2 text-sm text-[var(--foreground)] outline-none focus:ring-2 focus:ring-[var(--accent)]"
                  value={selectedMonth}
                  onChange={(e) => setSelectedMonth(Number(e.target.value))}
                >
                  {months.map((m, i) => (
                    <option key={i} value={i + 1}>{m}</option>
                  ))}
                </select>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">Year</label>
                <select 
                  className="flex h-10 w-full rounded-md border border-gray-300 dark:border-gray-700 bg-[var(--card)] px-3 py-2 text-sm text-[var(--foreground)] outline-none focus:ring-2 focus:ring-[var(--accent)]"
                  value={selectedYear}
                  onChange={(e) => setSelectedYear(Number(e.target.value))}
                >
                  {[selectedYear - 1, selectedYear, selectedYear + 1].map(y => (
                    <option key={y} value={y}>{y}</option>
                  ))}
                </select>
              </div>
            </CardContent>
            <CardFooter>
              <Button 
                className="w-full gap-2 bg-green-600 hover:bg-green-700 text-white" 
                onClick={handleGenerateReport}
                disabled={isGenerating}
              >
                {isGenerating ? <Loader2 className="animate-spin" size={16} /> : <FileText size={16} />}
                {isGenerating ? 'Generating...' : 'Generate PDF Report'}
              </Button>
            </CardFooter>
          </Card>
        </div>

        <div className="lg:col-span-2">
          <h2 className="text-xl font-semibold mb-4 px-1">Past Reports</h2>
          
          {reports.length === 0 ? (
            <div className="bg-[var(--card)] border border-dashed border-gray-300 dark:border-gray-700 rounded-xl p-12 text-center text-gray-500">
              <Calendar className="mx-auto h-12 w-12 text-gray-300 dark:text-gray-600 mb-4" />
              <p>No reports generated yet.</p>
              <p className="text-sm mt-1">Select a month and click generate to create your first report.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {reports.map((report) => (
                <Card key={report._id} className="hover:border-green-300 dark:hover:border-green-700 transition-colors group">
                  <CardHeader className="pb-3">
                    <CardTitle className="text-lg flex items-center justify-between">
                      {months[report.month - 1]} {report.year}
                      <span className="text-xs font-normal text-gray-500 bg-gray-100 dark:bg-gray-800 px-2 py-1 rounded-full">
                        {report.summaryData.completionPercentage || 0}% Success
                      </span>
                    </CardTitle>
                    <CardDescription className="text-xs">
                      Generated {new Date(report.generatedAt).toLocaleDateString()}
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="pb-4">
                    <div className="flex gap-4 text-sm text-gray-600 dark:text-gray-400">
                      <div>
                        <span className="font-semibold text-gray-900 dark:text-gray-100">{report.summaryData.completedCount || 0}</span> Check-ins
                      </div>
                      <div>
                        <span className="font-semibold text-[var(--accent)]">+{report.summaryData.totalXPEarned || 0}</span> XP
                      </div>
                    </div>
                  </CardContent>
                  <CardFooter className="pt-0">
                    <Button 
                      variant="outline" 
                      size="sm" 
                      onClick={() => {
                        const win = window.open('', '_blank');
                        if (win) {
                          win.document.write(`
                            <html>
                              <head>
                                <title>TrackAura Report - ${months[report.month - 1]} ${report.year}</title>
                                <style>
                                  body { font-family: sans-serif; padding: 40px; color: #111; }
                                  h1 { color: #8B5CF6; }
                                  .stat { font-size: 20px; font-weight: bold; margin: 10px 0; }
                                  .box { background: #f4f4f5; padding: 20px; border-radius: 12px; margin-top: 20px; }
                                </style>
                              </head>
                              <body>
                                <h1>TrackAura AI Monthly Performance Report 🌸</h1>
                                <p>Period: ${months[report.month - 1]} ${report.year}</p>
                                <div class="box">
                                  <div class="stat">Completion Percentage: ${report.summaryData.completionPercentage || 0}%</div>
                                  <div class="stat">Total Check-ins: ${report.summaryData.completedCount || 0}</div>
                                  <div class="stat">XP Earned: +${report.summaryData.totalXPEarned || 0} XP</div>
                                </div>
                                <p style="margin-top:40px; color:#666;">Generated by AsHH AI Coach · TrackAura Premium</p>
                                <script>window.print();</script>
                              </body>
                            </html>
                          `);
                          win.document.close();
                        }
                      }}
                      className="w-full gap-2 text-green-600 hover:text-green-700 dark:text-green-400 dark:hover:text-green-300 hover:bg-green-50 dark:hover:bg-green-900/20 border-green-200 dark:border-green-900/50"
                    >
                      <Download size={14} /> Download PDF / Print
                    </Button>
                  </CardFooter>
                </Card>
              ))}
            </div>
          )}
        </div>
      </div>
    </PageContainer>
  );
}
