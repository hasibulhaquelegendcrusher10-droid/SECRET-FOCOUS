import {
  StudySession,
  DistractionCategory,
  OverallAnalytics,
  DailyGoalProgress,
  Goals,
} from '../types';

/**
 * Calculates the Focus Score (0 - 100) based on actual study performance.
 *
 * Formula:
 * 1. Completion Ratio Score = min(100, (Actual Duration / Planned Duration) * 100)
 * 2. Distraction Penalty = Number of Distractions * 7 points (max deduction 50 points)
 * 3. Early Quit Penalty = If actual < 50% of planned duration, deduct 15 points
 * 4. Final Score = clamp(0, 100, Math.round(Completion Score - Distraction Penalty - Early Penalty))
 */
export function calculateFocusScore(
  actualDurationSeconds: number,
  plannedDurationMinutes: number,
  distractionCount: number
): number {
  if (actualDurationSeconds < 30) {
    return distractionCount === 0 ? 100 : Math.max(50, 100 - distractionCount * 10);
  }

  const plannedSeconds = plannedDurationMinutes * 60;
  const completionRatio = Math.min(1.0, actualDurationSeconds / plannedSeconds);
  const completionScore = completionRatio * 100;

  const distractionPenalty = Math.min(50, distractionCount * 7);
  const earlyQuitPenalty = completionRatio < 0.5 ? 15 : 0;

  const rawScore = completionScore - distractionPenalty - earlyQuitPenalty;
  return Math.max(0, Math.min(100, Math.round(rawScore)));
}

/**
 * Calculates current and best study streaks based on unique calendar dates of completed sessions.
 */
export function calculateStreak(sessions: StudySession[]): { currentStreak: number; bestStreak: number } {
  if (!sessions || sessions.length === 0) {
    return { currentStreak: 0, bestStreak: 0 };
  }

  // Extract unique dates formatted as YYYY-MM-DD in local time
  const dateSet = new Set<string>();
  sessions.forEach((s) => {
    if (s.actualDurationSeconds >= 60) {
      const d = new Date(s.startTime);
      const dateStr = d.toISOString().split('T')[0];
      dateSet.add(dateStr);
    }
  });

  const sortedDates = Array.from(dateSet).sort((a, b) => new Date(b).getTime() - new Date(a).getTime());

  if (sortedDates.length === 0) {
    return { currentStreak: 0, bestStreak: 0 };
  }

  const todayStr = new Date().toISOString().split('T')[0];
  const yesterdayDate = new Date();
  yesterdayDate.setDate(yesterdayDate.getDate() - 1);
  const yesterdayStr = yesterdayDate.toISOString().split('T')[0];

  let currentStreak = 0;

  // Check if today or yesterday is present to keep streak alive
  let checkDate = new Date();
  if (!dateSet.has(todayStr) && dateSet.has(yesterdayStr)) {
    checkDate = yesterdayDate;
  }

  while (true) {
    const curStr = checkDate.toISOString().split('T')[0];
    if (dateSet.has(curStr)) {
      currentStreak++;
      checkDate.setDate(checkDate.getDate() - 1);
    } else {
      break;
    }
  }

  // Calculate best streak historically
  let bestStreak = 0;
  let tempStreak = 0;
  const allAscending = Array.from(dateSet).sort((a, b) => new Date(a).getTime() - new Date(b).getTime());

  for (let i = 0; i < allAscending.length; i++) {
    if (i === 0) {
      tempStreak = 1;
    } else {
      const prev = new Date(allAscending[i - 1]);
      const curr = new Date(allAscending[i]);
      const diffTime = curr.getTime() - prev.getTime();
      const diffDays = Math.round(diffTime / (1000 * 3600 * 24));

      if (diffDays === 1) {
        tempStreak++;
      } else if (diffDays > 1) {
        tempStreak = 1;
      }
    }
    if (tempStreak > bestStreak) {
      bestStreak = tempStreak;
    }
  }

  return {
    currentStreak,
    bestStreak: Math.max(bestStreak, currentStreak),
  };
}

/**
 * Calculates overall statistical summaries across all recorded study sessions.
 */
