export const toDateString = (date: Date): string => {
  return date.toISOString().split('T')[0]; // YYYY-MM-DD
};

export const todayString = (): string => {
  return toDateString(new Date());
};

export const getDaysInMonth = (year: number, month: number): number => {
  return new Date(year, month, 0).getDate();
};

export const getMonthDates = (year: number, month: number): string[] => {
  const days = getDaysInMonth(year, month);
  const dates: string[] = [];
  for (let d = 1; d <= days; d++) {
    const dd = String(d).padStart(2, '0');
    const mm = String(month).padStart(2, '0');
    dates.push(`${year}-${mm}-${dd}`);
  }
  return dates;
};

export const getPrevDate = (dateStr: string): string => {
  const d = new Date(dateStr);
  d.setDate(d.getDate() - 1);
  return toDateString(d);
};

export const getWeekNumber = (dateStr: string): number => {
  const d = new Date(dateStr);
  const dayOfMonth = d.getDate();
  return Math.ceil(dayOfMonth / 7);
};
