import React, { useEffect, useState } from 'react';
import { Bell, CheckCheck, Sparkles } from 'lucide-react';
import { apiRequest, getStoredToken } from '../lib/api';
import type { NotificationRecord } from '../../shared/types';

interface Props {
  enabled: boolean;
  onNavigateTab?: (tab: string) => void;
}

export const NotificationBell: React.FC<Props> = ({ enabled, onNavigateTab }) => {
  const [open, setOpen] = useState(false);
  const [items, setItems] = useState<NotificationRecord[]>([]);
  const [unread, setUnread] = useState(0);

  const loadNotifications = async () => {
    if (!enabled) return;
    try {
      const res = await apiRequest<{ notifications: NotificationRecord[]; unreadCount: number }>('/api/notifications');
      setItems(res.data.notifications);
      setUnread(res.data.unreadCount);
    } catch {
      // ignore offline
    }
  };

  useEffect(() => {
    if (!enabled) return;
    loadNotifications();

    const token = getStoredToken();
    if (!token || typeof EventSource === 'undefined') return;

    const es = new EventSource(`/api/notifications/stream?token=${encodeURIComponent(token)}`);
    const handleEvent = (ev: MessageEvent) => {
      try {
        const notif = JSON.parse(ev.data) as NotificationRecord;
        setItems((prev) => [notif, ...prev.filter((p) => p.id !== notif.id)].slice(0, 40));
        setUnread((u) => u + 1);
      } catch {
        // ignore malformed event
      }
    };
    es.addEventListener('notification', handleEvent as EventListener);
    return () => {
      es.removeEventListener('notification', handleEvent as EventListener);
      es.close();
    };
  }, [enabled]);

  if (!enabled) return null;

  const markAllRead = async () => {
    try {
      await apiRequest('/api/notifications/read-all', { method: 'PATCH' });
      const now = new Date().toISOString();
      setItems((prev) => prev.map((n) => ({ ...n, readAt: n.readAt || now })));
      setUnread(0);
    } catch {
      // ignore offline
    }
  };

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-label="Notifications"
        className="relative inline-flex items-center gap-1 rounded-md border border-slate-300 bg-white px-2 py-1 font-semibold text-slate-700 hover:bg-slate-100"
      >
        <Bell className="h-3.5 w-3.5" />
        {unread > 0 && (
          <span className="inline-flex h-4 min-w-[16px] items-center justify-center rounded-full bg-rose-600 px-1 text-[10px] font-extrabold text-white">
            {unread > 9 ? '9+' : unread}
          </span>
        )}
      </button>

      {open && (
        <div className="hc-surface absolute right-0 top-9 z-50 w-80 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xl">
          <div className="flex items-center justify-between border-b border-slate-200 px-3 py-2.5">
            <span className="text-xs font-extrabold text-slate-900">Live Notifications</span>
            {unread > 0 && (
              <button
                type="button"
                onClick={markAllRead}
                className="inline-flex items-center gap-1 text-[11px] font-bold text-teal-700 hover:underline"
              >
                <CheckCheck className="h-3.5 w-3.5" /> Mark all read
              </button>
            )}
          </div>
          <div className="max-h-72 overflow-y-auto divide-y divide-slate-100">
            {items.length === 0 ? (
              <div className="p-4 text-center text-xs text-slate-500">
                You're all caught up! Live alerts for assignments, graded projects, and live sessions appear here.
              </div>
            ) : (
              items.map((n) => (
                <button
                  key={n.id}
                  type="button"
                  onClick={() => {
                    setOpen(false);
                    if (n.linkTab && onNavigateTab) onNavigateTab(n.linkTab);
                  }}
                  className={`block w-full px-3 py-2.5 text-left transition hover:bg-teal-50/60 ${
                    !n.readAt ? 'bg-teal-50/40' : ''
                  }`}
                >
                  <div className="flex items-center gap-1.5 text-xs font-bold text-slate-900">
                    <Sparkles className="h-3 w-3 shrink-0 text-teal-600" />
                    <span className="truncate">{n.title}</span>
                  </div>
                  <p className="mt-0.5 text-[11px] leading-snug text-slate-600">{n.body}</p>
                  <div className="mt-1 text-[10px] text-slate-400">
                    {new Date(n.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </div>
                </button>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
};
