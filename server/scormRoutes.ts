import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import express, { type NextFunction, type Request, type Response, type Router } from 'express';
import { z } from 'zod';
import type { DatabaseSync } from 'node:sqlite';
import type { ScormCmiState, ScormPackageRecord, UserProfile, UserRole } from '../shared/types.js';
import { logAudit, updateUserStreakAndGamification } from './helpers.js';
import { buildSampleScormZip, parseImsManifest, parseZipBuffer } from './scormZip.js';

export interface ScormAuthedRequest extends Request {
  user?: UserProfile;
}

const paramStr = (v: string | string[] | undefined): string => (Array.isArray(v) ? v[0] || '' : v || '');

const BLOCKED_EXTENSIONS = new Set(['.exe', '.dll', '.bat', '.cmd', '.sh', '.ps1', '.php', '.jsp', '.asp', '.aspx', '.msi']);

const MIME_MAP: Record<string, string> = {
  '.html': 'text/html; charset=utf-8',
  '.htm': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.xml': 'application/xml; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.gif': 'image/gif',
  '.webp': 'image/webp',
  '.mp3': 'audio/mpeg',
  '.wav': 'audio/wav',
  '.ogg': 'audio/ogg',
  '.mp4': 'video/mp4',
  '.webm': 'video/webm',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.ttf': 'font/ttf',
  '.pdf': 'application/pdf',
};

interface ScormRouterDeps {
  db: DatabaseSync;
  requireAuth: (req: ScormAuthedRequest, res: Response, next: NextFunction) => void;
  requireActiveProfile: (req: ScormAuthedRequest, res: Response, next: NextFunction) => void;
  requireRole: (roles: UserRole[]) => (req: ScormAuthedRequest, res: Response, next: NextFunction) => void;
}

