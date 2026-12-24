import React, { useState } from 'react';
import { ShieldCheck, FileText, HeartHandshake, X } from 'lucide-react';

export type LegalTab = 'privacy' | 'terms' | 'safety';

interface Props {
  open: boolean;
  initialTab?: LegalTab;
  onClose: () => void;
}

export const LegalPoliciesModal: React.FC<Props> = ({ open, initialTab = 'privacy', onClose }) => {
  const [tab, setTab] = useState<LegalTab>(initialTab);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="DigiSpark Privacy Policy, Terms of Use, and Child Safety Charter"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/70 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="hc-surface flex max-h-[88vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
          <div className="flex items-center gap-2 text-base font-extrabold text-slate-900">
            <ShieldCheck className="h-5 w-5 text-teal-700" /> DigiSpark Trust, Privacy &amp; Safety Center
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close policies"
            className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex flex-wrap gap-1.5 border-b border-slate-200 bg-slate-50 px-5 py-2.5 text-xs">
          <button
            type="button"
            onClick={() => setTab('privacy')}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 font-bold ${
              tab === 'privacy' ? 'bg-teal-700 text-white' : 'bg-white text-slate-700 hover:bg-slate-100'
            }`}
          >
            <ShieldCheck className="h-3.5 w-3.5" /> Privacy Policy
          </button>
          <button
            type="button"
            onClick={() => setTab('terms')}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 font-bold ${
              tab === 'terms' ? 'bg-teal-700 text-white' : 'bg-white text-slate-700 hover:bg-slate-100'
            }`}
          >
            <FileText className="h-3.5 w-3.5" /> Terms of Use
          </button>
          <button
            type="button"
            onClick={() => setTab('safety')}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 font-bold ${
              tab === 'safety' ? 'bg-teal-700 text-white' : 'bg-white text-slate-700 hover:bg-slate-100'
            }`}
          >
            <HeartHandshake className="h-3.5 w-3.5" /> Child Safety &amp; Anti-Scam Charter
          </button>
        </div>

        <div className="flex-1 space-y-4 overflow-y-auto p-6 text-xs leading-relaxed text-slate-700">
          {tab === 'privacy' && (
            <>
              <h3 className="text-base font-extrabold text-slate-900">DigiSpark Privacy Policy (Offline-First &amp; Minimal Data)</h3>
              <p>
                <strong>1. Minimal Data Collection:</strong> DigiSpark collects only what is strictly necessary to save your learning progress (username, display name, learning path, lesson mastery scores, and optional school class enrollment). We display <strong>zero third-party ads</strong> and sell <strong>zero personal data</strong>.
              </p>
              <p>
                <strong>2. Under-18 Learner Protection (Zambia Data Protection Act Alignment):</strong> Accounts for learners under 18 require affirmative parent/guardian consent verification via a school administrator or the built-in Guardian Portal before personal progress is stored. Learners may always use non-personal <strong>Offline Classroom Guest Mode</strong> with zero personal data stored on the server.
              </p>
              <p>
                <strong>3. Local Offline Storage:</strong> Lessons, media, and pending offline progress are stored locally on your device (IndexedDB &amp; Cache Storage) so DigiSpark works 100% offline. Shared-device sessions clear automatically on sign-out and lock after 15 minutes of inactivity.
              </p>
              <p>
                <strong>4. Your Data Rights:</strong> Learners and guardians can submit an Access, Correction, Consent Withdrawal, or Deletion request anytime inside <strong>Profile &amp; Safety</strong>.
              </p>
            </>
          )}

          {tab === 'terms' && (
            <>
              <h3 className="text-base font-extrabold text-slate-900">DigiSpark Terms of Use</h3>
              <p>
                <strong>1. Educational Purpose:</strong> DigiSpark is an open, accessible digital-skills learning platform covering computer &amp; mobile literacy, online safety, digital productivity, SCORM courses, and community scam awareness.
              </p>
              <p>
                <strong>2. Respectful Community Conduct:</strong> Users participating in the moderated Collaboration Hub or the <em>How I Was Scammed</em> awareness hub agree to remain respectful, supportive, and free of harassment or stigma. Never post someone else’s private passwords, bank account numbers, or personal phone numbers.
              </p>
              <p>
                <strong>3. Verified Certificates:</strong> DigiSpark certificates reflect actual lesson completions and mastery scores recorded on the platform and may be independently verified using their unique Verification Code.
              </p>
              <p>
                <strong>4. Content Ownership &amp; SCORM Packages:</strong> Teachers and administrators uploading SCORM `.zip` packages confirm they hold the right to distribute that educational material to their learners.
              </p>
            </>
          )}

          {tab === 'safety' && (
            <>
              <h3 className="text-base font-extrabold text-slate-900">Child Safety &amp; Zero-Stigma Anti-Scam Charter</h3>
              <p>
                <strong>1. Safe-by-Design Learning:</strong> DigiSpark has no unmoderated public chatrooms, no private DM spam from strangers, and no external ad networks. Collaboration requests are visible to teachers/admins and audit-logged for safety.
              </p>
              <p>
                <strong>2. Zero-Stigma Scam Awareness:</strong> Being targeted or tricked by a scammer is never a personal failing—scammers use trained psychological manipulation. DigiSpark empowers anyone to share warnings anonymously or by name (up to 10 supportive comments per story) so communities stay alert together.
              </p>
              <p>
                <strong>3. Emergency Anti-Fraud Reporting:</strong> If you or a learner face active fraud or cybercrime in Zambia, contact official authorities immediately: <strong>ZICTA (7070 / *707#)</strong>, <strong>Zambia Police Emergency (991)</strong>, or <strong>Police Anti-Fraud HQ (+260 211 253 161)</strong>.
              </p>
            </>
          )}
        </div>

        <div className="flex justify-end border-t border-slate-200 bg-slate-50 px-5 py-3">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl bg-teal-700 px-5 py-2 text-xs font-extrabold text-white hover:bg-teal-800"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