export function calculateOverallAnalytics(sessions: StudySession[]): OverallAnalytics {
  if (!sessions || sessions.length === 0) {
    return {
      totalStudyTimeSeconds: 0,
      totalSessionsCount: 0,
      averageSessionDurationMinutes: 0,
      totalDistractionsCount: 0,
      averageDistractionsPerSession: 0,
      averageFocusScore: 0,
      bestFocusScore: 0,
      longestSessionMinutes: 0,
      currentStreakDays: 0,
      bestStreakDays: 0,
      topDistractionCategory: 'None',
      mostStudiedSubject: 'None',
    };
  }

  let totalStudyTimeSeconds = 0;
  let totalDistractionsCount = 0;
  let totalFocusScoreSum = 0;
  let bestFocusScore = 0;
  let longestSessionSeconds = 0;

  const categoryCounts: Record<string, number> = {};
  const subjectTime: Record<string, number> = {};

  sessions.forEach((s) => {
    totalStudyTimeSeconds += s.actualDurationSeconds;
    totalDistractionsCount += s.distractions.length;
    totalFocusScoreSum += s.focusScore;

    if (s.focusScore > bestFocusScore) bestFocusScore = s.focusScore;
    if (s.actualDurationSeconds > longestSessionSeconds) longestSessionSeconds = s.actualDurationSeconds;

    // Distraction frequency
    s.distractions.forEach((d) => {
      categoryCounts[d.category] = (categoryCounts[d.category] || 0) + 1;
    });

    // Subject study time
    subjectTime[s.subject] = (subjectTime[s.subject] || 0) + s.actualDurationSeconds;
  });

  const totalSessionsCount = sessions.length;
  const averageSessionDurationMinutes = Math.round((totalStudyTimeSeconds / totalSessionsCount) / 60);
  const averageDistractionsPerSession = Number((totalDistractionsCount / totalSessionsCount).toFixed(1));
  const averageFocusScore = Math.round(totalFocusScoreSum / totalSessionsCount);
  const longestSessionMinutes = Math.round(longestSessionSeconds / 60);

  // Top distraction category
  let topDistractionCategory = 'None';
  let maxCatCount = 0;
  Object.entries(categoryCounts).forEach(([cat, cnt]) => {
    if (cnt > maxCatCount) {
      maxCatCount = cnt;
      topDistractionCategory = cat;
    }
  });

  // Most studied subject
  let mostStudiedSubject = 'None';
  let maxSubjectTime = 0;
  Object.entries(subjectTime).forEach(([sub, sec]) => {
    if (sec > maxSubjectTime) {
      maxSubjectTime = sec;
      mostStudiedSubject = sub;
    }
  });

  const { currentStreak, bestStreak } = calculateStreak(sessions);

  return {
    totalStudyTimeSeconds,
    totalSessionsCount,
    averageSessionDurationMinutes,
    totalDistractionsCount,
    averageDistractionsPerSession,
    averageFocusScore,
    bestFocusScore,
    longestSessionMinutes,
    currentStreakDays: currentStreak,
    bestStreakDays: bestStreak,
    topDistractionCategory,
    mostStudiedSubject,
  };
}

/**
 * Calculates current progress toward daily and weekly study goals.
 */
export function calculateGoalProgress(sessions: StudySession[], goals: Goals): DailyGoalProgress {
  const todayStr = new Date().toISOString().split('T')[0];
  const now = new Date();

  // Start of week (Sunday or Monday, let's use 7 days ago window or current week Monday)
  const sevenDaysAgo = new Date();
  sevenDaysAgo.setDate(now.getDate() - 6);
  sevenDaysAgo.setHours(0, 0, 0, 0);

  let todayStudySeconds = 0;
  let todayDistractions = 0;
  let todayScoreSum = 0;
  let todaySessionsCount = 0;

  let weeklyStudySeconds = 0;

  sessions.forEach((s) => {
    const sDate = new Date(s.startTime);
    const sDateStr = sDate.toISOString().split('T')[0];

    // Today's metrics
    if (sDateStr === todayStr) {
      todayStudySeconds += s.actualDurationSeconds;
      todayDistractions += s.distractions.length;
      todayScoreSum += s.focusScore;
      todaySessionsCount++;
    }

    // Weekly metrics (last 7 days window)
    if (sDate >= sevenDaysAgo) {
      weeklyStudySeconds += s.actualDurationSeconds;
    }
  });

  const todayStudyHours = Number((todayStudySeconds / 3600).toFixed(1));
  const weeklyStudyHours = Number((weeklyStudySeconds / 3600).toFixed(1));

  const dailyGoalPercentage = Math.min(100, Math.round((todayStudyHours / (goals.dailyStudyHoursGoal || 3)) * 100));
  const weeklyGoalPercentage = Math.min(100, Math.round((weeklyStudyHours / (goals.weeklyStudyHoursGoal || 18)) * 100));

  const todayFocusScore = todaySessionsCount > 0 ? Math.round(todayScoreSum / todaySessionsCount) : 100;

  return {
    todayStudySeconds,
    todayStudyHours,
    dailyGoalHours: goals.dailyStudyHoursGoal,
    dailyGoalPercentage,
    todayDistractions,
    maxDailyDistractionsLimit: goals.maxDailyDistractionsLimit,
    todayFocusScore,
    targetFocusScore: goals.targetFocusScore,
    weeklyStudySeconds,
    weeklyStudyHours,
    weeklyGoalHours: goals.weeklyStudyHoursGoal,
    weeklyGoalPercentage,
  };
}

