import React from 'react';
import {
  Clock,
  AlertTriangle,
  Award,
  Flame,
  BarChart3,
  TrendingUp,
  Sparkles,
  Zap,
  BookOpen,
} from 'lucide-react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  PointElement,
  LineElement,
  ArcElement,
  RadialLinearScale,
  Title,
  Tooltip,
  Legend,
} from 'chart.js';
import { Bar, Line, Doughnut, PolarArea } from 'react-chartjs-2';
import { StudySession, AppSettings } from '../types';
import {
  calculateOverallAnalytics,
  generateProductivityInsights,
  formatDurationHuman,
} from '../services/analytics';

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  PointElement,
  LineElement,
  ArcElement,
  RadialLinearScale,
  Title,
  Tooltip,
  Legend
);

interface AnalyticsViewProps {
  sessions: StudySession[];
  theme: AppSettings['theme'];
}

export const AnalyticsView: React.FC<AnalyticsViewProps> = ({ sessions, theme }) => {
  const isDark = theme === 'dark';
  const analytics = calculateOverallAnalytics(sessions);
  const insights = generateProductivityInsights(sessions);

  if (sessions.length === 0) {
    return (
      <div className="p-12 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 text-center space-y-4 my-8">
        <div className="w-16 h-16 rounded-2xl bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 flex items-center justify-center mx-auto shadow-sm">
          <BarChart3 className="w-8 h-8" />
        </div>
        <h2 className="text-xl font-extrabold text-slate-900 dark:text-white">
          No Analytics Data Yet
        </h2>
        <p className="text-xs text-slate-500 dark:text-slate-400 max-w-md mx-auto leading-relaxed">
          Start and complete your first study session in the Focus Session tab or load Demo Data in Settings to view comprehensive productivity charts and insights.
        </p>
      </div>
    );
  }

  // 1. Weekly Focus Chart Data
  const last7Days: string[] = [];
  const dailyFocusMinutes: number[] = [];
  const now = new Date();

  for (let i = 6; i >= 0; i--) {
    const d = new Date(now);
    d.setDate(d.getDate() - i);
    const dateStr = d.toISOString().split('T')[0];
    last7Days.push(d.toLocaleDateString('en-US', { weekday: 'short' }));

    const mins = Math.round(
      sessions
        .filter((s) => s.startTime.startsWith(dateStr))
        .reduce((acc, cur) => acc + cur.actualDurationSeconds, 0) / 60
    );
    dailyFocusMinutes.push(mins);
  }

  const weeklyBarData = {
    labels: last7Days,
    datasets: [
      {
        label: 'Focus Minutes',
        data: dailyFocusMinutes,
        backgroundColor: isDark ? 'rgba(99, 102, 241, 0.85)' : 'rgba(79, 70, 229, 0.85)',
        borderRadius: 8,
      },
    ],
  };

  const weeklyBarOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: { legend: { display: false } },
    scales: {
      x: { grid: { display: false }, ticks: { color: isDark ? '#94a3b8' : '#64748b' } },
      y: { grid: { color: isDark ? '#334155' : '#f1f5f9' }, ticks: { color: isDark ? '#94a3b8' : '#64748b' }, beginAtZero: true },
    },
  };

  // 2. Distraction Breakdown Chart Data
  const catMap: Record<string, number> = {};
  sessions.forEach((s) => {
    s.distractions.forEach((d) => {
      catMap[d.category] = (catMap[d.category] || 0) + 1;
    });
  });

  const catLabels = Object.keys(catMap);
  const catCounts = Object.values(catMap);
  const doughnutColors = [
    '#f43f5e', '#fb923c', '#facc15', '#38bdf8', '#818cf8', '#a855f7', '#ec4899', '#10b981'
  ];

  const doughnutData = {
    labels: catLabels.length > 0 ? catLabels : ['Zero Distractions'],
    datasets: [
      {
        data: catCounts.length > 0 ? catCounts : [1],
        backgroundColor: catCounts.length > 0 ? doughnutColors.slice(0, catLabels.length) : ['#10b981'],
        borderWidth: 0,
      },
    ],
  };

  // 3. Focus Score Trend Line Chart Data
  const sortedSessionsByTime = [...sessions].sort(
    (a, b) => new Date(a.startTime).getTime() - new Date(b.startTime).getTime()
  );
  const trendLabels = sortedSessionsByTime.slice(-10).map((s, idx) => `Session #${idx + 1}`);
  const trendScores = sortedSessionsByTime.slice(-10).map((s) => s.focusScore);

  const scoreTrendData = {
    labels: trendLabels,
    datasets: [
      {
        label: 'Focus Score %',
        data: trendScores,
        borderColor: '#10b981',
        backgroundColor: 'rgba(16, 185, 129, 0.1)',
        fill: true,
        tension: 0.3,
        pointBackgroundColor: '#10b981',
        pointRadius: 4,
      },
    ],
  };

  const scoreTrendOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: { legend: { display: false } },
    scales: {
      x: { grid: { display: false }, ticks: { color: isDark ? '#94a3b8' : '#64748b' } },
      y: { grid: { color: isDark ? '#334155' : '#f1f5f9' }, ticks: { color: isDark ? '#94a3b8' : '#64748b' }, min: 0, max: 100 },
    },
  };

  // 4. Subject-wise Study Time Bar Chart Data
  const subjectTimeMap: Record<string, number> = {};
  sessions.forEach((s) => {
    subjectTimeMap[s.subject] = (subjectTimeMap[s.subject] || 0) + Math.round(s.actualDurationSeconds / 60);
  });

  const subjectLabels = Object.keys(subjectTimeMap);
  const subjectMinutes = Object.values(subjectTimeMap);

  const subjectChartData = {
    labels: subjectLabels,
    datasets: [
      {
        label: 'Minutes Studied',
        data: subjectMinutes,
        backgroundColor: [
          '#6366f1', '#a855f7', '#ec4899', '#38bdf8', '#10b981', '#f59e0b', '#ef4444'
        ].slice(0, subjectLabels.length),
        borderRadius: 8,
      },
    ],
  };

  return (
    <div className="space-y-6 animate-fade-in pb-12">
      {/* Title */}
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
          Study Performance Analytics
        </h1>
        <p className="text-xs text-slate-500 dark:text-slate-400">
          In-depth data metrics, distraction audit, focus trends, and subject distribution
        </p>
      </div>

      {/* 8 Overview Metric Cards Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-xs">
          <p className="text-[10px] font-semibold text-slate-400 uppercase">Total Study Time</p>
          <h3 className="text-lg font-black text-slate-900 dark:text-white mt-1">
            {formatDurationHuman(analytics.totalStudyTimeSeconds)}
          </h3>
          <p className="text-[11px] text-slate-500 mt-0.5">{analytics.totalSessionsCount} sessions total</p>
        </div>

        <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-xs">
          <p className="text-[10px] font-semibold text-slate-400 uppercase">Avg Session Length</p>
          <h3 className="text-lg font-black text-slate-900 dark:text-white mt-1">
            {analytics.averageSessionDurationMinutes} mins
          </h3>
          <p className="text-[11px] text-slate-500 mt-0.5">Per focus session</p>
        </div>

        <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-xs">
          <p className="text-[10px] font-semibold text-slate-400 uppercase">Total Distractions</p>
          <h3 className="text-lg font-black text-rose-600 dark:text-rose-400 mt-1">
            {analytics.totalDistractionsCount}
          </h3>
          <p className="text-[11px] text-slate-500 mt-0.5">Events recorded</p>
        </div>

        <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-xs">
          <p className="text-[10px] font-semibold text-slate-400 uppercase">Avg Distractions</p>
          <h3 className="text-lg font-black text-rose-600 dark:text-rose-400 mt-1">
            {analytics.averageDistractionsPerSession}
          </h3>
          <p className="text-[11px] text-slate-500 mt-0.5">Per study session</p>
        </div>

        <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-xs">
          <p className="text-[10px] font-semibold text-slate-400 uppercase">Average Focus Score</p>
          <h3 className="text-lg font-black text-emerald-600 dark:text-emerald-400 mt-1">
            {analytics.averageFocusScore}%
          </h3>
          <p className="text-[11px] text-slate-500 mt-0.5">Overall discipline</p>
        </div>

        <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-xs">
          <p className="text-[10px] font-semibold text-slate-400 uppercase">Best Focus Score</p>
          <h3 className="text-lg font-black text-emerald-600 dark:text-emerald-400 mt-1">
            {analytics.bestFocusScore}%
          </h3>
          <p className="text-[11px] text-slate-500 mt-0.5">Personal best</p>
        </div>

        <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-xs">
          <p className="text-[10px] font-semibold text-slate-400 uppercase">Longest Session</p>
          <h3 className="text-lg font-black text-indigo-600 dark:text-indigo-400 mt-1">
            {analytics.longestSessionMinutes} mins
          </h3>
          <p className="text-[11px] text-slate-500 mt-0.5">Max focus duration</p>
        </div>

        <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-xs">
          <p className="text-[10px] font-semibold text-slate-400 uppercase">Current / Best Streak</p>
          <h3 className="text-lg font-black text-amber-500 mt-1">
            🔥 {analytics.currentStreakDays} / {analytics.bestStreakDays} Days
          </h3>
          <p className="text-[11px] text-slate-500 mt-0.5">Consecutive days</p>
        </div>
      </div>

      {/* Rule-Based Insights Box */}
      <div className="p-5 rounded-2xl bg-slate-900 text-white shadow-lg space-y-3">
        <div className="flex items-center gap-2 font-bold text-xs uppercase tracking-wider text-indigo-300">
          <Sparkles className="w-4 h-4 text-indigo-400" />
          <span>Productivity & Focus Audit Insights</span>
        </div>
        <ul className="space-y-2 text-xs text-slate-200">
          {insights.map((insight, idx) => (
            <li key={idx} className="flex items-start gap-2">
              <Zap className="w-3.5 h-3.5 text-amber-400 shrink-0 mt-0.5" />
              <span>{insight}</span>
            </li>
          ))}
        </ul>
      </div>

      {/* 4 Interactive Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Chart 1: Weekly Focused Time */}
        <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-xs space-y-4">
          <div>
            <h3 className="font-bold text-slate-900 dark:text-white text-base">
              1. Weekly Focus Distribution
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Daily minutes focused over the last 7 days
            </p>
          </div>
          <div className="h-60 w-full pt-2">
            <Bar data={weeklyBarData} options={weeklyBarOptions} />
          </div>
        </div>

        {/* Chart 2: Distraction Category Doughnut */}
        <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-xs space-y-4">
          <div>
            <h3 className="font-bold text-slate-900 dark:text-white text-base">
              2. Distraction Breakdown
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Distribution of recorded distraction triggers
            </p>
          </div>
          <div className="h-60 w-full relative flex items-center justify-center">
            <Doughnut
              data={doughnutData}
              options={{
                responsive: true,
                maintainAspectRatio: false,
                plugins: { legend: { position: 'bottom', labels: { color: isDark ? '#cbd5e1' : '#475569', font: { size: 10 } } } },
                cutout: '70%',
              }}
            />
          </div>
        </div>

        {/* Chart 3: Focus Score Trend Line Chart */}
        <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-xs space-y-4">
          <div>
            <h3 className="font-bold text-slate-900 dark:text-white text-base">
              3. Focus Score Progression
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Focus score trend across recent study sessions
            </p>
          </div>
          <div className="h-60 w-full pt-2">
            <Line data={scoreTrendData} options={scoreTrendOptions} />
          </div>
        </div>

        {/* Chart 4: Subject-wise Study Time */}
        <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-xs space-y-4">
          <div>
            <h3 className="font-bold text-slate-900 dark:text-white text-base">
              4. Subject-wise Study Time
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Total study minutes invested per subject
            </p>
          </div>
          <div className="h-60 w-full pt-2">
            <Bar
              data={subjectChartData}
              options={{
                responsive: true,
                maintainAspectRatio: false,
                plugins: { legend: { display: false } },
                scales: {
                  x: { grid: { display: false }, ticks: { color: isDark ? '#94a3b8' : '#64748b' } },
                  y: { grid: { color: isDark ? '#334155' : '#f1f5f9' }, ticks: { color: isDark ? '#94a3b8' : '#64748b' }, beginAtZero: true },
                },
              }}
            />
          </div>
        </div>
      </div>
    </div>
  );
};
