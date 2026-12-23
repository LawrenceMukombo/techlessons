export type UserRole = 'learner' | 'teacher' | 'admin';

export type LearningPathId = 'explore' | 'build' | 'apply' | 'beginner';

export type ConsentStatus = 'not_required' | 'pending_consent' | 'verified' | 'withdrawn';

export type LessonStatus = 'draft' | 'review' | 'published' | 'archived';

export type SimulationType =
  | 'device-sorter'
  | 'file-organizer'
  | 'typing-practice'
  | 'browser-inspector'
  | 'password-lab'
  | 'phishing-inspector'
  | 'document-editor'
  | 'slide-builder'
  | 'spreadsheet-lab'
  | 'email-composer'
  | 'code-debugger'
  | 'desktop-sandbox'
  | 'escape-room'
  | 'boss-battle';

export interface UserProfile {
  id: string;
  username: string;
  displayName: string;
  role: UserRole;
  dateOfBirth: string | null;
  isMinor: boolean;
  consentStatus: ConsentStatus;
  consentMethod: string | null;
  consentNoticeVersion: string | null;
  consentVerifiedAt: string | null;
  learningPath: LearningPathId;
  schoolId: string | null;
  schoolName?: string | null;
  schoolLogoText?: string | null;
  preferredTextSize: 'sm' | 'md' | 'lg' | 'xl';
  highContrast: boolean;
  simpleReadingMode: boolean;
  narrationEnabled: boolean;
  createdAt: string;
}

export interface ModuleItem {
  id: string;
  slug: string;
  title: string;
  description: string;
  icon: string;
  sortOrder: number;
  color: string;
  lessonCount?: number;
  createdAt: string;
  updatedAt: string;
}

export interface QuizQuestion {
  id: string;
  prompt: string;
  options: string[];
  correctIndex: number;
  hint: string;
  explanation: string;
}

export interface SimulationConfig {
  type: SimulationType;
  title: string;
  instructions: string;
  touchAlternativeNote: string;
  data: Record<string, unknown>;
}

export interface PathExamples {
  explore: string;
  build: string;
  apply: string;
  beginner: string;
}

export interface LessonMedia {
  imageUrl?: string;
  imageAlt?: string;
  videoUrl?: string;
  videoTitle?: string;
  captions?: string;
}

export interface LessonContent {
  objective: string;
  explanation: string[];
  narrationScript: string;
  media?: LessonMedia;
  pathExamples: PathExamples;
  simulation: SimulationConfig;
  guidedPractice: {
    steps: string[];
    hints: string[];
  };
  independentChallenge: {
    prompt: string;
    checklist: string[];
    sampleSolution: string;
  };
  quiz: QuizQuestion[];
  recap: string[];
  glossary?: Array<{ term: string; definition: string }>;
}

