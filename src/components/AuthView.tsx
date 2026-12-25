import React, { useMemo, useState } from 'react';
import { ShieldCheck, UserCheck, AlertCircle, BookOpen, WifiOff, ShieldAlert, Package, Sparkles } from 'lucide-react';
import { apiRequest, setStoredToken } from '../lib/api';
import type { LearningPathId, UserProfile } from '../../shared/types';
import { BrandLogo } from './BrandLogo';
import { LegalPoliciesModal, type LegalTab } from './LegalPoliciesModal';

interface Props {
  onAuthenticated: (user: UserProfile) => void;
  onEnterGuestMode: () => void;
}

function computeAge(dob: string): number | null {
  if (!dob || !/^\d{4}-\d{2}-\d{2}$/.test(dob)) return null;
  const d = new Date(dob);
  if (Number.isNaN(d.getTime())) return null;
  const now = new Date();
  let age = now.getUTCFullYear() - d.getUTCFullYear();
  const m = now.getUTCMonth() - d.getUTCMonth();
  if (m < 0 || (m === 0 && now.getUTCDate() < d.getUTCDate())) age--;
  return age;
}

export const AuthView: React.FC<Props> = ({ onAuthenticated, onEnterGuestMode }) => {
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [dateOfBirth, setDateOfBirth] = useState('2002-06-15');
  const [learningPath, setLearningPath] = useState<LearningPathId>('build');
  const [classCode, setClassCode] = useState('');
  const [guardianContactHint, setGuardianContactHint] = useState('');
  // Explicitly unchecked by default — never pre-ticked!
  const [affirmativeConsent, setAffirmativeConsent] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [legalTab, setLegalTab] = useState<LegalTab | null>(null);

  const age = useMemo(() => computeAge(dateOfBirth), [dateOfBirth]);
  const isMinor = age !== null && age < 18;

  const handleLogin = async (u: string, p: string) => {
    setError('');
    setLoading(true);
    try {
      const res = await apiRequest<{ token: string; user: UserProfile }>('/api/auth/login', {
        method: 'POST',
        body: JSON.stringify({ username: u, password: p }),
      });
      setStoredToken(res.data.token);
      onAuthenticated(res.data.user);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Sign-in failed.');
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (isMinor && !affirmativeConsent) {
      setError('A parent or guardian must actively tick the consent acknowledgement box for learners under 18.');
      return;
    }
    setLoading(true);
    try {
      const res = await apiRequest<{ token: string; user: UserProfile }>('/api/auth/register', {
        method: 'POST',
        body: JSON.stringify({
          username,
          password,
          displayName,
          dateOfBirth,
          learningPath,
          classCode: classCode.trim() || undefined,
          affirmativeConsent: isMinor ? affirmativeConsent : undefined,
          guardianContactHint: isMinor ? guardianContactHint.trim() || undefined : undefined,
        }),
      });
      setStoredToken(res.data.token);
      onAuthenticated(res.data.user);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Registration failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-teal-50 via-slate-50 to-amber-50 px-4 py-8">
      <div className="mx-auto grid max-w-6xl gap-8 lg:grid-cols-12">
        {/* Left Hero Column */}
        <div className="flex flex-col justify-center space-y-5 lg:col-span-6">
          <div className="flex flex-wrap items-center gap-2">
            <BrandLogo size="lg" subtitle="100% Offline-First Digital Skills Platform" />
          </div>

          <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl leading-tight">
            Master practical digital skills, bust scams, and learn <span className="text-teal-700">100% offline</span>.
          </h1>

          <p className="text-sm sm:text-base leading-relaxed text-slate-700">
            Built for ages 8–18, families, schools, and adult learners. Explore <strong>20 modules &amp; 102 interactive lessons</strong>—from Computer Basics, <strong>Mobile Devices A–Z</strong>, and AI &amp; Prompting to Cybersecurity, Digital Design, Coding, Cloud Collaboration, Data Analytics, Solar/Smart Tech, PC Maintenance, SCORM courses, and Scam Awareness.
          </p>

          <div className="flex flex-wrap gap-1.5 text-[11px] font-bold">
            {['20 Modules • 102 Lessons', 'AI & Cybersecurity', 'Mobile Devices A–Z', 'Scam Buster Games', '100% Offline PWA', 'SCORM 1.2 & 2004'].map((tag) => (
              <span key={tag} className="inline-flex items-center gap-1 rounded-full border border-teal-200 bg-white px-2.5 py-1 text-teal-900 shadow-2xs">
                <Sparkles className="h-3 w-3 text-amber-500" /> {tag}
              </span>
            ))}
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div className="hc-surface rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
              <div className="mb-1 flex items-center gap-2 font-bold text-teal-800">
                <BookOpen className="h-4 w-4" /> 102 Interactive Lessons
              </div>
              <p className="text-xs text-slate-600">
                Moodle-style Course Index, hands-on simulations, natural African narration, Sparky Study Coach &amp; QR certificates.
              </p>
            </div>
            <div className="hc-surface rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
              <div className="mb-1 flex items-center gap-2 font-bold text-rose-800">
                <ShieldAlert className="h-4 w-4" /> Scam Shield &amp; Helplines
              </div>
              <p className="text-xs text-slate-600">
                Zero-stigma "How I Was Scammed" stories, voice notes, 3 Scam Buster games &amp; official tap-to-call Anti-Fraud numbers.
              </p>
            </div>
            <div className="hc-surface rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
              <div className="mb-1 flex items-center gap-2 font-bold text-indigo-800">
                <WifiOff className="h-4 w-4" /> 100% Offline-Ready
              </div>
              <p className="text-xs text-slate-600">
                Works without internet on phones, tablets, and lab PCs—install as an app and auto-sync progress when back online.
              </p>
            </div>
            <div className="hc-surface rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
              <div className="mb-1 flex items-center gap-2 font-bold text-emerald-800">
                <Package className="h-4 w-4" /> SCORM &amp; Safe Classrooms
              </div>
              <p className="text-xs text-slate-600">
                SCORM 1.2/2004 player, Project Sandboxes, Live Classroom Mode, Guardian Portal &amp; under-18 consent safety.
              </p>
            </div>
          </div>

          {/* Non-personal Offline Classroom Guest Mode */}
          <div className="hc-surface rounded-xl border-2 border-teal-200 bg-teal-50/80 p-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-sm font-extrabold text-teal-950">Try Instantly — No Account Needed!</h2>
                <p className="text-xs text-teal-900">
                  Launch Offline Classroom Guest Mode right away to explore all 102 lessons, simulators &amp; Scam Buster games.
                </p>
              </div>
              <button
                type="button"
                onClick={onEnterGuestMode}
                className="rounded-xl bg-teal-700 px-4 py-2.5 text-xs font-extrabold text-white shadow-sm hover:bg-teal-800"
              >
                Open Guest Mode →
              </button>
            </div>
          </div>
        </div>

        {/* Right Form Column */}
        <div className="lg:col-span-6">
          <div className="hc-surface rounded-2xl border border-slate-200 bg-white p-6 shadow-lg sm:p-8">
            <div className="mb-6 flex rounded-lg bg-slate-100 p-1" role="tablist">
              <button
                type="button"
                role="tab"
                aria-selected={mode === 'login'}
                onClick={() => {
                  setMode('login');
                  setError('');
                }}
                className={`flex-1 rounded-md py-2 text-sm font-semibold transition ${
                  mode === 'login' ? 'bg-white text-teal-800 shadow-sm' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Sign In
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={mode === 'register'}
                onClick={() => {
                  setMode('register');
                  setError('');
                }}
                className={`flex-1 rounded-md py-2 text-sm font-semibold transition ${
                  mode === 'register' ? 'bg-white text-teal-800 shadow-sm' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Create Account
              </button>
            </div>

            {error && (
              <div role="alert" className="mb-4 flex items-start gap-2 rounded-lg border border-rose-200 bg-rose-50 p-3 text-sm text-rose-800">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            {mode === 'login' ? (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  handleLogin(username, password);
                }}
                className="space-y-4"
              >
                <div>
                  <label htmlFor="login-username" className="mb-1 block text-sm font-semibold text-slate-700">
                    Username
                  </label>
                  <input
                    id="login-username"
                    type="text"
                    required
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder="e.g. learner, teacher, or admin"
                    className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm focus:border-teal-600 focus:outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="login-password" className="mb-1 block text-sm font-semibold text-slate-700">
                    Password
                  </label>
                  <input
                    id="login-password"
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your password"
                    className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm focus:border-teal-600 focus:outline-none"
                  />
                </div>
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full rounded-lg bg-teal-700 py-2.5 text-sm font-bold text-white hover:bg-teal-800 disabled:opacity-60"
                >
                  {loading ? 'Signing in...' : 'Sign In'}
                </button>
              </form>
            ) : (
              <form onSubmit={handleRegister} className="space-y-4">
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label htmlFor="reg-display" className="mb-1 block text-sm font-semibold text-slate-700">
                      Display Name
                    </label>
                    <input
                      id="reg-display"
                      type="text"
                      required
                      value={displayName}
                      onChange={(e) => setDisplayName(e.target.value)}
                      placeholder="Your preferred name"
                      className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label htmlFor="reg-username" className="mb-1 block text-sm font-semibold text-slate-700">
                      Username
                    </label>
                    <input
                      id="reg-username"
                      type="text"
                      required
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                      placeholder="e.g. bwalya.k"
                      className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                    />
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label htmlFor="reg-password" className="mb-1 block text-sm font-semibold text-slate-700">
                      Password (8+ characters)
                    </label>
                    <input
                      id="reg-password"
                      type="password"
                      required
                      minLength={8}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Use a passphrase"
                      className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label htmlFor="reg-dob" className="mb-1 block text-sm font-semibold text-slate-700">
                      Date of Birth (Age Check)
                    </label>
                    <input
                      id="reg-dob"
                      type="date"
                      required
                      value={dateOfBirth}
                      onChange={(e) => setDateOfBirth(e.target.value)}
                      className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                    />
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label htmlFor="reg-path" className="mb-1 block text-sm font-semibold text-slate-700">
                      Preferred Starting Path (flexible)
                    </label>
                    <select
                      id="reg-path"
                      value={learningPath}
                      onChange={(e) => setLearningPath(e.target.value as LearningPathId)}
                      className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                    >
                      <option value="explore">Explore (Ages 8–11, visual & audio)</option>
                      <option value="build">Build (Ages 12–14, school examples)</option>
                      <option value="apply">Apply (Ages 15–18, projects & research)</option>
                      <option value="beginner">Beginner (Adults, everyday examples)</option>
                    </select>
                  </div>
                  <div>
                    <label htmlFor="reg-code" className="mb-1 block text-sm font-semibold text-slate-700">
                      Class Code (Optional)
                    </label>
                    <input
                      id="reg-code"
                      type="text"
                      value={classCode}
                      onChange={(e) => setClassCode(e.target.value)}
                      placeholder="e.g. ZM7ICT"
                      className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm uppercase"
                    />
                    <p className="mt-1 text-[11px] text-slate-500">
                      A class code links you to a class; it is NOT parental consent.
                    </p>
                  </div>
                </div>

                {isMinor && (
                  <div className="rounded-xl border border-amber-300 bg-amber-50 p-4 text-xs text-amber-950 space-y-2.5">
                    <div className="flex items-center gap-2 font-bold text-amber-900">
                      <UserCheck className="h-4 w-4" />
                      Under-18 Parent / Guardian Consent
                    </div>
                    <p>
                      <strong>For Parent / Guardian:</strong> DigiSpark stores only the learner’s display name,
                      username, date of birth, and lesson progress to support learning and optional class reports. No
                      advertising, public profiles, or learner messaging exist.
                    </p>
                    <p>
                      <strong>For Young Learners:</strong> We only save your lessons and badges so you and your teacher
                      can see your progress. A parent or guardian must confirm before your personal account activates.
                    </p>
                    <div>
                      <label htmlFor="reg-guardian" className="mb-1 block font-semibold">
                        Guardian Verification Reference (School form # or guardian contact hint — no ID documents)
                      </label>
                      <input
                        id="reg-guardian"
                        type="text"
                        value={guardianContactHint}
                        onChange={(e) => setGuardianContactHint(e.target.value)}
                        placeholder="e.g. School Form #104 or Guardian Phone/Email"
                        className="w-full rounded border border-amber-300 bg-white px-2.5 py-1.5 text-xs"
                      />
                    </div>
                    <label className="flex items-start gap-2 font-medium cursor-pointer">
                      <input
                        type="checkbox"
                        checked={affirmativeConsent}
                        onChange={(e) => setAffirmativeConsent(e.target.checked)}
                        className="mt-0.5 h-4 w-4 accent-teal-700"
                      />
                      <span>
                        I am the parent/guardian (or submitting a guardian-authorized request) and affirmatively agree to
                        the stated educational data processing. I understand this account stays pending until verified.
                      </span>
                    </label>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full rounded-lg bg-teal-700 py-2.5 text-sm font-bold text-white hover:bg-teal-800 disabled:opacity-60"
                >
                  {loading ? 'Creating account...' : isMinor ? 'Create Pending Minor Account' : 'Create Learner Account'}
                </button>
              </form>
            )}
          </div>
        </div>
      </div>

      {/* Public Trust & Legal Policies Footer */}
      <footer className="mx-auto mt-8 flex max-w-6xl flex-wrap items-center justify-center gap-4 border-t border-slate-200 pt-4 text-xs text-slate-600">
        <span>© {new Date().getFullYear()} DigiSpark Digital Skills Platform</span>
        <button type="button" onClick={() => setLegalTab('privacy')} className="font-bold text-teal-800 hover:underline">
          Privacy Policy
        </button>
        <button type="button" onClick={() => setLegalTab('terms')} className="font-bold text-teal-800 hover:underline">
          Terms of Use
        </button>
        <button type="button" onClick={() => setLegalTab('safety')} className="font-bold text-teal-800 hover:underline">
          Child Safety &amp; Anti-Scam Charter
        </button>
      </footer>

      <LegalPoliciesModal
        open={legalTab !== null}
        initialTab={legalTab || 'privacy'}
        onClose={() => setLegalTab(null)}
      />
    </div>
  );
};
