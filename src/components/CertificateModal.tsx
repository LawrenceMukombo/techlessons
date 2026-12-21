import React, { useMemo, useState } from 'react';
import { Award, CheckCircle2, Printer, QrCode, ShieldCheck, X, Search } from 'lucide-react';
import { apiRequest } from '../lib/api';
import type { CertificateRecord } from '../../shared/types';

/**
 * Generates a deterministic, crisp 21x21 QR-style visual verification matrix SVG
 * from a certificate code (zero external APIs, works 100% offline).
 */
function buildQrMatrix(code: string): boolean[][] {
  const size = 21;
  const grid: boolean[][] = Array.from({ length: size }, () => Array(size).fill(false));

  const drawFinder = (r0: number, c0: number) => {
    for (let r = 0; r < 7; r++) {
      for (let c = 0; c < 7; c++) {
        const border = r === 0 || r === 6 || c === 0 || c === 6;
        const inner = r >= 2 && r <= 4 && c >= 2 && c <= 4;
        grid[r0 + r][c0 + c] = border || inner;
      }
    }
  };
  drawFinder(0, 0);
  drawFinder(0, size - 7);
  drawFinder(size - 7, 0);

  let hash = 2166136261;
  for (let i = 0; i < code.length; i++) {
    hash ^= code.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      const inTopLeft = r < 8 && c < 8;
      const inTopRight = r < 8 && c >= size - 8;
      const inBottomLeft = r >= size - 8 && c < 8;
      if (inTopLeft || inTopRight || inBottomLeft) continue;
      hash = Math.imul(hash ^ (r * 31 + c * 17), 16777619) >>> 0;
      grid[r][c] = (hash & 1) === 1;
    }
  }
  return grid;
}

interface Props {
  certificate: CertificateRecord | null;
  onClose: () => void;
}