export function createScormRouter({ db, requireAuth, requireActiveProfile, requireRole }: ScormRouterDeps): Router {
  const router = express.Router();
  const baseStorageDir = path.resolve(process.cwd(), 'data', 'scorm-packages');
  fs.mkdirSync(baseStorageDir, { recursive: true });

  const ok = (res: Response, data: unknown, message = 'Operation completed successfully.', status = 200) =>
    res.status(status).json({ success: true, message, data });
  const fail = (res: Response, status: number, message: string, code: string) =>
    res.status(status).json({ success: false, message, code });

  // Download a compliant sample SCORM 1.2 .zip package for instant testing
  router.get('/api/scorm/sample.zip', (_req, res) => {
    const zip = buildSampleScormZip();
    res.setHeader('Content-Type', 'application/zip');
    res.setHeader('Content-Disposition', 'attachment; filename="digispark-sample-scorm-1.2.zip"');
    res.send(zip);
  });

  // List published SCORM packages + current user's completion status
  router.get('/api/scorm/packages', requireAuth, (req: ScormAuthedRequest, res) => {
    const rows = db
      .prepare(
        `SELECT sp.*, u.display_name AS uploader_name,
                cmi.completion_status AS my_status, cmi.score_raw AS my_score
         FROM scorm_packages sp
         LEFT JOIN users u ON u.id = sp.uploaded_by
         LEFT JOIN scorm_cmi_state cmi ON cmi.package_id = sp.id AND cmi.user_id = ?
         WHERE sp.status = 'published'
         ORDER BY sp.created_at DESC`
      )
      .all(req.user!.id) as Array<Record<string, unknown>>;

    const packages: ScormPackageRecord[] = rows.map((r) => ({
      id: String(r.id),
      title: String(r.title),
      description: String(r.description || ''),
      scormVersion: String(r.scorm_version) === '2004' ? '2004' : '1.2',
      launchHref: String(r.launch_href),
      launchUrl: `/api/scorm/content/${String(r.id)}/${String(r.launch_href)}`,
      manifestIdentifier: String(r.manifest_identifier || ''),
      uploadedBy: r.uploaded_by ? String(r.uploaded_by) : null,
      uploaderName: r.uploader_name ? String(r.uploader_name) : 'DigiSpark',
      status: String(r.status) as 'published' | 'archived',
      createdAt: String(r.created_at),
      myStatus: r.my_status ? String(r.my_status) : 'not attempted',
      myScore: r.my_score !== null && r.my_score !== undefined ? Number(r.my_score) : null,
    }));
    return ok(res, { packages });
  });

  // Upload & extract a SCORM 1.2 or 2004 .zip package (Teacher & Admin only)
  router.post(
    '/api/scorm/packages',
    express.json({ limit: '50mb' }),
    requireAuth,
    requireRole(['teacher', 'admin']),
    (req: ScormAuthedRequest, res) => {
      const parsed = z
        .object({
          filename: z.string().trim().min(1).max(200).default('package.zip'),
          zipBase64: z.string().min(20),
          title: z.string().trim().max(180).optional(),
          description: z.string().trim().max(600).optional(),
        })
        .safeParse(req.body);
      if (!parsed.success) {
        return fail(res, 400, 'Please provide a valid SCORM .zip package.', 'VALIDATION_ERROR');
      }

      if (!parsed.data.filename.toLowerCase().endsWith('.zip')) {
        return fail(res, 400, 'Only .zip SCORM packages are accepted.', 'INVALID_FILE_TYPE');
      }

      let zipBuf: Buffer;
      try {
        const cleanB64 = parsed.data.zipBase64.replace(/^data:[^;]+;base64,/, '');
        zipBuf = Buffer.from(cleanB64, 'base64');
      } catch {
        return fail(res, 400, 'Could not decode base64 ZIP payload.', 'INVALID_ZIP');
      }

      let entries;
      try {
        entries = parseZipBuffer(zipBuf);
      } catch (err) {
        return fail(res, 400, err instanceof Error ? err.message : 'Invalid ZIP archive.', 'INVALID_ZIP');
      }

      // Locate imsmanifest.xml (at root or nested inside a single top-level folder)
      const manifestEntry = entries.find((e) => e.name.toLowerCase() === 'imsmanifest.xml')
        || entries.find((e) => e.name.toLowerCase().endsWith('/imsmanifest.xml'));
      if (!manifestEntry) {
        return fail(
          res,
          400,
          'Missing imsmanifest.xml — please upload a standard SCORM 1.2 or SCORM 2004 .zip package.',
          'MISSING_MANIFEST'
        );
      }

      const prefix = manifestEntry.name.includes('/')
        ? manifestEntry.name.slice(0, manifestEntry.name.lastIndexOf('/') + 1)
        : '';

      const manifestInfo = parseImsManifest(manifestEntry.data.toString('utf8'));
      const packageId = `scorm-${crypto.randomUUID().slice(0, 12)}`;
      const pkgDir = path.resolve(baseStorageDir, packageId);
      fs.mkdirSync(pkgDir, { recursive: true });

      let extractedCount = 0;
      for (const entry of entries) {
        const relName = prefix && entry.name.startsWith(prefix) ? entry.name.slice(prefix.length) : entry.name;
        if (!relName || relName.startsWith('__MACOSX/')) continue;

        const ext = path.extname(relName).toLowerCase();
        if (BLOCKED_EXTENSIONS.has(ext)) {
          fs.rmSync(pkgDir, { recursive: true, force: true });
          return fail(res, 400, `Blocked executable file inside package: "${relName}"`, 'UNSAFE_FILE');
        }

        const destPath = path.resolve(pkgDir, relName);
        if (!destPath.startsWith(pkgDir + path.sep)) {
          fs.rmSync(pkgDir, { recursive: true, force: true });
          return fail(res, 400, 'Unsafe path traversal blocked.', 'UNSAFE_PATH');
        }
        fs.mkdirSync(path.dirname(destPath), { recursive: true });
        fs.writeFileSync(destPath, entry.data);
        extractedCount++;
      }

      const finalTitle = parsed.data.title?.trim() || manifestInfo.title;
      const finalDesc =
        parsed.data.description?.trim() || `Imported SCORM ${manifestInfo.scormVersion} package (${extractedCount} files).`;
      const now = new Date().toISOString();

      db.prepare(
        `INSERT INTO scorm_packages (id, title, description, scorm_version, launch_href, manifest_identifier, storage_dir, uploaded_by, status, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'published', ?)`
      ).run(
        packageId,
        finalTitle,
        finalDesc,
        manifestInfo.scormVersion,
        manifestInfo.launchHref,
        manifestInfo.identifier,
        packageId,
        req.user!.id,
        now
      );

      logAudit(db, req.user!, 'SCORM_UPLOADED', 'scorm_package', packageId, `${finalTitle} (SCORM ${manifestInfo.scormVersion})`);

      return ok(
        res,
        {
          id: packageId,
          title: finalTitle,
          scormVersion: manifestInfo.scormVersion,
          launchUrl: `/api/scorm/content/${packageId}/${manifestInfo.launchHref}`,
          extractedFiles: extractedCount,
        },
        `SCORM ${manifestInfo.scormVersion} package "${finalTitle}" imported successfully!`,
        201
      );
    }
  );

  // Soft-archive a SCORM package (preserves historical progress — no hard delete)
  router.delete(
    '/api/scorm/packages/:id',
    requireAuth,
    requireRole(['teacher', 'admin']),
    (req: ScormAuthedRequest, res) => {
      const id = paramStr(req.params.id);
      const pkg = db.prepare('SELECT id, title, uploaded_by FROM scorm_packages WHERE id = ?').get(id) as
        | { id: string; title: string; uploaded_by: string | null }
        | undefined;
      if (!pkg) return fail(res, 404, 'SCORM package not found.', 'NOT_FOUND');
      if (req.user!.role !== 'admin' && pkg.uploaded_by !== req.user!.id) {
        return fail(res, 403, 'You can only archive SCORM packages you uploaded.', 'FORBIDDEN');
      }
      db.prepare("UPDATE scorm_packages SET status = 'archived' WHERE id = ?").run(id);
      logAudit(db, req.user!, 'SCORM_ARCHIVED', 'scorm_package', id, pkg.title);
      return ok(res, { id, status: 'archived' }, 'SCORM package archived.');
    }
  );

  // Serve extracted SCORM content safely inside /api/scorm/content/:packageId/*
  router.get('/api/scorm/content/:packageId/*filePath', (req, res) => {
    const packageId = paramStr(req.params.packageId);
    const rawFile = req.params.filePath;
    const relPath = Array.isArray(rawFile) ? rawFile.join('/') : String(rawFile || 'index.html');
    const pkg = db.prepare("SELECT storage_dir FROM scorm_packages WHERE id = ? AND status = 'published'").get(packageId) as
      | { storage_dir: string }
      | undefined;
    if (!pkg) return res.status(404).send('SCORM package not found.');

    const pkgDir = path.resolve(baseStorageDir, pkg.storage_dir);
    const targetPath = path.resolve(pkgDir, relPath);
    if (!targetPath.startsWith(pkgDir + path.sep) && targetPath !== pkgDir) {
      return res.status(403).send('Forbidden path.');
    }
    if (!fs.existsSync(targetPath) || fs.statSync(targetPath).isDirectory()) {
      return res.status(404).send('Asset not found.');
    }

    const ext = path.extname(targetPath).toLowerCase();
    res.setHeader('Content-Type', MIME_MAP[ext] || 'application/octet-stream');
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.sendFile(targetPath);
  });

  // Get learner's persisted SCORM CMI state
  router.get('/api/scorm/packages/:id/cmi', requireAuth, (req: ScormAuthedRequest, res) => {
    const packageId = paramStr(req.params.id);
    const row = db
      .prepare('SELECT * FROM scorm_cmi_state WHERE user_id = ? AND package_id = ?')
      .get(req.user!.id, packageId) as Record<string, unknown> | undefined;

    const state: ScormCmiState = row
      ? {
          packageId,
          completionStatus: String(row.completion_status),
          scoreRaw: row.score_raw !== null && row.score_raw !== undefined ? Number(row.score_raw) : null,
          scoreMax: row.score_max !== null && row.score_max !== undefined ? Number(row.score_max) : null,
          lessonLocation: String(row.lesson_location || ''),
          suspendData: String(row.suspend_data || ''),
          cmi: JSON.parse(String(row.cmi_json || '{}')),
          updatedAt: String(row.updated_at),
        }
      : {
          packageId,
          completionStatus: 'not attempted',
          scoreRaw: null,
          scoreMax: null,
          lessonLocation: '',
          suspendData: '',
          cmi: {},
          updatedAt: null,
        };
    return ok(res, { state });
  });

  // Commit learner's SCORM 1.2 / 2004 CMI runtime state
  router.post('/api/scorm/packages/:id/cmi', requireActiveProfile, (req: ScormAuthedRequest, res) => {
    const packageId = paramStr(req.params.id);
    const parsed = z
      .object({
        cmi: z.record(z.string()).default({}),
      })
      .safeParse(req.body);
    if (!parsed.success) return fail(res, 400, 'Invalid CMI payload.', 'VALIDATION_ERROR');

    const pkg = db.prepare('SELECT id FROM scorm_packages WHERE id = ?').get(packageId);
    if (!pkg) return fail(res, 404, 'SCORM package not found.', 'NOT_FOUND');

    const prev = db
      .prepare('SELECT completion_status FROM scorm_cmi_state WHERE user_id = ? AND package_id = ?')
      .get(req.user!.id, packageId) as { completion_status: string } | undefined;

    const cmi = parsed.data.cmi;
    const status =
      cmi['cmi.core.lesson_status'] ||
      cmi['cmi.completion_status'] ||
      cmi['cmi.success_status'] ||
      prev?.completion_status ||
      'incomplete';

    const rawScoreStr = cmi['cmi.core.score.raw'] ?? cmi['cmi.score.raw'];
    const maxScoreStr = cmi['cmi.core.score.max'] ?? cmi['cmi.score.max'];
    const scoreRaw = rawScoreStr !== undefined && rawScoreStr !== '' && !Number.isNaN(Number(rawScoreStr)) ? Number(rawScoreStr) : null;
    const scoreMax = maxScoreStr !== undefined && maxScoreStr !== '' && !Number.isNaN(Number(maxScoreStr)) ? Number(maxScoreStr) : null;
    const location = cmi['cmi.core.lesson_location'] || cmi['cmi.location'] || '';
    const suspendData = cmi['cmi.suspend_data'] || '';
    const now = new Date().toISOString();

    db.prepare(
      `INSERT INTO scorm_cmi_state (user_id, package_id, completion_status, score_raw, score_max, lesson_location, suspend_data, cmi_json, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
       ON CONFLICT(user_id, package_id) DO UPDATE SET
         completion_status = excluded.completion_status,
         score_raw = COALESCE(excluded.score_raw, scorm_cmi_state.score_raw),
         score_max = COALESCE(excluded.score_max, scorm_cmi_state.score_max),
         lesson_location = excluded.lesson_location,
         suspend_data = excluded.suspend_data,
         cmi_json = excluded.cmi_json,
         updated_at = excluded.updated_at`
    ).run(req.user!.id, packageId, status, scoreRaw, scoreMax, location, suspendData, JSON.stringify(cmi), now);

    const wasDone = prev?.completion_status === 'completed' || prev?.completion_status === 'passed';
    const isNowDone = status === 'completed' || status === 'passed';
    if (!wasDone && isNowDone) {
      updateUserStreakAndGamification(db, req.user!.id, { addArcadeXp: 50 });
    }

    return ok(res, { packageId, completionStatus: status, scoreRaw, updatedAt: now }, 'SCORM progress saved.');
  });

  return router;
}
