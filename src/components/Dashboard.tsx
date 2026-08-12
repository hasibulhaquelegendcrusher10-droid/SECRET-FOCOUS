import React from 'react';
import {
  Clock,
  AlertTriangle,
  Award,
  Flame,
  Play,
  ArrowUpRight,
  TrendingUp,
  Sparkles,
  ChevronRight,
  Calendar,
} from 'lucide-react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  PointElement,
  LineElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js';
import { Bar, Doughnut } from 'react-chartjs-2';
import {
  FocusGuardData,
  AppSettings,
  StudySession,
} from '../types';
import {
  calculateOverallAnalytics,
  calculateGoalProgress,
  generateProductivityInsights,
  formatDurationHuman,
} from '../services/analytics';

// Register Chart.js components
ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  PointElement,
  LineElement,
  ArcElement,
  Title,
  Tooltip,
  Legend
);

interface DashboardProps {
  data: FocusGuardData;
  onNavigate: (tab: AppSettings['activeTab']) => void;
  onStartNewSession: () => void;
}

export const Dashboard: React.FC<DashboardProps> = ({
  data,
  onNavigate,
  onStartNewSession,
}) => {
  const { userProfile, sessions, goals, settings } = data;
  const isDark = settings.theme === 'dark';

  // Calculations
  const goalProgress = calculateGoalProgress(sessions, goals);
  const overallAnalytics = calculateOverallAnalytics(sessions);
  const insights = generateProductivityInsights(sessions);

  // Greeting time
  const hour = new Date().getHours();
  const timeGreeting =
    hour < 12 ? 'Good Morning' : hour < 18 ? 'Good Afternoon' : 'Good Evening';

  // Last 5 recent sessions
  const recentSessions = sessions.slice(0, 5);

  // Prepare 7-day weekly focus chart data
  const last7Days: string[] = [];
  const dailyFocusMinutes: number[] = [];

  const now = new Date();
  for (let i = 6; i >= 0; i--) {
    const d = new Date(now);
    d.setDate(d.getDate() - i);
    const dateStr = d.toISOString().split('T')[0];
    const dayLabel = d.toLocaleDateString('en-US', { weekday: 'short' });

    last7Days.push(dayLabel);

    // Sum focus seconds for this day
    const secs = sessions
      .filter((s) => s.startTime.startsWith(dateStr))
      .reduce((acc, cur) => acc + cur.actualDurationSeconds, 0);

    dailyFocusMinutes.push(Math.round(secs / 60));
  }

  const barChartData = {
    labels: last7Days,
    datasets: [
      {
        label: 'Focus Minutes',
        data: dailyFocusMinutes,
        backgroundColor: isDark ? 'rgba(99, 102, 241, 0.85)' : 'rgba(79, 70, 229, 0.85)',
        hoverBackgroundColor: isDark ? '#818cf8' : '#4338ca',
        borderRadius: 8,
      },
    ],
  };

  const barChartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
      tooltip: {
        callbacks: {
          label: (context: any) => `Focused: ${context.raw} mins`,
        },
      },
    },
    scales: {
      x: {
        grid: { display: false },
        ticks: { color: isDark ? '#94a3b8' : '#64748b', font: { size: 11 } },
      },
      y: {
        grid: { color: isDark ? '#334155' : '#f1f5f9' },
        ticks: { color: isDark ? '#94a3b8' : '#64748b', font: { size: 11 } },
        beginAtZero: true,
      },
    },
  };

  // Prepare Distraction Categories Doughnut Chart Data
  const catMap: Record<string, number> = {};
  sessions.forEach((s) => {
    s.distractions.forEach((d) => {
      catMap[d.category] = (catMap[d.category] || 0) + 1;
    });
  });

  const catLabels = Object.keys(catMap);
  const catCounts = Object.values(catMap);

  const doughnutColors = [
    '#f43f5e',
    '#fb923c',
    '#facc15',
    '#38bdf8',
    '#818cf8',
    '#a855f7',
    '#ec4899',
    '#10b981',
  ];

  const doughnutData = {
    labels: catLabels.length > 0 ? catLabels : ['No Distractions'],
    datasets: [
      {
        data: catCounts.length > 0 ? catCounts : [1],
        backgroundColor:
          catCounts.length > 0
            ? doughnutColors.slice(0, catLabels.length)
            : [isDark ? '#334155' : '#e2e8f0'],
        borderWidth: 0,
      },
    ],
  };

  const doughnutOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'bottom' as const,
        labels: {
          color: isDark ? '#cbd5e1' : '#475569',
          font: { size: 11 },
          padding: 12,
          usePointStyle: true,
        },
      },
    },
    cutout: '72%',
  };

  return (
    <div className="space-y-6 animate-fade-in pb-12">
      {/* Welcome Banner */}
      <div className="p-6 sm:p-8 rounded-2xl bg-gradient-to-r from-indigo-600 via-indigo-700 to-purple-700 text-white shadow-xl shadow-indigo-600/15 relative overflow-hidden flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
        <div className="relative z-10 space-y-1.5 max-w-xl">
          <div className="flex items-center gap-2 text-indigo-200 text-xs font-semibold uppercase tracking-wider">
            <Calendar className="w-3.5 h-3.5" />
            <span>Study Focus Dashboard</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            {timeGreeting}, {userProfile.name || 'Student'} 👋
          </h1>
          <p className="text-indigo-100 text-sm leading-relaxed opacity-90">
            {userProfile.studyGoal || 'Ready for another high-impact study session? Focus quality leads to academic excellence.'}
          </p>
        </div>

        <div className="relative z-10 shrink-0">
          <button
            onClick={onStartNewSession}
            className="px-6 py-3.5 rounded-xl bg-white text-indigo-700 font-bold text-sm shadow-lg hover:bg-indigo-50 transition-all flex items-center gap-2 transform active:scale-95"
          >
            <Play className="w-4 h-4 fill-indigo-700" />
            <span>Start Focus Session</span>
          </button>
        </div>

        {/* Decorative background circle */}
        <div className="absolute -right-10 -bottom-10 w-60 h-60 bg-white/10 rounded-full blur-2xl pointer-events-none" />
      </div>

      {/* 4 Key Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Today's Focus */}
        <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-xs flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 flex items-center justify-center shrink-0">
            <Clock className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
              Today's Focus
            </p>
            <h3 className="text-xl font-bold text-slate-900 dark:text-white mt-0.5">
              {formatDurationHuman(goalProgress.todayStudySeconds)}
            </h3>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
              Goal: {goalProgress.dailyGoalHours}h ({goalProgress.dailyGoalPercentage}%)
            </p>
          </div>
        </div>

        {/* Today's Distractions */}
        <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-xs flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-rose-50 dark:bg-rose-950/60 text-rose-600 dark:text-rose-400 flex items-center justify-center shrink-0">
            <AlertTriangle className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
              Today's Distractions
            </p>
            <h3 className="text-xl font-bold text-slate-900 dark:text-white mt-0.5">
              {goalProgress.todayDistractions}
            </h3>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
              Limit: {goalProgress.maxDailyDistractionsLimit} max
            </p>
          </div>
        </div>

        {/* Today's Focus Score */}
        <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-xs flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
            <Award className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
              Focus Score
            </p>
            <h3 className="text-xl font-bold text-slate-900 dark:text-white mt-0.5">
              {goalProgress.todayFocusScore}%
            </h3>
            <p className="text-[11px] text-emerald-600 dark:text-emerald-400 mt-1 font-medium">
              Target: {goalProgress.targetFocusScore}%
            </p>
          </div>
        </div>

        {/* Current Streak */}
        <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-xs flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-amber-50 dark:bg-amber-950/60 text-amber-500 flex items-center justify-center shrink-0">
            <Flame className="w-6 h-6 fill-amber-500" />
          </div>
          <div>
            <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
              Study Streak
            </p>
            <h3 className="text-xl font-bold text-slate-900 dark:text-white mt-0.5">
              {overallAnalytics.currentStreakDays} Days
            </h3>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
              Best: {overallAnalytics.bestStreakDays} Days
            </p>
          </div>
        </div>
      </div>

      {/* Rule-based Productivity Insights Box */}
      <div className="p-5 rounded-2xl bg-gradient-to-r from-slate-900 to-indigo-950 text-white shadow-md relative overflow-hidden">
        <div className="flex items-start gap-3">
          <div className="p-2 rounded-xl bg-indigo-500/20 text-indigo-400 shrink-0 mt-0.5">
            <Sparkles className="w-5 h-5" />
          </div>
          <div className="space-y-1">
            <h3 className="font-bold text-sm tracking-wide text-indigo-200 uppercase">
              Smart Study Insight
            </h3>
            <p className="text-sm text-slate-200 leading-relaxed">
              {insights[0]}
            </p>
          </div>
        </div>
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Weekly Focus Time Bar Chart */}
        <div className="lg:col-span-2 p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-xs flex flex-col">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-base font-bold text-slate-900 dark:text-white">
                Weekly Focus Trends
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Study minutes recorded over the last 7 days
              </p>
            </div>
            <button
              onClick={() => onNavigate('analytics')}
              className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline flex items-center gap-1"
            >
              <span>Full Analytics</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="h-64 w-full pt-2">
            <Bar data={barChartData} options={barChartOptions} />
          </div>
        </div>

        {/* Distraction Category Breakdown Doughnut Chart */}
        <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-xs flex flex-col">
          <div className="mb-4">
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              Distraction Breakdown
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Categories hindering study flow
            </p>
          </div>

          <div className="h-56 w-full relative flex items-center justify-center">
            <Doughnut data={doughnutData} options={doughnutOptions} />
            {catLabels.length === 0 && (
              <span className="absolute text-xs text-slate-400 font-medium text-center px-4">
                No distractions recorded yet 🎉
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Bottom Row: Goals Progress + Recent Sessions */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Today's Goals Progress */}
        <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              Goals Progress
            </h2>
            <button
              onClick={() => onNavigate('goals')}
              className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline"
            >
              Manage Goals
            </button>
          </div>

          {/* Daily Study Bar */}
          <div className="space-y-1.5">
            <div className="flex justify-between text-xs font-medium">
              <span className="text-slate-600 dark:text-slate-300">Daily Study Goal</span>
              <span className="text-slate-900 dark:text-white font-bold">
                {goalProgress.todayStudyHours}h / {goalProgress.dailyGoalHours}h
              </span>
            </div>
            <div className="w-full h-2.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
              <div
                className="h-full rounded-full bg-indigo-600 transition-all duration-500"
                style={{ width: `${goalProgress.dailyGoalPercentage}%` }}
              />
            </div>
          </div>

          {/* Weekly Study Bar */}
          <div className="space-y-1.5">
            <div className="flex justify-between text-xs font-medium">
              <span className="text-slate-600 dark:text-slate-300">Weekly Study Goal</span>
              <span className="text-slate-900 dark:text-white font-bold">
                {goalProgress.weeklyStudyHours}h / {goalProgress.weeklyGoalHours}h
              </span>
            </div>
            <div className="w-full h-2.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
              <div
                className="h-full rounded-full bg-purple-600 transition-all duration-500"
                style={{ width: `${goalProgress.weeklyGoalPercentage}%` }}
              />
            </div>
          </div>

          {/* Distraction Limit Indicator */}
          <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs">
            <span className="text-slate-500 dark:text-slate-400">Max Daily Distractions</span>
            <span
              className={`font-bold px-2 py-0.5 rounded ${
                goalProgress.todayDistractions <= goalProgress.maxDailyDistractionsLimit
                  ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
                  : 'bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300'
              }`}
            >
              {goalProgress.todayDistractions} / {goalProgress.maxDailyDistractionsLimit}
            </span>
          </div>
        </div>

        {/* Recent Study Sessions Table */}
        <div className="lg:col-span-2 p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-xs flex flex-col justify-between space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-slate-900 dark:text-white">
                Recent Study Sessions
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Latest completed study logs
              </p>
            </div>
            <button
              onClick={() => onNavigate('history')}
              className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline flex items-center gap-1"
            >
              <span>View All</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {recentSessions.length === 0 ? (
            <div className="text-center py-8 text-slate-400 text-xs">
              No sessions completed yet. Click "Start Focus Session" to begin tracking!
            </div>
          ) : (
            <div className="divide-y divide-slate-100 dark:divide-slate-800">
              {recentSessions.map((s: StudySession) => (
                <div key={s.id} className="py-3 flex items-center justify-between gap-4 text-xs">
                  <div className="space-y-0.5 min-w-0">
                    <p className="font-semibold text-slate-900 dark:text-white truncate">
                      {s.subject}
                    </p>
                    <p className="text-slate-500 dark:text-slate-400 truncate text-[11px]">
                      {s.studyGoal || 'General Study'}
                    </p>
                  </div>

                  <div className="flex items-center gap-4 shrink-0">
                    <div className="text-right">
                      <p className="font-medium text-slate-800 dark:text-slate-200">
                        {formatDurationHuman(s.actualDurationSeconds)}
                      </p>
                      <p className="text-[10px] text-slate-400">
                        {s.distractions.length} distraction{s.distractions.length === 1 ? '' : 's'}
                      </p>
                    </div>

                    <div
                      className={`px-2.5 py-1 rounded-lg font-bold text-xs ${
                        s.focusScore >= 80
                          ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
                          : s.focusScore >= 60
                          ? 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300'
                          : 'bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300'
                      }`}
                    >
                      {s.focusScore}%
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
