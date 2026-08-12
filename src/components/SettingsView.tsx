import React, { useState, useRef } from 'react';
import {
  User,
  Target,
  Moon,
  Sun,
  Database,
  Download,
  Upload,
  RotateCcw,
  Sparkles,
  AlertTriangle,
  CheckCircle2,
  Trash2,
} from 'lucide-react';
import { FocusGuardData, UserProfile, Goals } from '../types';
import {
  saveFocusGuardData,
  loadDemoData,
  removeDemoData,
  resetAllData,
  exportDataAsJSON,
  importDataFromJSON,
  loadFocusGuardData,
} from '../services/storage';

interface SettingsViewProps {
  data: FocusGuardData;
  onDataUpdated: () => void;
  onToggleTheme: () => void;
  onShowToast: (message: string, type?: 'success' | 'error' | 'info') => void;
}

export const SettingsView: React.FC<SettingsViewProps> = ({
  data,
  onDataUpdated,
  onToggleTheme,
  onShowToast,
}) => {
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // Profile form state
  const [userName, setUserName] = useState(data.userProfile.name || '');
  const [studyGoal, setStudyGoal] = useState(data.userProfile.studyGoal || '');

  // Goals form state
  const [dailyHours, setDailyHours] = useState(data.goals.dailyStudyHoursGoal || 3);
  const [weeklyHours, setWeeklyHours] = useState(data.goals.weeklyStudyHoursGoal || 18);
  const [maxDistractions, setMaxDistractions] = useState(data.goals.maxDailyDistractionsLimit || 5);
  const [targetScore, setTargetScore] = useState(data.goals.targetFocusScore || 85);

  // Confirmation modals
  const [isResetConfirmOpen, setIsResetConfirmOpen] = useState(false);

  // Save profile changes
  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    if (!userName.trim()) {
      onShowToast('Student name cannot be empty.', 'error');
      return;
    }

    const current = loadFocusGuardData();
    current.userProfile.name = userName.trim();
    current.userProfile.studyGoal = studyGoal.trim();
    saveFocusGuardData(current);

    onDataUpdated();
    onShowToast('Student profile updated successfully!', 'success');
  };

  // Save goals changes
  const handleSaveGoals = (e: React.FormEvent) => {
    e.preventDefault();
    const current = loadFocusGuardData();
    current.goals = {
      dailyStudyHoursGoal: Number(dailyHours) || 1,
      weeklyStudyHoursGoal: Number(weeklyHours) || 5,
      maxDailyDistractionsLimit: Number(maxDistractions) || 0,
      targetFocusScore: Math.min(100, Math.max(0, Number(targetScore) || 80)),
    };
    saveFocusGuardData(current);

    onDataUpdated();
    onShowToast('Target goals saved successfully!', 'success');
  };

  // Load Demo Data
  const handleLoadDemoData = () => {
    loadDemoData();
    onDataUpdated();
    onShowToast('Realistic demo study sessions loaded!', 'success');
  };

  // Remove Demo Data
  const handleRemoveDemoData = () => {
    removeDemoData();
    onDataUpdated();
    onShowToast('Demo data removed from session history.', 'info');
  };

  // Reset All Application Data
  const handleConfirmReset = () => {
    resetAllData();
    setIsResetConfirmOpen(false);
    onDataUpdated();
    onShowToast('Application data reset to default empty state.', 'info');
  };

  // Export Data
  const handleExportData = () => {
    exportDataAsJSON();
    onShowToast('FocusGuard backup JSON file downloaded!', 'success');
  };

  // Import Data File Selection
  const handleImportFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const content = event.target?.result as string;
      const result = importDataFromJSON(content);

      if (result.success) {
        onDataUpdated();
        onShowToast('Backup data successfully imported and restored!', 'success');
      } else {
        onShowToast(result.error || 'Failed to import backup file.', 'error');
      }
    };
    reader.readAsText(file);

    // reset file input
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto animate-fade-in pb-12">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
          Settings & Preferences
        </h1>
        <p className="text-xs text-slate-500 dark:text-slate-400">
          Manage student profile, study targets, theme appearance, and JSON backup storage
        </p>
      </div>

      {/* 1. Student Profile Section */}
      <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-xs space-y-4">
        <div className="flex items-center gap-3 border-b border-slate-100 dark:border-slate-800 pb-3">
          <div className="w-10 h-10 rounded-xl bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 flex items-center justify-center">
            <User className="w-5 h-5" />
          </div>
          <div>
            <h2 className="font-bold text-slate-900 dark:text-white text-base">
              Student Profile
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">Personalize dashboard greetings and goal headers</p>
          </div>
        </div>

        <form onSubmit={handleSaveProfile} className="space-y-4 text-xs">
          <div>
            <label className="block font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1">
              Student Name
            </label>
            <input
              type="text"
              required
              value={userName}
              onChange={(e) => setUserName(e.target.value)}
              placeholder="e.g. Hasibul"
              className="w-full px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white text-sm"
            />
          </div>

          <div>
            <label className="block font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1">
              Target Academic Goal
            </label>
            <input
              type="text"
              value={studyGoal}
              onChange={(e) => setStudyGoal(e.target.value)}
              placeholder="e.g. Achieve 3.8 GPA & Master Software Engineering"
              className="w-full px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white text-sm"
            />
          </div>

          <button
            type="submit"
            className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs shadow-md shadow-indigo-600/20"
          >
            Save Profile
          </button>
        </form>
      </div>

      {/* 2. Target Goals Configuration */}
      <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-xs space-y-4">
        <div className="flex items-center gap-3 border-b border-slate-100 dark:border-slate-800 pb-3">
          <div className="w-10 h-10 rounded-xl bg-purple-50 dark:bg-purple-950/60 text-purple-600 dark:text-purple-400 flex items-center justify-center">
            <Target className="w-5 h-5" />
          </div>
          <div>
            <h2 className="font-bold text-slate-900 dark:text-white text-base">
              Study Goal Thresholds
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">Configure target hours and maximum distraction limits</p>
          </div>
        </div>

        <form onSubmit={handleSaveGoals} className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
          <div>
            <label className="block font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1">
              Daily Hours Goal
            </label>
            <input
              type="number"
              step="0.5"
              value={dailyHours}
              onChange={(e) => setDailyHours(parseFloat(e.target.value) || 0)}
              className="w-full px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white text-sm"
            />
          </div>

          <div>
            <label className="block font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1">
              Weekly Hours Goal
            </label>
            <input
              type="number"
              step="1"
              value={weeklyHours}
              onChange={(e) => setWeeklyHours(parseFloat(e.target.value) || 0)}
              className="w-full px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white text-sm"
            />
          </div>

          <div>
            <label className="block font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1">
              Max Daily Distractions Limit
            </label>
            <input
              type="number"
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
              value={targetScore}
              onChange={(e) => setTargetScore(parseInt(e.target.value, 10) || 0)}
              className="w-full px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white text-sm"
            />
          </div>

          <div className="sm:col-span-2 pt-2">
            <button
              type="submit"
              className="px-5 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-bold text-xs shadow-md shadow-purple-600/20"
            >
              Save Target Goals
            </button>
          </div>
        </form>
      </div>

      {/* 3. Theme & Appearance */}
      <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-xs flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-amber-50 dark:bg-amber-950/60 text-amber-500 flex items-center justify-center">
            {data.settings.theme === 'dark' ? <Moon className="w-5 h-5" /> : <Sun className="w-5 h-5" />}
          </div>
          <div>
            <h2 className="font-bold text-slate-900 dark:text-white text-base">
              Color Theme Mode
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Current mode: <span className="font-semibold uppercase">{data.settings.theme}</span>
            </p>
          </div>
        </div>

        <button
          onClick={onToggleTheme}
          className="px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-800 dark:text-slate-200 font-bold text-xs transition-colors"
        >
          Toggle to {data.settings.theme === 'dark' ? 'Light' : 'Dark'} Mode
        </button>
      </div>

      {/* 4. Demo Data Management (For Software Engineering Presentation) */}
      <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-xs space-y-4">
        <div className="flex items-center gap-3 border-b border-slate-100 dark:border-slate-800 pb-3">
          <div className="w-10 h-10 rounded-xl bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 flex items-center justify-center">
            <Sparkles className="w-5 h-5" />
          </div>
          <div>
            <h2 className="font-bold text-slate-900 dark:text-white text-base">
              Demo Data Generator
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Instantly populate realistic study logs for course viva & project presentation
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            onClick={handleLoadDemoData}
            className="px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs shadow-md shadow-indigo-600/20 flex items-center gap-2"
          >
            <Sparkles className="w-4 h-4" />
            <span>Load Demo Data</span>
          </button>

          <button
            onClick={handleRemoveDemoData}
            className="px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 font-semibold text-xs flex items-center gap-2"
          >
            <Trash2 className="w-4 h-4" />
            <span>Remove Demo Data</span>
          </button>
        </div>
      </div>

      {/* 5. Data Backup & System Reset */}
      <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-xs space-y-4">
        <div className="flex items-center gap-3 border-b border-slate-100 dark:border-slate-800 pb-3">
          <div className="w-10 h-10 rounded-xl bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 flex items-center justify-center">
            <Database className="w-5 h-5" />
          </div>
          <div>
            <h2 className="font-bold text-slate-900 dark:text-white text-base">
              Data Storage & Backup
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">Export as JSON or import backup file into LocalStorage</p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {/* Export */}
          <button
            onClick={handleExportData}
            className="px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-800 dark:text-slate-200 font-bold text-xs flex items-center gap-2 transition-colors"
          >
            <Download className="w-4 h-4" />
            <span>Export Data (JSON)</span>
          </button>

          {/* Import */}
          <button
            onClick={() => fileInputRef.current?.click()}
            className="px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-800 dark:text-slate-200 font-bold text-xs flex items-center gap-2 transition-colors"
          >
            <Upload className="w-4 h-4" />
            <span>Import Data (JSON)</span>
          </button>

          <input
            ref={fileInputRef}
            type="file"
            accept=".json"
            onChange={handleImportFile}
            className="hidden"
          />

          {/* Reset */}
          <button
            onClick={() => setIsResetConfirmOpen(true)}
            className="px-4 py-2.5 rounded-xl border border-rose-200 dark:border-rose-900 bg-rose-50/50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300 font-bold text-xs hover:bg-rose-100 transition-colors flex items-center gap-2 ml-auto"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Reset All Data</span>
          </button>
        </div>
      </div>

      {/* RESET CONFIRMATION MODAL */}
      {isResetConfirmOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/80 backdrop-blur-xs animate-fade-in">
          <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 max-w-sm w-full space-y-4 border border-slate-200 dark:border-slate-800">
            <div className="w-10 h-10 rounded-xl bg-rose-100 text-rose-600 flex items-center justify-center">
              <AlertTriangle className="w-5 h-5" />
            </div>
            <h3 className="font-bold text-slate-900 dark:text-white text-base">
              Reset Application Data?
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Are you sure you want to delete all user profile information, study session logs, and custom goals from LocalStorage?
            </p>
            <div className="flex items-center gap-3 pt-2">
              <button
                onClick={() => setIsResetConfirmOpen(false)}
                className="flex-1 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-300"
              >
                Cancel
              </button>
              <button
                onClick={handleConfirmReset}
                className="flex-1 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold shadow-md shadow-rose-600/20"
              >
                Reset Data
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