/**
 * Generates rule-based intelligent insights from user's study logs.
 */
export function generateProductivityInsights(sessions: StudySession[]): string[] {
  if (!sessions || sessions.length === 0) {
    return [
      'Welcome to FocusGuard! Start your first study session to unlock personalized productivity insights.',
      'Pro tip: Short, focused sessions of 25 minutes (Pomodoro technique) can significantly boost study retention.',
    ];
  }

  const insights: string[] = [];
  const analytics = calculateOverallAnalytics(sessions);

  // Distraction insight
  if (analytics.topDistractionCategory !== 'None') {
    insights.push(`"${analytics.topDistractionCategory}" is your top distraction category. Try placing your phone out of reach or closing unnecessary tabs.`);
  }

  // Duration insight
  const duration30Plus = sessions.filter((s) => s.plannedDurationMinutes >= 30);
  if (duration30Plus.length > 0) {
    const avgScoreLong = Math.round(duration30Plus.reduce((a, b) => a + b.focusScore, 0) / duration30Plus.length);
    if (avgScoreLong >= 80) {
      insights.push(`You perform exceptionally well in longer sessions (30m+), maintaining an average focus score of ${avgScoreLong}%.`);
    }
  }

  // Streak insight
  if (analytics.currentStreakDays >= 3) {
    insights.push(`Great job! You are on a ${analytics.currentStreakDays}-day study streak. Consistency builds mastery.`);
  } else if (analytics.currentStreakDays === 0) {
    insights.push(`Ready for today's session? Complete a study session today to start a new streak!`);
  }

  // Focus score insight
  if (analytics.averageFocusScore >= 85) {
    insights.push(`High Focus Efficiency: Your average focus score is ${analytics.averageFocusScore}%. You have strong study discipline.`);
  } else if (analytics.averageFocusScore < 70) {
    insights.push(`Your focus score averages ${analytics.averageFocusScore}%. Focus on reducing frequent brief distractions during study intervals.`);
  }

  // Most studied subject insight
  if (analytics.mostStudiedSubject !== 'None') {
    insights.push(`You have spent the most study time on "${analytics.mostStudiedSubject}".`);
  }

  return insights.slice(0, 4);
}

/**
 * Utility to format seconds into "2h 35m" or "45m" or "00:25:00"
 */
export function formatDurationHuman(seconds: number): string {
  if (seconds <= 0) return '0m';
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const secs = seconds % 60;

  if (hours > 0) {
    return `${hours}h ${minutes}m`;
  }
  if (minutes > 0) {
    return `${minutes}m`;
  }
  return `${secs}s`;
}

/**
 * Formats seconds into MM:SS or HH:MM:SS format for digital timers
 */
export function formatTimerDigits(totalSeconds: number): string {
  if (totalSeconds < 0) totalSeconds = 0;
  const hours = Math.floor(totalSeconds / 3600);
  const mins = Math.floor((totalSeconds % 3600) / 60);
  const secs = totalSeconds % 60;

  const pad = (n: number) => (n < 10 ? `0${n}` : `${n}`);

  if (hours > 0) {
    return `${pad(hours)}:${pad(mins)}:${pad(secs)}`;
  }
  return `${pad(mins)}:${pad(secs)}`;
}
