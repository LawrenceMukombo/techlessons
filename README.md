# ICT Foundations — Practical Digital Skills Platform (Zambia Pilot MVP)

A safe, accessible, offline-capable web application (PWA) that teaches foundational ICT skills to beginners aged 8–18 and adult learners, with full Teacher class management and a **Versioned Administrator Lesson CMS** so administrators can update, add, publish, archive, or restore lessons whenever needed.

## Quick Start

```bash
npm install
npm run dev
```

- Frontend (Vite): `http://localhost:5173`
- Backend API (Express + SQLite): `http://localhost:3001`

### Production Build & Run

```bash
npm run check
npm test
npm run build
npm start
```

## Demo Accounts (Seeded Automatically — Idempotent Upsert)

| Role | Username | Password | Notes |
| --- | --- | --- | --- |
| **Administrator** | `admin` | `AdminPassword123!` | Full Content Library CMS (create/edit/version/restore lessons), Users, Consent Verification, Schools, Reports, Audit Log |
| **Teacher** | `teacher` | `TeacherPassword123!` | Classes (`ZM7ICT`), Assignments, Progress & CSV Export, Printable Classroom Guides |
| **Adult Learner** | `learner` | `LearnerPassword123!` | Beginner path, immediate access |
| **Youth Learner (Verified)** | `thandiwe` | `LearnerPassword123!` | Minor with verified consent, enrolled in Grade 7 ICT |
| **Youth Learner (Pending)** | `mwila_pending` | `LearnerPassword123!` | Demonstrates Zambia pending-consent gate + Offline Classroom Guest Mode fallback |

## Key Capabilities Implemented

- **25 Interactive Lessons across 5 Core Modules**:
  1. Computer Basics (5 lessons)
  2. Files and Folders (5 lessons)
  3. Keyboard and Typing (5 lessons)
  4. Internet Basics & Safety (5 lessons)
  5. Documents & Presentations (5 lessons)
- **8-Part Lesson Pedagogy**: Objective, Plain-English Explanation + Path Examples (`Explore`, `Build`, `Apply`, `Beginner`), Hands-On Interactive Simulation (8 distinct accessible simulators), Guided Practice + Hints, Independent Challenge, Quick Assessment (retry without shame), Recap, and Next Step + Flag for Teacher Help.
- **Versioned Admin Lesson CMS**: Create new modules/lessons, edit any lesson's text, simulation, or quiz questions visually, auto-increment versions (`v1.0 → v1.1 → v1.2`), inspect full version history, and restore any prior version safely without wiping history. Every edit is logged in `audit_logs`.
- **Offline-First PWA**: Download individual lessons or full modules to IndexedDB for offline study; offline quiz/progress submissions queue locally and sync idempotently (`clientEventId`) when connectivity returns.
- **Accessibility Controls (WCAG 2.2 AA Target)**: Adjustable text size (SM/MD/LG/XL), High Contrast mode, Simple Reading mode, optional Web Speech API narration, skip-to-content link, and keyboard/touch-friendly simulations.
- **Child Safety & Proposed Zambia Consent Flow**: No public chat, no learner-to-learner messaging, no public profiles, no leaderboards, no behavioral advertising; age-based consent routing (`< 18` requires affirmative consent and remains `pending_consent` until verified, with non-personal Offline Classroom Guest Mode available).

See [`HANDOFF.md`](./HANDOFF.md) for architecture details, security controls, known limitations, and decisions awaiting legal, school, or curriculum approval.
