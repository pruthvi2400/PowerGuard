import React, { useState, useEffect } from 'react';
import { 
  Bell, 
  CheckCheck, 
  Clock, 
  AlertCircle, 
  ShieldCheck, 
  Scale, 
  ArrowRight,
  Filter,
  CheckCircle2,
  AlertTriangle,
  Info
} from 'lucide-react';
import { User, NotificationItem } from '../../types';
import { notificationsApi } from '../../services/api';
import { Button } from '../../components/common/Button';
import { Badge } from '../../components/common/Badge';

interface NotificationsViewProps {
  currentUser: User;
  onNavigate: (view: string, id?: string) => void;
}

export const NotificationsView: React.FC<NotificationsViewProps> = ({ currentUser, onNavigate }) => {
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [filter, setFilter] = useState<'all' | 'unread'>('all');

  const loadNotifications = async () => {
    setIsLoading(true);
    try {
      const res = await notificationsApi.list(currentUser.id);
      if (res.success && res.data) {
        setNotifications(res.data);
      }
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadNotifications();
  }, [currentUser.id]);

  const handleMarkAllRead = async () => {
    await notificationsApi.markAllRead(currentUser.id);
    await loadNotifications();
  };

  const handleNotificationClick = async (notif: NotificationItem) => {
    await notificationsApi.markRead(notif.id);
    if (notif.link) {
      const [view, id] = notif.link.split('/');
      onNavigate(view, id);
    }
  };

  const filtered = notifications.filter(n => filter === 'all' || !n.read);
  const unreadCount = notifications.filter(n => !n.read).length;

  return (
    <div className="max-w-3xl mx-auto space-y-6 pb-12">
      
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-slate-100">
              Notification Center
            </h1>
            {unreadCount > 0 && (
              <Badge status="operational" label={`${unreadCount} New Alerts`} />
            )}
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Operational updates on feeder corroboration, restoration confirmations, and claim readiness.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex items-center bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-1 text-xs shadow-2xs">
            <button
              onClick={() => setFilter('all')}
              className={`px-3 py-1 rounded-md transition-colors cursor-pointer font-medium ${filter === 'all' ? 'bg-sky-50 dark:bg-sky-950 text-sky-700 dark:text-sky-300 font-bold' : 'text-slate-500 hover:text-slate-900'}`}
            >
              All ({notifications.length})
            </button>
            <button
              onClick={() => setFilter('unread')}
              className={`px-3 py-1 rounded-md transition-colors cursor-pointer font-medium ${filter === 'unread' ? 'bg-sky-50 dark:bg-sky-950 text-sky-700 dark:text-sky-300 font-bold' : 'text-slate-500 hover:text-slate-900'}`}
            >
              Unread ({unreadCount})
            </button>
          </div>

          {unreadCount > 0 && (
            <Button size="sm" variant="outline" onClick={handleMarkAllRead} icon={<CheckCheck className="w-3.5 h-3.5" />}>
              Mark All Read
            </Button>
          )}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="p-12 text-center bg-white dark:bg-slate-900 border border-dashed border-slate-200 dark:border-slate-800 rounded-2xl space-y-2 text-xs text-slate-400">
          <Bell className="w-8 h-8 text-slate-300 dark:text-slate-600 mx-auto" />
          <p>No notifications to display in this view.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map(notif => {
            let indicatorBg = 'bg-sky-500';
            if (notif.type === 'outage_restored') indicatorBg = 'bg-emerald-500';
            if (notif.type === 'compensation_status_changed') indicatorBg = 'bg-amber-500';
            if (notif.type === 'outage_reported') indicatorBg = 'bg-sky-600';

            return (
              <div
                key={notif.id}
                onClick={() => handleNotificationClick(notif)}
                className={`p-4 rounded-xl border transition-all cursor-pointer shadow-2xs ${
                  notif.read
                    ? 'bg-white/80 dark:bg-slate-900/40 border-slate-200 dark:border-slate-800 hover:border-slate-300 text-slate-600 dark:text-slate-400'
                    : 'bg-white dark:bg-slate-900 border-sky-300 dark:border-sky-800/80 hover:border-sky-400 text-slate-900 dark:text-slate-100'
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className={`w-2 h-2 rounded-full shrink-0 ${indicatorBg}`} />
                      <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">{notif.title}</h3>
                      <span className="text-[10px] font-mono uppercase px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400">
                        {notif.type.replace(/_/g, ' ')}
                      </span>
                    </div>
                    <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed pl-4">{notif.message}</p>
                  </div>

                  <span className="text-[11px] font-mono text-slate-400 shrink-0">
                    {new Date(notif.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      )}

    </div>
  );
};
