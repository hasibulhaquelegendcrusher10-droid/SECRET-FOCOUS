import {
  FocusGuardData,
  StudySession,
  UserProfile,
  Goals,
  AppSettings,
  ActiveSessionState,
} from '../types';

const STORAGE_KEY = 'focusguard_app_data_v1';

export const DEFAULT_USER_PROFILE: UserProfile = {
  name: '',
  studyGoal: 'Master software engineering & achieve top academic performance',
  createdAt: new Date().toISOString(),
  onboardingCompleted: false,
};

export const DEFAULT_GOALS: Goals = {
  dailyStudyHoursGoal: 3.0,
  weeklyStudyHoursGoal: 18.0,
  maxDailyDistractionsLimit: 5,
  targetFocusScore: 85,
};

export const DEFAULT_SETTINGS: AppSettings = {
  theme: 'light',
  soundEnabled: true,
  activeTab: 'dashboard',
};

export const DEFAULT_DATA: FocusGuardData = {
  version: '1.0.0',
  userProfile: DEFAULT_USER_PROFILE,
  sessions: [],
  goals: DEFAULT_GOALS,
  settings: DEFAULT_SETTINGS,
  activeSession: null,
};

/**
 * Loads entire FocusGuard state from LocalStorage safely.
 */
export function loadFocusGuardData(): FocusGuardData {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return DEFAULT_DATA;
    }
    const parsed = JSON.parse(raw) as FocusGuardData;

    // Validate structure
    return {
      version: parsed.version || '1.0.0',
      userProfile: { ...DEFAULT_USER_PROFILE, ...(parsed.userProfile || {}) },
      sessions: Array.isArray(parsed.sessions) ? parsed.sessions : [],
      goals: { ...DEFAULT_GOALS, ...(parsed.goals || {}) },
      settings: { ...DEFAULT_SETTINGS, ...(parsed.settings || {}) },
      activeSession: parsed.activeSession || null,
    };
  } catch (error) {
    console.error('Failed to load FocusGuard data from LocalStorage:', error);
    return DEFAULT_DATA;
  }
}

/**
 * Saves entire FocusGuard state to LocalStorage.
 */
export function saveFocusGuardData(data: FocusGuardData): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch (error) {
    console.error('Failed to save FocusGuard data to LocalStorage:', error);
  }
}

/**
 * Adds a new completed study session and persists.
 */
export function addCompletedSession(session: StudySession): FocusGuardData {
  const data = loadFocusGuardData();
  data.sessions = [session, ...data.sessions];
  data.activeSession = null; // clear active session
  saveFocusGuardData(data);
  return data;
}

/**
 * Deletes a single study session by ID.
 */
export function deleteSessionById(sessionId: string): FocusGuardData {
  const data = loadFocusGuardData();
  data.sessions = data.sessions.filter((s) => s.id !== sessionId);
  saveFocusGuardData(data);
  return data;
}

/**
 * Clears all study session history.
 */
export function clearAllSessions(): FocusGuardData {
  const data = loadFocusGuardData();
  data.sessions = [];
  data.activeSession = null;
  saveFocusGuardData(data);
  return data;
}

/**
 * Updates active session state in LocalStorage (e.g. on every second or distraction event).
 */
export function saveActiveSessionState(activeSession: ActiveSessionState | null): void {
  const data = loadFocusGuardData();
  data.activeSession = activeSession;
  saveFocusGuardData(data);
}

/**
 * Generates realistic Demo Data for software engineering viva demonstrations.
 */
