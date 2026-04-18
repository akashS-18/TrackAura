'use client';

import * as React from 'react';
import { Bell, X, Check, CheckCheck, Flame, Zap, AlertTriangle, TrendingDown, Clock } from 'lucide-react';
import { useNotificationStore, NotificationData } from '../../store/notificationStore';

const triggerConfig: Record<string, { icon: React.ReactNode; color: string; label: string }> = {
  BURNOUT_WARNING: {
    icon: <Flame size={14} />,
    color: '#EF4444',
    label: 'Burnout Warning',
  },
  STREAK_RISK: {
    icon: <Zap size={14} />,
    color: '#F59E0B',
    label: 'Streak at Risk',
  },
  HABIT_RISK: {
    icon: <AlertTriangle size={14} />,
    color: '#F97316',
    label: 'Habit Risk',
  },
  LOW_CONSISTENCY: {
    icon: <TrendingDown size={14} />,
    color: '#8B5CF6',
    label: 'Low Consistency',
  },
  REMINDER_OPTIMIZATION: {
    icon: <Clock size={14} />,
    color: '#3B82F6',
    label: 'Reminder Tip',
  },
};

function timeAgo(dateStr: string): string {
  const now = new Date();
  const date = new Date(dateStr);
  const diff = Math.floor((now.getTime() - date.getTime()) / 1000);

  if (diff < 60) return 'just now';
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
  return `${Math.floor(diff / 86400)}d ago`;
}

function NotificationItem({
  notification,
  onMarkRead,
  onDelete,
}: {
  notification: NotificationData;
  onMarkRead: (id: string) => void;
  onDelete: (id: string) => void;
}) {
  const config = triggerConfig[notification.trigger] || triggerConfig.REMINDER_OPTIMIZATION;

  return (
    <div
      className={`relative p-3 rounded-lg border transition-all ${
        notification.isRead
          ? 'bg-gray-50 dark:bg-gray-800/30 border-gray-100 dark:border-gray-800 opacity-70'
          : 'bg-white dark:bg-gray-800/80 border-gray-200 dark:border-gray-700 shadow-sm'
      }`}
    >
      <div className="flex items-start gap-3">
        {/* Trigger icon */}
        <div
          className="w-8 h-8 rounded-full flex items-center justify-center shrink-0 mt-0.5"
          style={{ backgroundColor: `${config.color}20`, color: config.color }}
        >
          {config.icon}
        </div>

        {/* Content */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <span
              className="text-[10px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded"
              style={{ backgroundColor: `${config.color}15`, color: config.color }}
            >
              {config.label}
            </span>
            <span className="text-[10px] text-gray-400">{timeAgo(notification.createdAt)}</span>
          </div>
          <p className="text-sm text-gray-700 dark:text-gray-300 leading-relaxed">
            {notification.message}
          </p>
        </div>

        {/* Actions */}
        <div className="flex items-center gap-1 shrink-0">
          {!notification.isRead && (
            <button
              onClick={() => onMarkRead(notification._id)}
              className="p-1 rounded hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-400 hover:text-green-500 transition-colors"
              title="Mark as read"
            >
              <Check size={14} />
            </button>
          )}
          <button
            onClick={() => onDelete(notification._id)}
            className="p-1 rounded hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-400 hover:text-red-500 transition-colors"
            title="Dismiss"
          >
            <X size={12} />
          </button>
        </div>
      </div>

      {/* Unread indicator dot */}
      {!notification.isRead && (
        <div
          className="absolute top-3 right-3 w-2 h-2 rounded-full"
          style={{ backgroundColor: config.color }}
        />
      )}
    </div>
  );
}

export function NotificationPanel() {
  const [isOpen, setIsOpen] = React.useState(false);
  const panelRef = React.useRef<HTMLDivElement>(null);
  const {
    notifications,
    unreadCount,
    isLoading,
    fetchNotifications,
    generateNotification,
    markAsRead,
    markAllAsRead,
    deleteNotification,
  } = useNotificationStore();

  // Fetch notifications on mount & auto-generate
  React.useEffect(() => {
    fetchNotifications();
    // Auto-trigger a check (throttled on backend)
    generateNotification();
  }, [fetchNotifications, generateNotification]);

  // Close on click outside
  React.useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (panelRef.current && !panelRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    }
    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isOpen]);

  return (
    <div className="relative" ref={panelRef}>
      {/* Bell button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="relative p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
        title="Notifications"
        id="notification-bell"
      >
        <Bell size={20} className="text-gray-600 dark:text-gray-400" />
        {unreadCount > 0 && (
          <span className="absolute -top-0.5 -right-0.5 w-5 h-5 bg-red-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center animate-pulse">
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        )}
      </button>

      {/* Dropdown panel */}
      {isOpen && (
        <div
          className="absolute right-0 top-full mt-2 w-96 max-h-[480px] bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl shadow-2xl z-50 flex flex-col overflow-hidden"
          style={{ animation: 'fadeIn 0.15s ease-out' }}
        >
          {/* Header */}
          <div className="px-4 py-3 border-b border-gray-100 dark:border-gray-800 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <h3 className="text-sm font-bold text-gray-800 dark:text-gray-200">
                Smart Alerts
              </h3>
              <span className="text-[10px] bg-gradient-to-r from-purple-500 to-green-500 text-white px-1.5 py-0.5 rounded-full font-bold uppercase">
                AsHH
              </span>
            </div>
            {unreadCount > 0 && (
              <button
                onClick={markAllAsRead}
                className="text-[11px] text-green-500 hover:text-green-600 font-medium flex items-center gap-1"
              >
                <CheckCheck size={12} /> Mark all read
              </button>
            )}
          </div>

          {/* Notification list */}
          <div className="flex-1 overflow-y-auto p-3 space-y-2">
            {isLoading && notifications.length === 0 ? (
              <div className="flex items-center justify-center py-8 text-gray-400 text-sm">
                <div className="animate-spin w-5 h-5 border-2 border-gray-300 border-t-purple-500 rounded-full mr-2" />
                Checking your habits...
              </div>
            ) : notifications.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-8 text-center">
                <div className="w-12 h-12 rounded-full bg-green-50 dark:bg-green-900/20 flex items-center justify-center mb-3">
                  <Check size={20} className="text-green-500" />
                </div>
                <p className="text-sm font-medium text-gray-700 dark:text-gray-300">
                  You&apos;re on track!
                </p>
                <p className="text-xs text-gray-400 mt-1">
                  No alerts right now. Keep going!
                </p>
              </div>
            ) : (
              notifications.map((n) => (
                <NotificationItem
                  key={n._id}
                  notification={n}
                  onMarkRead={markAsRead}
                  onDelete={deleteNotification}
                />
              ))
            )}
          </div>

          {/* Footer */}
          {notifications.length > 0 && (
            <div className="px-4 py-2 border-t border-gray-100 dark:border-gray-800 text-center">
              <p className="text-[10px] text-gray-400">
                Powered by AsHH Intelligence Engine
              </p>
            </div>
          )}
        </div>
      )}

      {/* Inline animation style */}
      <style jsx>{`
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(-4px); }
          to { opacity: 1; transform: translateY(0); }
        }
      `}</style>
    </div>
  );
}