export interface LessonItem {
  id: string;
  moduleId: string;
  moduleTitle?: string;
  slug: string;
  title: string;
  summary: string;
  durationMinutes: number;
  sortOrder: number;
  status: LessonStatus;
  version: string;
  recommendedPaths: LearningPathId[];
  skills: string[];
  content: LessonContent;
  createdBy?: string | null;
  createdByName?: string | null;
  updatedBy: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface LessonVersionRecord {
  id: string;
  lessonId: string;
  version: string;
  title: string;
  status: LessonStatus;
  changeSummary: string;
  snapshot: LessonItem;
  createdBy: string | null;
  createdByName?: string | null;
  createdAt: string;
}

export interface LessonProgressRecord {
  id: string;
  userId: string;
  lessonId: string;
  completed: boolean;
  mastered: boolean;
  simulationCompleted: boolean;
  bestScore: number;
  lastScore: number;
  attempts: number;
  timeSpentSeconds: number;
  flaggedForHelp: boolean;
  helpNote: string | null;
  completedAt: string | null;
  updatedAt: string;
}

export interface BadgeRecord {
  id: string;
  code: string;
  title: string;
  description: string;
  icon: string;
  earnedAt: string;
}

export interface CertificateRecord {
  id: string;
  certificateCode: string;
  userId: string;
  displayName: string;
  courseTitle: string;
  schoolId: string | null;
  schoolName: string | null;
  schoolLogoText: string | null;
  averageMastery: number;
  issuedAt: string;
  revoked: boolean;
  revokedReason: string | null;
}

export interface ClassRecord {
  id: string;
  name: string;
  gradeLevel: string;
  teacherId: string;
  schoolId: string | null;
  classCode: string;
  codeActive: boolean;
  learnerCount?: number;
  createdAt: string;
}

export interface AssignmentRecord {
  id: string;
  classId: string;
  className?: string;
  lessonId: string;
  lessonTitle?: string;
  instructions: string;
  dueDate: string | null;
  createdAt: string;
}

export interface SchoolRecord {
  id: string;
  name: string;
  district: string;
  province: string;
  logoText: string;
  certificateBrandingApproved: boolean;
  createdAt: string;
}

export interface PrivacyRequestRecord {
  id: string;
  userId: string;
  username?: string;
  displayName?: string;
  requestType: 'withdrawal' | 'access' | 'correction' | 'deletion';
  details: string;
  status: 'open' | 'in_review' | 'completed';
  createdAt: string;
  resolvedAt: string | null;
}

export interface IncidentReportRecord {
  id: string;
  userId: string | null;
  username?: string | null;
  displayName?: string | null;
  category: string;
  description: string;
  status: 'open' | 'in_review' | 'resolved';
  createdAt: string;
}

export interface HelpFlagRecord {
  progressId: string;
  learnerId: string;
  learnerName: string;
  learnerUsername: string;
  lessonId: string;
  lessonTitle: string;
  helpNote: string;
  updatedAt: string;
}

export interface MissedQuestionRecord {
  lessonId: string;
  lessonTitle: string;
  question: QuizQuestion;
  missedAt: string;
}

export interface GamificationProfile {
  arcadeXp: number;
  currentStreak: number;
  lastActiveDate: string | null;
  missedQuestions: MissedQuestionRecord[];
}

export interface OnlineUserItem {
  id: string;
  displayName: string;
  username: string;
  role: UserRole;
  learningPath: LearningPathId;
  availability: 'available' | 'focus';
  statusText: string;
  lastSeenAt: string;
  isMe: boolean;
}

export interface CollaborationReply {
  id: string;
  requestId: string;
  senderId: string;
  senderName: string;
  senderRole: UserRole;
  message: string;
  createdAt: string;
}

export interface CollaborationRequestRecord {
  id: string;
  senderId: string;
  senderName: string;
  senderRole: UserRole;
  recipientId: string | null;
  recipientName: string | null;
  category: 'help' | 'group_work' | 'project_partner';
  topic: string;
  message: string;
  status: 'open' | 'accepted' | 'resolved';
  createdAt: string;
  replies: CollaborationReply[];
}

export interface AuditLogRecord {
  id: string;
  actorId: string | null;
  actorName: string;
  action: string;
  entityType: string;
  entityId: string | null;
  details: string;
  createdAt: string;
}

export type AppLocale = 'en' | 'bem' | 'nya' | 'toi' | 'sw' | 'fr';

export interface NotificationRecord {
  id: string;
  userId: string;
  type: string;
  title: string;
  body: string;
  linkTab: string | null;
  readAt: string | null;
  createdAt: string;
}

export interface DailyQuestItem {
  id: string;
  title: string;
  description: string;
  xpReward: number;
  progress: number;
  target: number;
  completed: boolean;
  claimed: boolean;
}

export interface FlashcardItem {
  cardId: string;
  lessonId: string;
  lessonTitle: string;
  front: string;
  back: string;
  due: boolean;
  intervalDays: number;
  repetitions: number;
  nextReviewAt: string | null;
}

export interface ProjectSubmissionRecord {
  id: string;
  userId: string;
  authorName?: string;
  classId: string | null;
  projectType: 'document' | 'spreadsheet' | 'code';
  title: string;
  payload: Record<string, unknown>;
  status: 'draft' | 'submitted' | 'graded';
  rubricClarity: number | null;
  rubricAccuracy: number | null;
  rubricCreativity: number | null;
  teacherFeedback: string;
  createdAt: string;
  updatedAt: string;
}

export interface LiveSessionRecord {
  id: string;
  classId: string | null;
  teacherId: string;
  teacherName: string;
  lessonId: string;
  lessonTitle: string;
  title: string;
  status: 'waiting' | 'active' | 'ended';
  currentQuestionIndex: number;
  joinCode: string;
  participantCount: number;
  correctCount: number;
  totalResponses: number;
  createdAt: string;
  updatedAt: string;
}

export interface GuardianOverview {
  learnerId: string;
  learnerName: string;
  username: string;
  learningPath: LearningPathId;
  consentStatus: string;
  guardianName: string;
  guardianContact: string;
  weeklyGoalMinutes: number;
  verifiedAt: string | null;
  completedLessons: number;
  masteredLessons: number;
  totalMinutesLearned: number;
  averageScore: number;
  certificates: CertificateRecord[];
}

export interface ScormPackageRecord {
  id: string;
  title: string;
  description: string;
  scormVersion: '1.2' | '2004';
  launchHref: string;
  launchUrl: string;
  manifestIdentifier: string;
  uploadedBy: string | null;
  uploaderName?: string;
  status: 'published' | 'archived';
  createdAt: string;
  myStatus?: string;
  myScore?: number | null;
}

export interface ScormCmiState {
  packageId: string;
  completionStatus: string;
  scoreRaw: number | null;
  scoreMax: number | null;
  lessonLocation: string;
  suspendData: string;
  cmi: Record<string, string>;
  updatedAt: string | null;
}

export type ScamCategoryId =
  | 'mobile_money'
  | 'phishing_sms'
  | 'investment_crypto'
  | 'job_scholarship'
  | 'romance_social'
  | 'online_shopping'
  | 'impersonation_gov'
  | 'tech_support_ai';

export interface ScamCommentRecord {
  id: string;
  storyId: string;
  isAnonymous: boolean;
  authorDisplayName: string;
  body: string;
  createdAt: string;
}

export interface ScamStoryRecord {
  id: string;
  isAnonymous: boolean;
  authorDisplayName: string;
  category: ScamCategoryId;
  title: string;
  storyText: string;
  originalLanguage: string;
  originalTranscript: string;
  inputMode: 'typed' | 'voice';
  redFlags: string[];
  lessonLearned: string;
  amountLostHint: string;
  channel: string;
  likesCount: number;
  status: 'published' | 'hidden';
  createdAt: string;
  comments: ScamCommentRecord[];
  commentCount: number;
  commentLimit: number;
}

export type ScamCustomGameType = 'rapid_scenario' | 'chat_roleplay' | 'red_flag_detective';

export interface ScamCustomGameRecord {
  id: string;
  gameType: ScamCustomGameType;
  title: string;
  category: ScamCategoryId;
  xpReward: number;
  payload: Record<string, unknown>;
  createdBy: string | null;
  status: 'published' | 'archived';
  createdAt: string;
  updatedAt: string;
}

export interface AntiFraudHelplineRecord {
  id: string;
  country: string;
  agency: string;
  category: string;
  primaryNumber: string;
  altNumber: string;
  ussdOrWeb: string;
  description: string;
  status: 'published' | 'archived';
  createdAt: string;
}

export const MASTERY_THRESHOLD_PERCENT = 80;
export const CONSENT_NOTICE_VERSION = 'zm-pilot-notice-v1.0';
