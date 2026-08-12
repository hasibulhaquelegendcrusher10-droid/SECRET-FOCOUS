import React, { useState } from 'react';
import {
  Target,
  Clock,
  AlertTriangle,
  Award,
  Edit2,
  CheckCircle2,
  Sparkles,
} from 'lucide-react';
import { Goals, StudySession } from '../types';
import { calculateGoalProgress } from '../services/analytics';
import { saveFocusGuardData, loadFocusGuardData } from '../services/storage';

interface GoalsViewProps {
  goals: Goals;
  sessions: StudySession[];
  onGoalsUpdated: () => void;
  onShowToast: (message: string, type?: 'success' | 'error' | 'info') => void;
}

export const GoalsView: React.FC<GoalsViewProps> = ({
  goals,
  sessions,
  onGoalsUpdated,
  onShowToast,
}) => {
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);

  // Form states for editing goals
  const [dailyHours, setDailyHours] = useState(goals.dailyStudyHoursGoal || 3);
  const [weeklyHours, setWeeklyHours] = useState(goals.weeklyStudyHoursGoal || 18);
  const [maxDistractions, setMaxDistractions] = useState(goals.maxDailyDistractionsLimit || 5);
  const [targetScore, setTargetScore] = useState(goals.targetFocusScore || 85);

  const goalProgress = calculateGoalProgress(sessions, goals);

  const handleSaveGoals = (e: React.FormEvent) => {
    e.preventDefault();

    const newGoals: Goals = {
      dailyStudyHoursGoal: Number(dailyHours) || 1,
      weeklyStudyHoursGoal: Number(weeklyHours) || 5,
      maxDailyDistractionsLimit: Number(maxDistractions) || 0,
      targetFocusScore: Math.min(100, Math.max(0, Number(targetScore) || 80)),
    };

    const data = loadFocusGuardData();
    data.goals = newGoals;
    saveFocusGuardData(data);

    setIsEditModalOpen(false);
    onGoalsUpdated();
    onShowToast('Study goals updated successfully!', 'success');
  };

  return (
    <div className="space-y-6 animate-fade-in pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
            Study Goal Tracking
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Set target study hours, distraction thresholds, and focus benchmarks
          </p>
        </div>

        <button
          onClick={() => {
            setDailyHours(goals.dailyStudyHoursGoal);
            setWeeklyHours(goals.weeklyStudyHoursGoal);
            setMaxDistractions(goals.maxDailyDistractionsLimit);
            setTargetScore(goals.targetFocusScore);
            setIsEditModalOpen(true);
          }}
          className="px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs shadow-md shadow-indigo-600/20 flex items-center gap-2 transition-all self-start sm:self-auto"
        >
          <Edit2 className="w-4 h-4" />
          <span>Edit Target Goals</span>
        </button>
      </div>

      {/* 4 Goal Progress Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Daily Study Goal */}
        <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 flex items-center justify-center">
                <Clock className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-bold text-slate-900 dark:text-white text-sm">
                  Daily Study Goal
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">Target hours today</p>
              </div>
            </div>

            <span
              className={`px-3 py-1 rounded-full text-xs font-bold ${
                goalProgress.dailyGoalPercentage >= 100
                  ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
                  : 'bg-indigo-100 text-indigo-800 dark:bg-indigo-950 dark:text-indigo-300'
              }`}
            >
              {goalProgress.dailyGoalPercentage >= 100 ? 'Goal Met! 🎉' : 'In Progress'}
            </span>
          </div>

          <div className="space-y-1">
            <div className="flex justify-between text-xs font-bold">
              <span className="text-slate-700 dark:text-slate-300">
                {goalProgress.todayStudyHours} hrs studied
              </span>
              <span className="text-indigo-600 dark:text-indigo-400">
                Target: {goalProgress.dailyGoalHours} hrs ({goalProgress.dailyGoalPercentage}%)
              </span>
            </div>
            <div className="w-full h-3 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
              <div
                className="h-full rounded-full bg-indigo-600 transition-all duration-500"
                style={{ width: `${goalProgress.dailyGoalPercentage}%` }}
              />
            </div>
          </div>
        </div>

        {/* Weekly Study Goal */}
        <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-purple-50 dark:bg-purple-950/60 text-purple-600 dark:text-purple-400 flex items-center justify-center">
                <Target className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-bold text-slate-900 dark:text-white text-sm">
                  Weekly Study Goal
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">7-day study time window</p>
              </div>
            </div>

            <span
              className={`px-3 py-1 rounded-full text-xs font-bold ${
                goalProgress.weeklyGoalPercentage >= 100
                  ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
                  : 'bg-purple-100 text-purple-800 dark:bg-purple-950 dark:text-purple-300'
              }`}
            >
              {goalProgress.weeklyGoalPercentage >= 100 ? 'Goal Met! 🎉' : 'In Progress'}
            </span>
          </div>

          <div className="space-y-1">
            <div className="flex justify-between text-xs font-bold">
              <span className="text-slate-700 dark:text-slate-300">
                {goalProgress.weeklyStudyHours} hrs studied
              </span>
              <span className="text-purple-600 dark:text-purple-400">
                Target: {goalProgress.weeklyGoalHours} hrs ({goalProgress.weeklyGoalPercentage}%)
              </span>
            </div>
            <div className="w-full h-3 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
              <div
                className="h-full rounded-full bg-purple-600 transition-all duration-500"
                style={{ width: `${goalProgress.weeklyGoalPercentage}%` }}
              />
            </div>
          </div>
        </div>

        {/* Max Daily Distractions Limit */}
        <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-rose-50 dark:bg-rose-950/60 text-rose-600 dark:text-rose-400 flex items-center justify-center">
                <AlertTriangle className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-bold text-slate-900 dark:text-white text-sm">
                  Daily Distraction Threshold
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">Maximum allowed today</p>
              </div>
            </div>

            <span
              className={`px-3 py-1 rounded-full text-xs font-bold ${
                goalProgress.todayDistractions <= goalProgress.maxDailyDistractionsLimit
                  ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
                  : 'bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300'
              }`}
            >
              {goalProgress.todayDistractions <= goalProgress.maxDailyDistractionsLimit
                ? 'Within Limit 👍'
                : 'Limit Exceeded ⚠️'}
            </span>
          </div>

          <div className="flex items-center justify-between p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50 text-xs">
            <span className="text-slate-500 dark:text-slate-400 font-medium">Recorded Today:</span>
            <span className="font-black text-rose-600 dark:text-rose-400 text-sm">
              {goalProgress.todayDistractions} / {goalProgress.maxDailyDistractionsLimit} max
            </span>
          </div>
        </div>

        {/* Target Focus Score */}
        <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
                <Award className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-bold text-slate-900 dark:text-white text-sm">
                  Target Focus Score
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">Desired focus efficiency</p>
              </div>
            </div>

            <span
              className={`px-3 py-1 rounded-full text-xs font-bold ${
                goalProgress.todayFocusScore >= goalProgress.targetFocusScore
                  ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
                  : 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300'
              }`}
            >
              {goalProgress.todayFocusScore >= goalProgress.targetFocusScore
                ? 'Benchmark Met! 🏆'
                : 'Below Target'}
            </span>
          </div>

          <div className="flex items-center justify-between p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50 text-xs">
            <span className="text-slate-500 dark:text-slate-400 font-medium">Current Today Score:</span>
            <span className="font-black text-emerald-600 dark:text-emerald-400 text-sm">
              {goalProgress.todayFocusScore}% (Target: {goalProgress.targetFocusScore}%)
            </span>
          </div>
        </div>
      </div>

      {/* EDIT GOALS MODAL */}
      {isEditModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/80 backdrop-blur-xs animate-fade-in">
          <div className="bg-white dark:bg-slate-900 rounded-3xl shadow-2xl border border-slate-200 dark:border-slate-800 max-w-md w-full p-6 sm:p-8 space-y-6">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-4">
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                Edit Target Study Goals
              </h2>
              <button
                onClick={() => setIsEditModalOpen(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSaveGoals} className="space-y-4 text-xs">
              <div>
                <label className="block font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1">
                  Daily Study Hours Goal
                </label>
                <input
                  type="number"
                  step="0.5"
                  min="0.5"
                  max="24"
                  value={dailyHours}
                  onChange={(e) => setDailyHours(parseFloat(e.target.value) || 0)}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white text-sm"
                />
              </div>

              <div>
                <label className="block font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1">
                  Weekly Study Hours Goal
                </label>
                <input
                  type="number"
                  step="1"
                  min="1"
                  max="168"
                  value={weeklyHours}
                  onChange={(e) => setWeeklyHours(parseFloat(e.target.value) || 0)}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white text-sm"
                />
              </div>

              <div>
                <label className="block font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1">
                  Max Daily Distractions Threshold
                </label>
                <input
                  type="number"
                  min="0"
                  max="50"
                  value={maxDistractions}
                  onChange={(e) => setMaxDistractions(parseInt(e.target.value, 10) || 0)}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white text-sm"
                />
              </div>

              <div>
                <label className="block font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1">
                  Target Focus Score (%)
                </label>
                <input
                  type="number"
                  min="50"
                  max="100"
                  value={targetScore}
                  onChange={(e) => setTargetScore(parseInt(e.target.value, 10) || 0)}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white text-sm"
                />
              </div>

              <div className="flex items-center gap-3 pt-4">
                <button
                  type="button"
                  onClick={() => setIsEditModalOpen(false)}
                  className="flex-1 py-3 rounded-xl border border-slate-300 dark:border-slate-700 font-semibold text-slate-700 dark:text-slate-300"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold shadow-md shadow-indigo-600/20"
                >
                  Save Goals
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
