export type DistractionCategory =
  | 'Social Media'
  | 'Phone'
  | 'YouTube/Video'
  | 'Chatting'
  | 'Gaming'
  | 'Food/Break'
  | 'Noise'
  | 'Daydreaming'
  | 'Internet Browsing'
  | 'Other';

export interface DistractionEvent {
  id: string;
  timestamp: string; // ISO String
  timeOffsetSeconds: number; // Seconds into the study session
  category: DistractionCategory;
  note?: string;
}

export type SessionType =
  | 'Deep Focus'
  | 'Exam Prep'
  | 'Homework'
  | 'Reading'
  | 'Coding'
  | 'Revision'
  | 'General Study';

export interface StudySession {
  id: string;
  subject: string;
  studyGoal: string;
  sessionType: SessionType;
  plannedDurationMinutes: number;
  actualDurationSeconds: number;
  startTime: string; // ISO String
  endTime: string; // ISO String
  distractions: DistractionEvent[];
  focusScore: number; // 0 - 100
  completed: boolean; // True if timer completed or reached >90% planned duration
  isDemo?: boolean;
}

export interface ActiveSessionState {
  id: string;
  subject: string;
  studyGoal: string;
  sessionType: SessionType;
  plannedDurationMinutes: number;
  remainingSeconds: number;
  elapsedSeconds: number;
  isPaused: boolean;
  startTime: string; // ISO String
  lastTickTimestamp: number; // Date.now() for tab switch / refresh recovery
  distractions: DistractionEvent[];
}

export interface UserProfile {
  name: string;
  studyGoal: string;
  createdAt: string;
  onboardingCompleted: boolean;
}

export interface Goals {
  dailyStudyHoursGoal: number; // e.g. 3.0
  weeklyStudyHoursGoal: number; // e.g. 18.0
  maxDailyDistractionsLimit: number; // e.g. 5
  targetFocusScore: number; // e.g. 80
}

export interface AppSettings {
  theme: 'light' | 'dark';
  soundEnabled: boolean;
  activeTab: 'dashboard' | 'focus' | 'history' | 'analytics' | 'goals' | 'settings';
}

export interface FocusGuardData {
  version: string;
  userProfile: UserProfile;
  sessions: StudySession[];
  goals: Goals;
  settings: AppSettings;
  activeSession: ActiveSessionState | null;
}

export interface OverallAnalytics {
  totalStudyTimeSeconds: number;
  totalSessionsCount: number;
  averageSessionDurationMinutes: number;
  totalDistractionsCount: number;
  averageDistractionsPerSession: number;
  averageFocusScore: number;
  bestFocusScore: number;
  longestSessionMinutes: number;
  currentStreakDays: number;
  bestStreakDays: number;
  topDistractionCategory: string;
  mostStudiedSubject: string;
}

export interface DailyGoalProgress {
  todayStudySeconds: number;
  todayStudyHours: number;
  dailyGoalHours: number;
  dailyGoalPercentage: number;
  todayDistractions: number;
  maxDailyDistractionsLimit: number;
  todayFocusScore: number;
  targetFocusScore: number;
  weeklyStudySeconds: number;
  weeklyStudyHours: number;
  weeklyGoalHours: number;
  weeklyGoalPercentage: number;
}
