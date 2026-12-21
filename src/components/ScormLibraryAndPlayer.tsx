import React, { useEffect, useRef, useState } from 'react';
import { Package, Upload, Play, CheckCircle2, Archive, Download, ArrowLeft, ShieldCheck } from 'lucide-react';
import { apiRequest } from '../lib/api';
import type { ScormCmiState, ScormPackageRecord, UserProfile } from '../../shared/types';

interface Props {
  user: UserProfile | null;
  isGuest: boolean;
}

declare global {
  interface Window {
    API?: Record<string, (...args: string[]) => string>;
    API_1484_11?: Record<string, (...args: string[]) => string>;
  }
}

export const ScormLibraryAndPlayer: React.FC<Props> = ({ user, isGuest }) => {
  const [packages, setPackages] = useState<ScormPackageRecord[]>([]);
  const [activePkg, setActivePkg] = useState<ScormPackageRecord | null>(null);
  const [cmiState, setCmiState] = useState<ScormCmiState | null>(null);
  const [liveStatus, setLiveStatus] = useState('');
  const [liveScore, setLiveScore] = useState<string>('');
  const [titleOverride, setTitleOverride] = useState('');
  const [descOverride, setDescOverride] = useState('');
  const [uploading, setUploading] = useState(false);
  const [toast, setToast] = useState('');
  const cmiBagRef = useRef<Record<string, string>>({});

  const isStaff = user?.role === 'teacher' || user?.role === 'admin';

  const loadPackages = async () => {
    if (isGuest || !user) return;
    try {
      const res = await apiRequest<{ packages: ScormPackageRecord[] }>('/api/scorm/packages');
      setPackages(res.data.packages);
    } catch {
      // ignore offline
    }
  };

  useEffect(() => {
    loadPackages();
  }, [user, isGuest]);

  // Mount SCORM 1.2 (window.API) & SCORM 2004 (window.API_1484_11) runtime bridge while a package is active
  useEffect(() => {
    if (!activePkg) return;

    const persistCmi = () => {
      const snapshot = { ...cmiBagRef.current };
      const st =
        snapshot['cmi.core.lesson_status'] ||
        snapshot['cmi.completion_status'] ||
        snapshot['cmi.success_status'] ||
        'incomplete';
      const sc = snapshot['cmi.core.score.raw'] ?? snapshot['cmi.score.raw'] ?? '';
      setLiveStatus(st);
      if (sc !== '') setLiveScore(sc);

      void apiRequest(`/api/scorm/packages/${activePkg.id}/cmi`, {
        method: 'POST',
        body: JSON.stringify({ cmi: snapshot }),
      })
        .then(() => loadPackages())
        .catch(() => undefined);
    };

    // SCORM 1.2 Runtime API
    window.API = {
      LMSInitialize: () => 'true',
      LMSFinish: () => {
        persistCmi();
        return 'true';
      },
      LMSGetValue: (key: string) => cmiBagRef.current[key] ?? '',
      LMSSetValue: (key: string, val: string) => {
        cmiBagRef.current[key] = String(val);
        return 'true';
      },
      LMSCommit: () => {
        persistCmi();
        return 'true';
      },
      LMSGetLastError: () => '0',
      LMSGetErrorString: () => 'No error',
      LMSGetDiagnostic: () => '',
    };

    // SCORM 2004 Runtime API
    window.API_1484_11 = {
      Initialize: () => 'true',
      Terminate: () => {
        persistCmi();
        return 'true';
      },
      GetValue: (key: string) => cmiBagRef.current[key] ?? '',
      SetValue: (key: string, val: string) => {
        cmiBagRef.current[key] = String(val);
        return 'true';
      },
      Commit: () => {
        persistCmi();
        return 'true';
      },
      GetLastError: () => '0',
      GetErrorString: () => 'No error',
      GetDiagnostic: () => '',
    };

    return () => {
      delete window.API;
      delete window.API_1484_11;
    };
  }, [activePkg]);

  const launchPackage = async (pkg: ScormPackageRecord) => {
    setToast('');
    try {
      const res = await apiRequest<{ state: ScormCmiState }>(`/api/scorm/packages/${pkg.id}/cmi`);
      const st = res.data.state;
      cmiBagRef.current = {
        'cmi.core.student_name': user?.displayName || 'Learner',
        'cmi.learner_name': user?.displayName || 'Learner',
        'cmi.core.lesson_status': st.completionStatus,
        'cmi.completion_status': st.completionStatus,
        'cmi.core.lesson_location': st.lessonLocation,
        'cmi.location': st.lessonLocation,
        'cmi.suspend_data': st.suspendData,
        ...st.cmi,
      };
      setCmiState(st);
      setLiveStatus(st.completionStatus);
      setLiveScore(st.scoreRaw !== null ? String(st.scoreRaw) : '');
      setActivePkg(pkg);
    } catch (err) {
      setToast(err instanceof Error ? err.message : 'Unable to launch SCORM package.');
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.name.toLowerCase().endsWith('.zip')) {
      setToast('Please choose a .zip SCORM 1.2 or SCORM 2004 package.');
      return;
    }
    setUploading(true);
    setToast('');
    try {
      const b64 = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result || ''));
        reader.onerror = () => reject(new Error('Failed to read ZIP file.'));
        reader.readAsDataURL(file);
      });
      const res = await apiRequest<{ title: string; scormVersion: string }>('/api/scorm/packages', {
        method: 'POST',
        body: JSON.stringify({
          filename: file.name,
          zipBase64: b64,
          title: titleOverride.trim() || undefined,
          description: descOverride.trim() || undefined,
        }),
      });
      setTitleOverride('');
      setDescOverride('');
      setToast(`Imported "${res.data.title}" (SCORM ${res.data.scormVersion})! Ready to launch below.`);
      await loadPackages();
    } catch (err) {
      setToast(err instanceof Error ? err.message : 'SCORM upload failed.');
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const archivePackage = async (id: string) => {
    try {
      await apiRequest(`/api/scorm/packages/${id}`, { method: 'DELETE' });
      setToast('SCORM package archived (historical learner records preserved).');
      await loadPackages();
    } catch (err) {
      setToast(err instanceof Error ? err.message : 'Unable to archive package.');
    }
  };

  if (isGuest || !user) {
    return (
      <div className="hc-surface rounded-2xl border border-slate-200 bg-white p-6 text-center text-sm text-slate-600">
        Sign in to access imported <strong>SCORM 1.2 &amp; SCORM 2004</strong> interactive courses and save your progress.
      </div>
    );
  }

  if (activePkg) {
    return (
      <div className="space-y-4">
        <div className="hc-surface flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-teal-200 bg-white p-4 shadow-sm">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setActivePkg(null)}
              className="inline-flex items-center gap-1 rounded-xl border border-slate-300 bg-slate-50 px-3 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-100"
            >
              <ArrowLeft className="h-4 w-4" /> Back to SCORM Library
            </button>
            <div>
              <div className="text-sm font-extrabold text-slate-900">{activePkg.title}</div>
              <div className="text-[11px] text-slate-500">
                SCORM {activePkg.scormVersion} • Live CMI Status: <strong className="text-teal-700">{liveStatus || cmiState?.completionStatus}</strong>
                {liveScore ? ` • Score: ${liveScore}%` : ''}
              </div>
            </div>
          </div>
          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-3 py-1 text-[11px] font-bold text-emerald-800">
            <ShieldCheck className="h-3.5 w-3.5" /> SCORM Runtime Connected
          </span>
        </div>

        <div className="overflow-hidden rounded-2xl border-2 border-slate-200 bg-white shadow-md">
          <iframe
            title={activePkg.title}
            src={activePkg.launchUrl}
            sandbox="allow-scripts allow-same-origin allow-forms"
            className="h-[70vh] w-full border-0"
          />
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="hc-surface rounded-2xl border border-teal-200 bg-white p-6 shadow-sm space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="flex items-center gap-2 text-xl font-extrabold text-slate-900">
              <Package className="h-6 w-6 text-teal-700" /> SCORM 1.2 &amp; SCORM 2004 Courses
            </h1>
            <p className="text-xs text-slate-600">
              Upload and play standard SCORM `.zip` packages exported from Articulate Storyline, Rise 360, Adobe Captivate, iSpring, or H5P with automatic CMI score &amp; completion tracking.
            </p>
          </div>
          <a
            href="/api/scorm/sample.zip"
            download="digispark-sample-scorm-1.2.zip"
            className="inline-flex items-center gap-1.5 rounded-xl border border-teal-300 bg-teal-50 px-3.5 py-2 text-xs font-bold text-teal-900 hover:bg-teal-100"
          >
            <Download className="h-4 w-4" /> Download Sample SCORM 1.2 (.zip)
          </a>
        </div>

        {toast && <div className="rounded-xl bg-teal-50 px-3.5 py-2.5 text-xs font-bold text-teal-900">{toast}</div>}

        {isStaff && (
          <div className="rounded-2xl border-2 border-dashed border-teal-300 bg-teal-50/40 p-5 space-y-3">
            <div className="flex items-center gap-2 text-sm font-extrabold text-teal-950">
              <Upload className="h-4 w-4" /> Import a SCORM Package (.zip)
            </div>
            <div className="grid gap-3 md:grid-cols-2">
              <input
                value={titleOverride}
                onChange={(e) => setTitleOverride(e.target.value)}
                placeholder="Optional custom title (otherwise read from imsmanifest.xml)"
                className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs"
              />
              <input
                value={descOverride}
                onChange={(e) => setDescOverride(e.target.value)}
                placeholder="Optional short description for learners"
                className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs"
              />
            </div>
            <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-teal-700 px-4 py-2 text-xs font-bold text-white hover:bg-teal-800">
              <Upload className="h-4 w-4" />
              {uploading ? 'Extracting & validating manifest...' : 'Choose SCORM .zip File to Upload'}
              <input type="file" accept=".zip" onChange={handleFileUpload} disabled={uploading} className="hidden" />
            </label>
          </div>
        )}
      </div>

      {/* SCORM Library Grid */}
      <div className="grid gap-4 md:grid-cols-2">
        {packages.length === 0 ? (
          <div className="hc-surface md:col-span-2 rounded-2xl border border-slate-200 bg-white p-8 text-center space-y-2">
            <Package className="mx-auto h-8 w-8 text-slate-400" />
            <div className="text-sm font-bold text-slate-800">No SCORM packages uploaded yet</div>
            <p className="text-xs text-slate-500">
              {isStaff
                ? 'Download the sample SCORM 1.2 .zip above or upload any standard SCORM package to publish it for your learners.'
                : 'When your teacher or administrator imports a SCORM course, it will appear right here.'}
            </p>
          </div>
        ) : (
          packages.map((pkg) => (
            <div
              key={pkg.id}
              className="hc-surface flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-4"
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="rounded-full bg-indigo-50 px-2.5 py-0.5 text-[11px] font-extrabold text-indigo-800">
                    SCORM {pkg.scormVersion}
                  </span>
                  <span
                    className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                      pkg.myStatus === 'passed' || pkg.myStatus === 'completed'
                        ? 'bg-emerald-100 text-emerald-900'
                        : 'bg-slate-100 text-slate-700'
                    }`}
                  >
                    {(pkg.myStatus === 'passed' || pkg.myStatus === 'completed') && <CheckCircle2 className="h-3 w-3" />}
                    {pkg.myStatus || 'not attempted'}
                    {pkg.myScore !== null && pkg.myScore !== undefined ? ` (${pkg.myScore}%)` : ''}
                  </span>
                </div>
                <h3 className="text-base font-extrabold text-slate-900">{pkg.title}</h3>
                <p className="text-xs text-slate-600">{pkg.description}</p>
                <div className="text-[11px] text-slate-400">
                  Uploaded by {pkg.uploaderName} • {new Date(pkg.createdAt).toLocaleDateString()}
                </div>
              </div>

              <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => launchPackage(pkg)}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-teal-700 px-4 py-2 text-xs font-bold text-white hover:bg-teal-800"
                >
                  <Play className="h-3.5 w-3.5" /> Launch SCORM Course
                </button>
                {isStaff && (
                  <button
                    type="button"
                    onClick={() => archivePackage(pkg.id)}
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-[11px] font-bold text-slate-600 hover:bg-rose-50 hover:text-rose-800"
                  >
                    <Archive className="h-3.5 w-3.5" /> Archive
                  </button>
                )}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};
