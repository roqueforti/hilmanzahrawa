'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { Bell, CheckCheck } from 'lucide-react';
import RadarShell from '@/components/radar/RadarShell';

interface NotificationRow {
  id: string;
  job_id: string | null;
  notification_type: string;
  title: string;
  message: string;
  is_read: boolean;
  created_at: string;
}

export default function NotificationsPage() {
  const [items, setItems] = useState<NotificationRow[]>([]);
  const [loading, setLoading] = useState(true);

  async function load() {
    setLoading(true);
    try {
      const res = await fetch('/api/radar/notifications');
      if (res.ok) {
        const d = await res.json();
        setItems(d.notifications || []);
      }
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function markAllRead() {
    await fetch('/api/radar/notifications', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ mark_all_read: true }),
    });
    load();
  }

  async function markRead(id: string) {
    await fetch('/api/radar/notifications', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id }),
    });
    load();
  }

  return (
    <RadarShell
      title="Notifications"
      subtitle="High-match discoveries, follow-up reminders, and source sync alerts"
      actions={
        <button
          onClick={markAllRead}
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
        >
          <CheckCheck size={14} /> Mark All Read
        </button>
      }
    >
      {loading ? (
        <div className="h-40 animate-pulse rounded-xl border border-slate-200 bg-white" />
      ) : items.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-300 bg-white p-10 text-center text-sm text-slate-500">
          No notifications yet.
        </div>
      ) : (
        <div className="space-y-2.5">
          {items.map((n) => (
            <div
              key={n.id}
              className={`flex items-start justify-between gap-3 rounded-xl border p-4 ${
                n.is_read ? 'border-slate-200 bg-white' : 'border-sky-200 bg-sky-50/40'
              }`}
            >
              <div className="flex items-start gap-3">
                <Bell size={16} className={n.is_read ? 'text-slate-400 mt-0.5' : 'text-sky-600 mt-0.5'} />
                <div>
                  <div className="text-sm font-semibold text-slate-900">{n.title}</div>
                  <div className="text-xs text-slate-600">{n.message}</div>
                  <div className="mt-1 text-[11px] text-slate-400">
                    {n.notification_type} · {new Date(n.created_at).toLocaleString('en-US', { timeZone: 'Asia/Jakarta' })} WIB
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-2">
                {n.job_id && (
                  <Link
                    href={`/radar/jobs/${n.job_id}`}
                    className="rounded-md bg-slate-900 px-2.5 py-1 text-xs font-medium text-white"
                  >
                    View Job
                  </Link>
                )}
                {!n.is_read && (
                  <button
                    onClick={() => markRead(n.id)}
                    className="rounded-md border border-slate-300 px-2.5 py-1 text-xs font-medium text-slate-600"
                  >
                    Mark Read
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </RadarShell>
  );
}
