import * as React from 'react';
import { Habit } from '../../store/habitsStore';
import { cn } from '../../lib/utils';
import { Check } from 'lucide-react';

interface HabitGridProps {
  habits: Habit[];
  dates: string[];
  logs: Record<string, any[]>;
  onToggle: (habitId: string, date: string, completed: boolean) => void;
}

export const HabitGrid = ({ habits, dates, logs, onToggle }: HabitGridProps) => {
  // Get days of month headers
  const getDayLabel = (dateStr: string) => {
    const d = new Date(dateStr);
    return d.getDate();
  };

  const getWeekdayLabel = (dateStr: string) => {
    const d = new Date(dateStr);
    return ['S', 'M', 'T', 'W', 'T', 'F', 'S'][d.getDay()];
  };

  return (
    <div className="w-full overflow-x-auto pb-4 custom-scrollbar">
      <div className="min-w-max bg-[var(--card)] rounded-xl border border-[var(--border)] shadow-sm overflow-hidden">
        {/* Header Row: Dates */}
        <div className="flex border-b border-[var(--border)] bg-[var(--card)]">
          <div className="w-48 lg:w-64 flex-shrink-0 p-4 font-semibold text-sm border-r border-[var(--border)] sticky left-0 z-20 bg-[var(--card)] text-[var(--foreground)]">
            Habits
          </div>
          <div className="flex">
            {dates.map((date) => {
              const isToday = date === new Date().toISOString().split('T')[0];
              const isWeekend = ['S'].includes(getWeekdayLabel(date));
              return (
                <div 
                  key={date} 
                  className={cn(
                    "flex flex-col items-center justify-center w-12 h-14 border-r border-[var(--border)]",
                    isToday ? "bg-[var(--accent)]/10 font-bold text-[var(--accent)] rounded-t-sm" : "text-[var(--foreground)]",
                    isWeekend && !isToday ? "bg-[var(--elevated)]/30 text-[var(--muted)]" : ""
                  )}
                  title={date}
                >
                  <span className="text-[10px] uppercase text-gray-500">{getWeekdayLabel(date)}</span>
                  <span className="text-sm">{getDayLabel(date)}</span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Habits Rows */}
        {habits.length === 0 ? (
          <div className="p-8 text-center text-gray-500">
            No habits found. Create one to start tracking!
          </div>
        ) : (
          <div className="flex flex-col">
            {habits.map((habit) => (
              <div key={habit._id} className="flex border-b border-[var(--border)] group hover:bg-[var(--elevated)]/50 transition-colors">
                {/* Habit Info Sticky Column */}
                <div className="w-48 lg:w-64 flex-shrink-0 p-3 lg:p-4 border-r border-[var(--border)] sticky left-0 z-10 bg-[var(--card)] group-hover:bg-[var(--elevated)]/50 transition-colors flex items-center justify-between">
                  <div className="flex items-center gap-3 overflow-hidden">
                    <div 
                      className="w-8 h-8 rounded-md flex items-center justify-center text-lg shadow-sm"
                      style={{ backgroundColor: habit.categoryColor || '#FDECEF' }}
                    >
                      {habit.icon || habit.emoji || '📌'}
                    </div>
                    <div className="flex flex-col truncate">
                      <span className="text-sm font-medium truncate" title={habit.title}>{habit.title}</span>
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] uppercase font-semibold text-gray-500">{habit.categoryName || 'Basic'}</span>
                        {habit.currentStreak > 2 && (
                          <span className="text-[10px] text-orange-500 flex items-center"><Check className="w-3 h-3 mr-0.5"/> {habit.currentStreak} 🔥</span>
                        )}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Checkbox Cells */}
                <div className="flex">
                  {dates.map((date) => {
                    const habitLogs = logs[habit._id] || [];
                    const log = habitLogs.find(l => l.date === date);
                    const isCompleted = log?.completed || false;
                    const isToday = date === new Date().toISOString().split('T')[0];
                    
                    const dateObj = new Date(date + 'T00:00:00');
                    const todayObj = new Date();
                    todayObj.setHours(0,0,0,0);
                    
                    // Check if habit is scheduled for this day
                    const dayOfWeek = dateObj.getDay(); // 0 is Sunday, 6 is Saturday
                    const isScheduled = !habit.scheduleDays || habit.scheduleDays.length === 0 || habit.scheduleDays.includes(dayOfWeek);
                    
                    const isFuture = dateObj > todayObj;
                    const isPast = dateObj < todayObj;
                    const isMissed = isScheduled && isPast && !isCompleted;

                    return (
                      <div 
                        key={`${habit._id}-${date}`} 
                        className={cn(
                          "flex items-center justify-center w-12 h-full border-r border-[var(--border)] p-2 relative",
                          isToday && "bg-[var(--accent)]/5",
                          isMissed && "bg-red-500/5",
                          !isScheduled && !isCompleted && "opacity-30 bg-gray-100/50 dark:bg-gray-800/30"
                        )}
                      >
                         <button
                          disabled={isFuture || (!isScheduled && !isCompleted)}
                          className={cn(
                            "w-6 h-6 rounded-md flex items-center justify-center transition-all duration-200 z-10 relative",
                            isFuture ? "opacity-20 cursor-not-allowed bg-[var(--background)]" :
                            !isScheduled && !isCompleted ? "cursor-not-allowed bg-transparent border border-dashed border-gray-300 dark:border-gray-700" :
                            isCompleted 
                              ? "bg-[var(--success)] text-white shadow-sm shadow-[var(--accent)]/10 scale-110" 
                              : isMissed
                                ? "bg-red-500/10 text-red-500/50 hover:bg-red-500/20 hover:text-red-500 text-xs"
                                : "bg-[var(--elevated)] hover:bg-[var(--border)] text-transparent hover:text-[var(--muted)]"
                          )}
                          onClick={() => onToggle(habit._id, date, !isCompleted)}
                          title={!isScheduled && !isCompleted ? "Not Scheduled" : undefined}
                        >
                          {isCompleted ? (
                             <Check size={14} className="opacity-100" strokeWidth={3} />
                          ) : isMissed ? (
                             <span className="opacity-100 text-[10px] font-bold">×</span>
                          ) : !isScheduled ? (
                             <span className="opacity-50 text-[10px] font-bold">-</span>
                          ) : (
                             <Check size={14} className="opacity-0" strokeWidth={3} />
                          )}
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
