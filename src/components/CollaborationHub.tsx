import React, { useEffect, useState } from 'react';
import { Users, Send, MessageSquare, CheckCircle2, ShieldAlert, UserCheck, HandHelping } from 'lucide-react';
import { apiRequest } from '../lib/api';
import type { CollaborationRequestRecord, OnlineUserItem, UserProfile } from '../../shared/types';

interface Props {
  user: UserProfile | null;
  isGuest: boolean;
  onlineUsers: OnlineUserItem[];
  availability: 'available' | 'focus';
  statusText: string;
  initialRecipientId?: string | null;
  onUpdatePresence: (next: { availability?: 'available' | 'focus'; statusText?: string }) => Promise<void>;
}

function initials(name: string): string {
  const parts = name.trim().split(/\s+/);
  return ((parts[0]?.[0] || '') + (parts[1]?.[0] || parts[0]?.[1] || '')).toUpperCase() || 'DS';
}

export const CollaborationHub: React.FC<Props> = ({
  user,
  isGuest,
  onlineUsers,
  availability,
  statusText,
  initialRecipientId,
  onUpdatePresence,
}) => {
  const [requests, setRequests] = useState<CollaborationRequestRecord[]>([]);
  const [recipientId, setRecipientId] = useState<string>(initialRecipientId || '');
  const [category, setCategory] = useState<'help' | 'group_work' | 'project_partner'>('group_work');
  const [topic, setTopic] = useState('');
  const [message, setMessage] = useState('');
  const [replyDrafts, setReplyDrafts] = useState<Record<string, string>>({});
  const [myStatusDraft, setMyStatusDraft] = useState(statusText);
  const [toast, setToast] = useState('');

  const loadRequests = async () => {
    if (isGuest || !user) return;
    const res = await apiRequest<{ requests: CollaborationRequestRecord[] }>('/api/collaboration/requests');
    setRequests(res.data.requests);
  };

  useEffect(() => {
    if (initialRecipientId) setRecipientId(initialRecipientId);
  }, [initialRecipientId]);

  useEffect(() => {
    setMyStatusDraft(statusText);
  }, [statusText]);

  useEffect(() => {
    loadRequests();
    const id = window.setInterval(loadRequests, 15000);
    return () => window.clearInterval(id);
  }, [user, isGuest]);

  if (isGuest || !user) {
    return (
      <div className="hc-surface rounded-2xl border border-slate-200 bg-white p-6 text-center space-y-2 shadow-sm">
        <Users className="mx-auto h-8 w-8 text-teal-700" />
        <h2 className="text-lg font-extrabold text-slate-900">Sign In to Collaborate</h2>
        <p className="text-sm text-slate-600">
          Create or sign in to an account to see classmates and teachers online, join study groups, and reach out for help.
        </p>
      </div>
    );
  }

  const handleSubmitRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!topic.trim() || !message.trim()) return;
    const res = await apiRequest('/api/collaboration/requests', {
      method: 'POST',
      body: JSON.stringify({
        recipientId: recipientId || null,
        category,
        topic: topic.trim(),
        message: message.trim(),
      }),
    });
    setTopic('');
    setMessage('');
    setToast(res.message);
    await loadRequests();
  };

  const handleReply = async (reqId: string) => {
    const text = (replyDrafts[reqId] || '').trim();
    if (!text) return;
    await apiRequest(`/api/collaboration/requests/${reqId}/replies`, {
      method: 'POST',
      body: JSON.stringify({ message: text }),
    });
    setReplyDrafts({ ...replyDrafts, [reqId]: '' });
    await loadRequests();
  };

  const handleStatusChange = async (reqId: string, nextStatus: 'accepted' | 'resolved') => {
    await apiRequest(`/api/collaboration/requests/${reqId}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status: nextStatus }),
    });
    setToast(`Collaboration marked as ${nextStatus}.`);
    await loadRequests();
  };

  return (
    <div className="space-y-6">
      {toast && (
        <div className="flex items-center justify-between rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-sm font-bold text-emerald-900">
          <span className="inline-flex items-center gap-1.5">
            <CheckCircle2 className="h-4 w-4" /> {toast}
          </span>
          <button type="button" onClick={() => setToast('')} className="text-xs underline">
            Dismiss
          </button>
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Left Column: Logged User Profile + Online People */}
        <div className="space-y-4 lg:col-span-5">
          {/* Your Live Profile Card */}
          <div className="hc-surface rounded-2xl border border-teal-200 bg-white p-5 shadow-sm space-y-3">
            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-teal-700 text-base font-extrabold text-white">
                {initials(user.displayName)}
              </div>
              <div>
                <div className="font-extrabold text-slate-900">{user.displayName}</div>
                <div className="text-xs text-slate-500">
                  @{user.username} • <span className="capitalize font-semibold text-teal-800">{user.role}</span> • Path: {user.learningPath}
                </div>
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => onUpdatePresence({ availability: availability === 'available' ? 'focus' : 'available' })}
                className={`rounded-lg border px-3 py-1.5 text-xs font-bold ${
                  availability === 'available'
                    ? 'border-emerald-500 bg-emerald-50 text-emerald-900'
                    : 'border-amber-400 bg-amber-50 text-amber-950'
                }`}
              >
                {availability === 'available' ? '🟢 Available to Collaborate' : '🟡 Focus Mode'}
              </button>
            </div>

            <form
              onSubmit={async (e) => {
                e.preventDefault();
                await onUpdatePresence({ statusText: myStatusDraft.trim() || 'Learning on DigiSpark' });
                setToast('Updated your live status.');
              }}
              className="flex gap-2"
            >
              <input
                type="text"
                aria-label="Your live study status"
                value={myStatusDraft}
                onChange={(e) => setMyStatusDraft(e.target.value)}
                placeholder="What are you working on?"
                className="flex-1 rounded-lg border border-slate-300 px-3 py-1.5 text-xs"
              />
              <button type="submit" className="rounded-lg bg-slate-800 px-3 py-1.5 text-xs font-bold text-white hover:bg-slate-900">
                Save
              </button>
            </form>
          </div>

          {/* Online Users Directory */}
          <div className="hc-surface rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="flex items-center gap-2 text-base font-extrabold text-slate-900">
                <Users className="h-4 w-4 text-teal-700" /> People Online Now
              </h2>
              <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-extrabold text-emerald-900">
                {onlineUsers.length} online
              </span>
            </div>

            <div className="space-y-2">
              {onlineUsers.map((person) => (
                <div
                  key={person.id}
                  className="flex items-center justify-between gap-2 rounded-xl border border-slate-200 bg-slate-50 p-3"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className="relative flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-teal-700 text-xs font-extrabold text-white">
                      {initials(person.displayName)}
                      <span
                        className={`absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full border-2 border-white ${
                          person.availability === 'available' ? 'bg-emerald-500' : 'bg-amber-400'
                        }`}
                      />
                    </div>
                    <div className="min-w-0">
                      <div className="truncate text-xs font-bold text-slate-900">
                        {person.displayName} {person.isMe && <span className="text-teal-700">(You)</span>}
                      </div>
                      <div className="truncate text-[11px] text-slate-500">
                        <span className="capitalize font-semibold">{person.role}</span> • {person.statusText}
                      </div>
                    </div>
                  </div>

                  {!person.isMe && (
                    <button
                      type="button"
                      onClick={() => {
                        setRecipientId(person.id);
                        setToast(`Selected ${person.displayName} — write your collaboration message on the right!`);
                      }}
                      className="shrink-0 rounded-lg bg-teal-700 px-2.5 py-1.5 text-[11px] font-bold text-white hover:bg-teal-800"
                    >
                      Reach Out
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Column: Reach Out Composer + Group Work & Help Feed */}
        <div className="space-y-5 lg:col-span-7">
          <form onSubmit={handleSubmitRequest} className="hc-surface rounded-2xl border border-teal-200 bg-white p-5 shadow-sm space-y-3">
            <h2 className="flex items-center gap-2 text-base font-extrabold text-slate-900">
              <HandHelping className="h-5 w-5 text-teal-700" /> Reach Out for Help, Study Group or Project Work
            </h2>
            <p className="text-xs text-slate-600">
              All collaboration threads are safe and moderated by teachers and administrators.
            </p>

            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-bold text-slate-700">Reach Out To</label>
                <select
                  value={recipientId}
                  onChange={(e) => setRecipientId(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
                >
                  <option value="">Open Study Group (Anyone Online / Teachers)</option>
                  {onlineUsers
                    .filter((u) => !u.isMe)
                    .map((u) => (
                      <option key={u.id} value={u.id}>
                        Direct to {u.displayName} ({u.role})
                      </option>
                    ))}
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold text-slate-700">Purpose</label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value as typeof category)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
                >
                  <option value="group_work">Group Study / Practice Together</option>
                  <option value="help">Ask for Help on a Lesson</option>
                  <option value="project_partner">Find a Project Partner</option>
                </select>
              </div>
            </div>

            <input
              type="text"
              required
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              placeholder="Topic (e.g. Spreadsheets =SUM formula or Escape Room Mission 5)"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
            <textarea
              rows={2}
              required
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Write how you'd like to collaborate or what you need help with..."
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 rounded-xl bg-teal-700 px-5 py-2 text-xs font-bold text-white hover:bg-teal-800"
            >
              <Send className="h-3.5 w-3.5" /> Send Collaboration Request
            </button>
          </form>

          {/* Active Threads */}
          <div className="space-y-3">
            <h3 className="flex items-center gap-2 text-sm font-extrabold uppercase tracking-wider text-slate-500">
              <MessageSquare className="h-4 w-4" /> Active Help & Group Threads ({requests.length})
            </h3>
            {requests.length === 0 ? (
              <div className="hc-surface rounded-2xl border border-slate-200 bg-white p-6 text-center text-sm text-slate-500">
                No collaboration threads yet — start a study group or ask a question above!
              </div>
            ) : (
              requests.map((cr) => (
                <div key={cr.id} className="hc-surface rounded-2xl border border-slate-200 bg-white p-4 shadow-sm space-y-3">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <div className="flex flex-wrap items-center gap-1.5 text-xs">
                        <span className="rounded-full bg-teal-100 px-2 py-0.5 font-bold uppercase text-[10px] text-teal-900">
                          {cr.category.replace('_', ' ')}
                        </span>
                        <span className="font-bold text-slate-900">{cr.senderName}</span>
                        {cr.recipientName && (
                          <span className="text-slate-500">→ {cr.recipientName}</span>
                        )}
                        <span
                          className={`rounded-full px-2 py-0.5 text-[10px] font-bold capitalize ${
                            cr.status === 'resolved'
                              ? 'bg-emerald-100 text-emerald-900'
                              : cr.status === 'accepted'
                              ? 'bg-indigo-100 text-indigo-900'
                              : 'bg-amber-100 text-amber-900'
                          }`}
                        >
                          {cr.status}
                        </span>
                      </div>
                      <h4 className="mt-1 text-sm font-extrabold text-slate-900">{cr.topic}</h4>
                      <p className="mt-0.5 text-xs text-slate-700">{cr.message}</p>
                    </div>
                    <div className="flex gap-1.5">
                      {cr.status === 'open' && (
                        <button
                          type="button"
                          onClick={() => handleStatusChange(cr.id, 'accepted')}
                          className="inline-flex items-center gap-1 rounded-lg bg-indigo-700 px-2.5 py-1 text-[11px] font-bold text-white hover:bg-indigo-800"
                        >
                          <UserCheck className="h-3 w-3" /> Join / Help
                        </button>
                      )}
                      {cr.status !== 'resolved' && (
                        <button
                          type="button"
                          onClick={() => handleStatusChange(cr.id, 'resolved')}
                          className="rounded-lg border border-emerald-300 bg-emerald-50 px-2.5 py-1 text-[11px] font-bold text-emerald-900 hover:bg-emerald-100"
                        >
                          Resolve
                        </button>
                      )}
                      <button
                        type="button"
                        title="Report concern to moderators"
                        onClick={async () => {
                          await apiRequest('/api/incidents', {
                            method: 'POST',
                            body: JSON.stringify({
                              category: 'safety_concern',
                              description: `Flagged collaboration thread ${cr.id}: "${cr.topic}"`,
                            }),
                          });
                          setToast('Reported thread for moderator review.');
                        }}
                        className="rounded-lg border border-slate-200 p-1 text-slate-400 hover:text-rose-700"
                      >
                        <ShieldAlert className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>

                  {/* Replies */}
                  {cr.replies.length > 0 && (
                    <div className="space-y-1.5 border-l-2 border-teal-200 pl-3">
                      {cr.replies.map((rp) => (
                        <div key={rp.id} className="rounded-lg bg-slate-50 px-3 py-2 text-xs">
                          <span className="font-bold text-slate-900">{rp.senderName}</span>{' '}
                          <span className="text-[10px] uppercase text-teal-800">({rp.senderRole})</span>:{' '}
                          <span className="text-slate-700">{rp.message}</span>
                        </div>
                      ))}
                    </div>
                  )}

                  {cr.status !== 'resolved' && (
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={replyDrafts[cr.id] || ''}
                        onChange={(e) => setReplyDrafts({ ...replyDrafts, [cr.id]: e.target.value })}
                        placeholder="Write a helpful reply..."
                        className="flex-1 rounded-lg border border-slate-300 px-3 py-1.5 text-xs"
                      />
                      <button
                        type="button"
                        onClick={() => handleReply(cr.id)}
                        className="rounded-lg bg-teal-700 px-3 py-1.5 text-xs font-bold text-white hover:bg-teal-800"
                      >
                        Reply
                      </button>
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
