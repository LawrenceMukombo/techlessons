# ICT Foundations — Technical & Pilot Handoff Document

## 1. Architecture Overview

- **Frontend**: React 19, TypeScript, Vite, Tailwind CSS v4, Lucide icons, PWA (`public/manifest.webmanifest` + `public/sw.js`), IndexedDB offline lesson store & sync queue (`src/lib/offline.ts`).
- **Backend**: Express 5, TypeScript, Zod request validation, bcrypt password hashing, session token authentication (`sessions` table with expiry), RBAC middleware (`learner`, `teacher`, `admin`), centralized error handling, and `node:sqlite` (`DatabaseSync` in WAL mode) for zero-setup relational storage (`data/ict_foundations.db`).
- **PostgreSQL Readiness**: All tables use standard relational SQL with parameterized queries, explicit foreign keys, and `INSERT ... ON CONFLICT DO UPDATE` (upsert) semantics, ready for PostgreSQL migration on a VPS/cloud host.

## 2. Content Model & Admin Lesson Update Workflow

- Tables: `modules`, `lessons`, `lesson_versions`, `audit_logs`.
- Seeding (`server/seedData.ts`) uses `INSERT OR IGNORE` so restarting the server **never** overwrites admin edits.
- Every `PUT /api/admin/lessons/:id` automatically increments the lesson version (`v1.0 -> v1.1`), writes an immutable JSON snapshot to `lesson_versions` with `change_summary` and `created_by`, and appends an audit record to `audit_logs`.
- Restoring an older version (`POST /api/admin/lessons/:id/restore/:versionId`) creates a new bumped version rather than deleting history.

## 3. Consent-State Behavior (Proposed Zambia Design — Pending Legal Review)

> **Important**: This consent workflow is a proposed product implementation based on the pilot brief and Zambia's Data Protection Act (2021, Part IV Sec. 17). It is **not** legal approval and must be reviewed by Zambian legal counsel prior to public launch.

- Learners under 18 (`dateOfBirth` check) must have an **actively ticked** affirmative consent checkbox (never pre-ticked; class codes are never treated as consent).
- Minor accounts start in `pending_consent` status and are blocked from personal progress APIs (`403 CONSENT_PENDING`) until an administrator records verification (`POST /api/admin/users/:id/verify-consent` with method, notice version, and timestamp). No identity documents are collected.
- While pending, minors can immediately use **Offline Classroom Guest Mode** (non-personal, zero personal data saved to server).
- Teachers see only `consent_status` in class rosters, never guardian contact hints.
- Privacy requests (`withdrawal`, `access`, `correction`, `deletion`) are submitted via `/api/privacy/requests` and tracked by administrators.

## 4. Offline Behavior & Conflict Safety

- Learners can save individual lessons or full modules into IndexedDB (`ict_foundations_offline_v1`).
- Offline progress submissions enqueue into `sync_queue` with a unique `clientEventId`.
- When connectivity returns (or via the "Sync pending" button), `POST /api/progress/sync` deduplicates via `sync_events(client_event_id)` and merges non-destructively (`best_score = MAX`, `completed = OR`, `mastered = OR`, `attempts += 1`).

## 5. Accessibility & Child-Safety Controls

- **Implemented**: Text scaling (`SM`–`XL`), High Contrast mode, Simple Reading mode, Web Speech API narration, skip-to-content link, visible focus rings, keyboard- and touch-accessible simulations (no drag-only or mouse-precision requirements), and printable teacher guides/certificates.
- **Not yet validated**: Formal WCAG 2.2 AA audit with assistive technology users (NVDA, VoiceOver, TalkBack) must be completed before pilot launch.
- **Safety Exclusions Enforced**: No public chat, no learner messaging, no public profiles, no competitive leaderboards, no behavioral ads, and no public personal-data certificate lookup.

## 6. Known Limitations & Decisions Awaiting Approval

The following items are **intentionally left for school, curriculum, or legal confirmation** and must not be assumed approved:
1. Official Zambian legal & privacy review of the under-18 consent workflow, retention timelines, and cross-border hosting rules.
2. Confirmation of exact Zambian ICT curriculum documents and grade mappings with pilot schools.
3. Confirmation of pilot school device/browser minimums and certificate issuance criteria.
4. Phase 2 / Phase 3 roadmap items (not in MVP): spreadsheets & data basics module, email simulations, block-based coding projects, full parent portal, multi-language packs, LMS integration.