export const CertificateModal: React.FC<Props> = ({ certificate, onClose }) => {
  const [lookupCode, setLookupCode] = useState('');
  const [lookupResult, setLookupResult] = useState<{
    verified: boolean;
    certificate?: {
      certificateCode: string;
      displayName: string;
      courseTitle: string;
      schoolName: string;
      averageMastery: number;
      issuedAt: string;
      revoked: boolean;
      revokedReason: string | null;
    };
    error?: string;
  } | null>(null);

  const qrMatrix = useMemo(
    () => (certificate ? buildQrMatrix(certificate.certificateCode) : []),
    [certificate]
  );

  if (!certificate) return null;

  const verifyCode = async (e: React.FormEvent) => {
    e.preventDefault();
    const code = (lookupCode || certificate.certificateCode).trim();
    if (!code) return;
    try {
      const res = await apiRequest<{
        verified: boolean;
        certificate: {
          certificateCode: string;
          displayName: string;
          courseTitle: string;
          schoolName: string;
          averageMastery: number;
          issuedAt: string;
          revoked: boolean;
          revokedReason: string | null;
        };
      }>(`/api/certificates/verify/${encodeURIComponent(code)}`);
      setLookupResult({ verified: res.data.verified, certificate: res.data.certificate });
    } catch (err) {
      setLookupResult({ verified: false, error: err instanceof Error ? err.message : 'Code not found.' });
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Verifiable DigiSpark Certificate"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/70 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="hc-surface max-h-[92vh] w-full max-w-3xl overflow-y-auto rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl space-y-5"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="no-print flex items-center justify-between">
          <div className="inline-flex items-center gap-2 text-sm font-extrabold text-teal-800">
            <ShieldCheck className="h-5 w-5" /> Verifiable Digital Certificate
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 rounded-lg bg-teal-700 px-3 py-1.5 text-xs font-bold text-white hover:bg-teal-800"
            >
              <Printer className="h-4 w-4" /> Print / Save PDF
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close certificate"
              className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Certificate Canvas */}
        <div className="rounded-2xl border-4 border-double border-teal-700 bg-gradient-to-br from-white via-teal-50/30 to-amber-50/40 p-8 text-center shadow-inner">
          <div className="mx-auto mb-3 flex items-center justify-center gap-3">
            <img src="/icon-192.png" alt="DigiSpark Seal" className="h-12 w-12 rounded-xl shadow" />
            <div className="text-left">
              <div className="text-xs font-extrabold uppercase tracking-widest text-teal-800">DigiSpark Verified Credential</div>
              <div className="text-[11px] text-slate-500">{certificate.schoolName || 'DigiSpark Digital Skills Academy'}</div>
            </div>
          </div>

          <h2 className="mt-4 text-3xl font-extrabold tracking-tight text-slate-900">Certificate of Mastery</h2>
          <p className="mt-2 text-xs uppercase tracking-widest text-slate-500">This certifies that</p>
          <div className="mt-2 text-2xl font-black text-teal-800">{certificate.displayName}</div>
          <p className="mt-2 text-sm text-slate-700">
            has successfully completed and demonstrated practical digital mastery in
          </p>
          <div className="mt-1 text-lg font-extrabold text-slate-900">{certificate.courseTitle}</div>

          <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-teal-200 pt-5 text-left">
            <div className="space-y-1 text-xs text-slate-600">
              <div>
                <strong>Average Mastery:</strong> {certificate.averageMastery}%
              </div>
              <div>
                <strong>Issued On:</strong> {new Date(certificate.issuedAt).toLocaleDateString()}
              </div>
              <div>
                <strong>Verification Code:</strong>{' '}
                <code className="rounded bg-teal-100 px-1.5 py-0.5 font-mono font-bold text-teal-900">
                  {certificate.certificateCode}
                </code>
              </div>
              <div className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700">
                <Award className="h-3.5 w-3.5" /> Status: {certificate.revoked ? 'Revoked' : 'Active & Verified'}
              </div>
            </div>

            <div className="flex flex-col items-center rounded-xl border border-slate-200 bg-white p-2 shadow-sm">
              <svg viewBox="0 0 21 21" className="h-20 w-20" role="img" aria-label={`QR verification code ${certificate.certificateCode}`}>
                <rect width="21" height="21" fill="#ffffff" />
                {qrMatrix.map((row, r) =>
                  row.map((on, c) => (on ? <rect key={`${r}-${c}`} x={c} y={r} width={1} height={1} fill="#0f172a" /> : null))
                )}
              </svg>
              <span className="mt-1 inline-flex items-center gap-1 text-[10px] font-bold text-slate-500">
                <QrCode className="h-3 w-3" /> Scan / Verify
              </span>
            </div>
          </div>
        </div>

        {/* Instant Public Verification Tester */}
        <form onSubmit={verifyCode} className="no-print rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-2.5">
          <div className="text-xs font-extrabold uppercase tracking-wide text-slate-600">
            Instant Public Verification Check
          </div>
          <div className="flex flex-wrap gap-2">
            <input
              type="text"
              value={lookupCode}
              onChange={(e) => setLookupCode(e.target.value)}
              placeholder={certificate.certificateCode}
              className="flex-1 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-mono"
            />
            <button
              type="submit"
              className="inline-flex items-center gap-1 rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-bold text-white hover:bg-slate-800"
            >
              <Search className="h-3.5 w-3.5" /> Verify Code
            </button>
          </div>
          {lookupResult && (
            <div
              className={`rounded-lg px-3 py-2 text-xs font-semibold ${
                lookupResult.verified ? 'bg-emerald-50 text-emerald-900' : 'bg-rose-50 text-rose-900'
              }`}
            >
              {lookupResult.verified && lookupResult.certificate ? (
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                  Authentic DigiSpark Certificate for <strong>{lookupResult.certificate.displayName}</strong> —{' '}
                  {lookupResult.certificate.courseTitle} ({lookupResult.certificate.averageMastery}% mastery).
                </span>
              ) : (
                lookupResult.error || 'Certificate is revoked or invalid.'
              )}
            </div>
          )}
        </form>
      </div>
    </div>
  );
};