export function generateDemoSessions(): StudySession[] {
  const now = new Date();
  const demoSessions: StudySession[] = [];

  const subjects = [
    { name: 'Software Engineering', type: 'Deep Focus' as const, goal: 'Requirements Engineering & UML Diagrams' },
    { name: 'Data Structures', type: 'Exam Prep' as const, goal: 'AVL Trees and Graph Algorithms' },
    { name: 'Database', type: 'Homework' as const, goal: 'Normalization & Complex SQL Joins' },
    { name: 'Mathematics', type: 'Revision' as const, goal: 'Linear Algebra Eigenvalues' },
    { name: 'Accounting', type: 'Reading' as const, goal: 'Financial Ratio Analysis' },
  ];

  // Past 7 days
  for (let dayOffset = 6; dayOffset >= 0; dayOffset--) {
    const dayDate = new Date(now);
    dayDate.setDate(dayDate.getDate() - dayOffset);

    // Generate 1 to 3 sessions per day
    const sessionsPerDay = dayOffset === 0 ? 2 : (dayOffset % 2 === 0 ? 2 : 1);

    for (let sIdx = 0; sIdx < sessionsPerDay; sIdx++) {
      const subjObj = subjects[(dayOffset + sIdx) % subjects.length];
      const plannedMins = [25, 30, 45, 60][(dayOffset + sIdx) % 4];
      const actualSecs = plannedMins * 60 - (sIdx === 1 ? 120 : 0);

      const sessionStartTime = new Date(dayDate);
      sessionStartTime.setHours(9 + sIdx * 4, 15, 0, 0);

      const sessionEndTime = new Date(sessionStartTime.getTime() + actualSecs * 1000);

      const distractionCount = (dayOffset + sIdx) % 3; // 0, 1, or 2 distractions
      const distractions = [];

      if (distractionCount >= 1) {
        distractions.push({
          id: `demo_dist_${dayOffset}_${sIdx}_1`,
          timestamp: new Date(sessionStartTime.getTime() + 600000).toISOString(),
          timeOffsetSeconds: 600,
          category: 'Phone' as const,
          note: 'Checked WhatsApp notification',
        });
      }
      if (distractionCount >= 2) {
        distractions.push({
          id: `demo_dist_${dayOffset}_${sIdx}_2`,
          timestamp: new Date(sessionStartTime.getTime() + 1800000).toISOString(),
          timeOffsetSeconds: 1800,
          category: 'Social Media' as const,
          note: 'Scrolled Instagram feed',
        });
      }

      // Calculate score
      const penalty = distractionCount * 7;
      const score = Math.max(70, Math.min(100, 100 - penalty));

      demoSessions.push({
        id: `demo_session_${dayOffset}_${sIdx}`,
        subject: subjObj.name,
        studyGoal: subjObj.goal,
        sessionType: subjObj.type,
        plannedDurationMinutes: plannedMins,
        actualDurationSeconds: actualSecs,
        startTime: sessionStartTime.toISOString(),
        endTime: sessionEndTime.toISOString(),
        distractions,
        focusScore: score,
        completed: true,
        isDemo: true,
      });
    }
  }

  return demoSessions;
}

/**
 * Loads Demo Data into LocalStorage without overwriting user name if present.
 */
export function loadDemoData(): FocusGuardData {
  const data = loadFocusGuardData();
  const demoSessions = generateDemoSessions();

  // Merge demo sessions with non-demo sessions
  const existingUserSessions = data.sessions.filter((s) => !s.isDemo);
  data.sessions = [...demoSessions, ...existingUserSessions];

  if (!data.userProfile.name) {
    data.userProfile.name = 'Hasibul';
  }
  data.userProfile.onboardingCompleted = true;

  saveFocusGuardData(data);
  return data;
}

/**
 * Removes all demo data from LocalStorage.
 */
export function removeDemoData(): FocusGuardData {
  const data = loadFocusGuardData();
  data.sessions = data.sessions.filter((s) => !s.isDemo);
  saveFocusGuardData(data);
  return data;
}

/**
 * Resets application data back to initial empty state.
 */
export function resetAllData(): FocusGuardData {
  localStorage.removeItem(STORAGE_KEY);
  return DEFAULT_DATA;
}

/**
 * Exports FocusGuard state as a JSON string download.
 */
export function exportDataAsJSON(): void {
  const data = loadFocusGuardData();
  const jsonString = JSON.stringify(data, null, 2);
  const blob = new Blob([jsonString], { type: 'application/json' });
  const url = URL.createObjectURL(blob);

  const now = new Date().toISOString().split('T')[0];
  const a = document.createElement('a');
  a.href = url;
  a.download = `FocusGuard_Backup_${now}.json`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

/**
 * Validates and imports JSON data string.
 */
export function importDataFromJSON(jsonString: string): { success: boolean; data?: FocusGuardData; error?: string } {
  try {
    const parsed = JSON.parse(jsonString);

    if (!parsed || typeof parsed !== 'object') {
      return { success: false, error: 'Unable to import this file. Please select a valid FocusGuard backup.' };
    }

    if (!Array.isArray(parsed.sessions)) {
      return { success: false, error: 'Unable to import this file. Please select a valid FocusGuard backup.' };
    }

    const validatedData: FocusGuardData = {
      version: parsed.version || '1.0.0',
      userProfile: { ...DEFAULT_USER_PROFILE, ...(parsed.userProfile || {}) },
      sessions: parsed.sessions,
      goals: { ...DEFAULT_GOALS, ...(parsed.goals || {}) },
      settings: { ...DEFAULT_SETTINGS, ...(parsed.settings || {}) },
      activeSession: parsed.activeSession || null,
    };

    saveFocusGuardData(validatedData);
    return { success: true, data: validatedData };
  } catch (err: any) {
    return { success: false, error: 'Unable to import this file. Please select a valid FocusGuard backup.' };
  }
}
