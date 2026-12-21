import React, { useState } from 'react';
import { ShieldCheck, KeyRound, CheckCircle2, Printer, Clock, Award, Target } from 'lucide-react';
import { apiRequest } from '../lib/api';
import type { GuardianOverview, UserProfile } from '../../shared/types';

interface Props {
  user: UserProfile | null;
  isGuest: boolean;
}

export const GuardianPortal: React.FC<Props> = ({ user, isGuest }) => {
  const [myCode, setMyCode] = useState('');
  const [linkCode, setLinkCode] = useState('');
  const [guardianName, setGuardianName] = useState('');
  const [guardianContact, setGuardianContact] = useState('');
  const [consentChecked, setConsentChecked] = useState(false);
  const [weeklyGoal, setWeeklyGoal] = useState(60);
  const [overview, setOverview] = useState<GuardianOverview | null>(null);
  const [msg, setMsg] = useState('');

  const generateCode = async () => {
    try {
      const res = await apiRequest<{ linkCode: string; weeklyGoalMinutes: number }>('/api/guardian/link-code', {
        method: 'POST',
      });
      setMyCode(res.data.linkCode);
      setLinkCode(res.data.linkCode);
      setWeeklyGoal(res.data.weeklyGoalMinutes);
      setMsg('Share this Guardian Link Code with a parent or guardian to connect and monitor progress.');
    } catch (err) {
      setMsg(err instanceof Error ? err.message : 'Unable to generate code.');
    }
  };

  const handleVerifyGuardian = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await apiRequest<{ overview: GuardianOverview }>('/api/guardian/verify', {
        method: 'POST',
        body: JSON.stringify({
          linkCode,
          guardianName,
          guardianContact,
          affirmativeConsent: consentChecked,
          weeklyGoalMinutes: weeklyGoal,
        }),
      });
      setOverview(res.data.overview);
      setMsg('Guardian verified and linked! Weekly goal saved.');
    } catch (err) {
      setMsg(err instanceof Error ? err.message : 'Verification failed.');
    }
  };

  const handleLookupOverview = async () => {
    if (!linkCode.trim()) return;
    try {
      const res = await apiRequest<{ overview: GuardianOverview }>(
        `/api/guardian/overview/${encodeURIComponent(linkCode.trim())}`
      );
      setOverview(res.data.overview);
      setWeeklyGoal(res.data.overview.weeklyGoalMinutes);
      setMsg('Guardian progress digest loaded.');
    } catch (err) {
      setMsg(err instanceof Error ? err.message : 'Guardian code not found.');
    }
  };

  const updateGoal = async () => {
    if (!linkCode.trim()) return;
    try {
      await apiRequest(`/api/guardian/goal/${encodeURIComponent(linkCode.trim())}`, {
        method: 'PATCH',
        body: JSON.stringify({ weeklyGoalMinutes: weeklyGoal }),
      });
      setMsg(`Weekly learning goal updated to ${weeklyGoal} minutes/week.`);
      await handleLookupOverview();
    } catch (err) {
      setMsg(err instanceof Error ? err.message : 'Unable to update goal.');
    }
  };

  return (
    <div className="space-y-6">
      <div className="hc-surface rounded-2xl border border-teal-200 bg-white p-6 shadow-sm space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="flex items-center gap-2 text-xl font-extrabold text-slate-900">
              <ShieldCheck className="h-6 w-6 text-teal-700" /> Parent & Guardian Portal
            </h1>
            <p className="text-xs text-slate-600">
              Securely verify under-18 consent, track mastery progress, set healthy weekly study goals, and print learning digests.
            </p>
          </div>
          {!isGuest && user && (
            <button
              type="button"
              onClick={generateCode}
              className="inline-flex items-center gap-1.5 rounded-xl bg-teal-700 px-4 py-2 text-xs font-bold text-white hover:bg-teal-800"
            >
              <KeyRound className="h-4 w-4" /> Get My Guardian Link Code
            </button>
          )}
        </div>

        {myCode && (
          <div className="rounded-xl border border-teal-200 bg-teal-50 p-3 text-xs text-teal-950">
            Your Guardian Link Code:{' '}
            <code className="rounded bg-white px-2 py-0.5 font-mono text-sm font-extrabold text-teal-800">{myCode}</code>
          </div>
        )}

        {msg && <div className="rounded-lg bg-slate-100 px-3 py-2 text-xs font-semibold text-slate-800">{msg}</div>}

        <div className="grid gap-6 lg:grid-cols-2">
          <form onSubmit={handleVerifyGuardian} className="rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-3">
            <div className="text-xs font-extrabold uppercase tracking-wide text-slate-700">
              Verify Guardian Consent & Connect
            </div>
            <input
              required
              value={linkCode}
              onChange={(e) => setLinkCode(e.target.value)}
              placeholder="Enter Guardian Link Code (e.g. GRD-A1B2C3)"
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-mono"
            />
            <input
              required
              value={guardianName}
              onChange={(e) => setGuardianName(e.target.value)}
              placeholder="Parent / Guardian Full Name"
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs"
            />
            <input
              required
              value={guardianContact}
              onChange={(e) => setGuardianContact(e.target.value)}
              placeholder="Phone or Email (stored minimally for consent records)"
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs"
            />
            <label className="flex items-start gap-2 text-xs text-slate-700">
              <input
                type="checkbox"
                checked={consentChecked}
                onChange={(e) => setConsentChecked(e.target.checked)}
                className="mt-0.5"
              />
              <span>
                I confirm I am the parent or legal guardian and give affirmative consent for this learner to use DigiSpark.
              </span>
            </label>
            <div className="flex flex-wrap gap-2">
              <button
                type="submit"
                className="rounded-lg bg-teal-700 px-4 py-2 text-xs font-bold text-white hover:bg-teal-800"
              >
                Verify & Connect Guardian
              </button>
              <button
                type="button"
                onClick={handleLookupOverview}
                className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-bold text-slate-700 hover:bg-slate-100"
              >
                View Existing Digest
              </button>
            </div>
          </form>

          {overview ? (
            <div className="rounded-xl border border-emerald-200 bg-white p-5 space-y-4 shadow-xs">
              <div className="flex items-center justify-between">
                <div>
                  <div className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700">
                    <CheckCircle2 className="h-3.5 w-3.5" /> Connected to {overview.learnerName}
                  </div>
                  <div className="text-xs text-slate-500">
                    @{overview.username} • Path: {overview.learningPath.toUpperCase()} • Consent: {overview.consentStatus}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="no-print inline-flex items-center gap-1 rounded-lg border border-slate-300 px-2.5 py-1 text-xs font-bold text-slate-700"
                >
                  <Printer className="h-3.5 w-3.5" /> Print Digest
                </button>
              </div>

              <div className="grid grid-cols-3 gap-2 text-center">
                <div className="rounded-xl bg-teal-50 p-3">
                  <div className="text-lg font-black text-teal-900">{overview.completedLessons}</div>
                  <div className="text-[11px] font-semibold text-teal-700">Completed</div>
                </div>
                <div className="rounded-xl bg-indigo-50 p-3">
                  <div className="text-lg font-black text-indigo-900">{overview.masteredLessons}</div>
                  <div className="text-[11px] font-semibold text-indigo-700">Mastered</div>
                </div>
                <div className="rounded-xl bg-amber-50 p-3">
                  <div className="text-lg font-black text-amber-900">{overview.averageScore}%</div>
                  <div className="text-[11px] font-semibold text-amber-800">Avg Score</div>
                </div>
              </div>

              <div className="flex items-center justify-between gap-2 rounded-xl bg-slate-50 p-3 text-xs">
                <div className="inline-flex items-center gap-1.5 font-semibold text-slate-700">
                  <Clock className="h-4 w-4 text-teal-700" /> Learned: {overview.totalMinutesLearned} min
                </div>
                <div className="flex items-center gap-2">
                  <Target className="h-4 w-4 text-indigo-600" />
                  <input
                    type="number"
                    min={15}
                    max={600}
                    step={15}
                    value={weeklyGoal}
                    onChange={(e) => setWeeklyGoal(Number(e.target.value))}
                    className="w-16 rounded border border-slate-300 px-2 py-1 text-xs font-bold"
                  />
                  <span className="text-slate-500">min/wk</span>
                  <button
                    type="button"
                    onClick={updateGoal}
                    className="rounded-lg bg-slate-900 px-2.5 py-1 text-[11px] font-bold text-white"
                  >
                    Save
                  </button>
                </div>
              </div>

              {overview.certificates.length > 0 && (
                <div className="space-y-1 text-xs">
                  <div className="font-bold text-slate-700">Earned Certificates ({overview.certificates.length}):</div>
                  {overview.certificates.map((c) => (
                    <div key={c.id} className="inline-flex items-center gap-1.5 rounded bg-emerald-50 px-2 py-1 text-emerald-900">
                      <Award className="h-3.5 w-3.5" /> {c.courseTitle} ({c.certificateCode})
                    </div>
                  ))}
                </div>
              )}
            </div>
          ) : (
            <div className="flex items-center justify-center rounded-xl border border-dashed border-slate-300 p-6 text-center text-xs text-slate-500">
              Enter a Guardian Link Code on the left to verify consent or view your child's DigiSpark progress digest.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
