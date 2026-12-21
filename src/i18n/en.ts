// Localization-ready dictionary (English default; structured for Bemba, Nyanja, Tonga, or French packs)
export const EN_STRINGS = {
  appName: 'DigiSpark',
  tagline: 'Build real-world digital confidence, one practical lesson at a time.',
  skipToContent: 'Skip to main content',
  guestModeLabel: 'Offline Classroom Guest Mode',
  signOutSwitch: 'Sign Out / Switch Profile',
  nav: {
    learning: 'Learning',
    home: 'Home',
    paths: 'Learning Paths',
    practice: 'Practice & Arcade',
    progressOffline: 'Progress & Offline',
    achievements: 'Achievements',
    downloads: 'Downloads',
    profile: 'Profile & Safety',
    teacherWorkspace: 'Teacher Workspace',
    classes: 'Classes & Codes',
    assignments: 'Assignments',
    classProgress: 'Class Progress & Help',
    resources: 'Printable Guides',
    administration: 'Administration',
    contentLibrary: 'Content Library (CMS)',
    usersConsent: 'Users, Consent & Schools',
    reportsPrivacy: 'Reports, Incidents & Certs',
    auditSettings: 'Audit Log & Settings',
  },
  idleLock: {
    title: 'Shared-Device Session Locked',
    message: 'For your privacy on shared devices, your session automatically locked after 15 minutes of inactivity.',
    action: 'Sign In Again',
  },
} as const;

export type LocaleStrings = typeof EN_STRINGS;
