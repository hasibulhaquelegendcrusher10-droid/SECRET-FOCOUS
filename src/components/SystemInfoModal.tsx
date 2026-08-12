import React from 'react';
import {
  X,
  Code2,
  Database,
  Calculator,
  Timer,
  Layers,
  ShieldCheck,
  CheckCircle2,
} from 'lucide-react';

interface SystemInfoModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const SystemInfoModal: React.FC<SystemInfoModalProps> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/80 backdrop-blur-sm animate-fade-in">
      <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-800 max-w-2xl w-full max-h-[90vh] flex flex-col overflow-hidden">
        {/* Modal Header */}
        <div className="p-6 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between bg-slate-50 dark:bg-slate-800/50">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-indigo-600 text-white flex items-center justify-center shadow-md">
              <Code2 className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                Software Engineering Architecture Overview
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                FocusGuard Course Project viva documentation & subsystem breakdown
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 overflow-y-auto space-y-6 text-sm text-slate-600 dark:text-slate-300">
          {/* Subsystems grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200/80 dark:border-slate-700/60">
              <div className="flex items-center gap-2 font-semibold text-slate-900 dark:text-white mb-2">
                <Timer className="w-4 h-4 text-indigo-500" />
                <span>1. Active Session Engine</span>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                Stateful countdown timer running in background with LocalStorage state recovery (`lastTickTimestamp`) to prevent timer destruction on page refreshes or tab switches.
              </p>
            </div>

            <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200/80 dark:border-slate-700/60">
              <div className="flex items-center gap-2 font-semibold text-slate-900 dark:text-white mb-2">
                <ShieldCheck className="w-4 h-4 text-emerald-500" />
                <span>2. Distraction Event Logger</span>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                Captures distraction category, offset seconds, and custom notes in real-time without pausing the study clock, keeping focus continuous.
              </p>
            </div>

            <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200/80 dark:border-slate-700/60">
              <div className="flex items-center gap-2 font-semibold text-slate-900 dark:text-white mb-2">
                <Calculator className="w-4 h-4 text-amber-500" />
                <span>3. Focus Score Algorithm</span>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                Deterministic mathematical formula combining completion ratio (`actual/planned`), distraction penalties (-7 pts each), and early termination deductions.
              </p>
            </div>

            <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200/80 dark:border-slate-700/60">
              <div className="flex items-center gap-2 font-semibold text-slate-900 dark:text-white mb-2">
                <Database className="w-4 h-4 text-blue-500" />
                <span>4. LocalStorage & Backup</span>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                Client-side persistence layer featuring JSON schema validation, JSON data export/import, demo data generation, and instant state recovery.
              </p>
            </div>
          </div>

          {/* Transparent Focus Score Formula Box */}
          <div className="p-4 rounded-xl bg-indigo-50/70 dark:bg-indigo-950/40 border border-indigo-200 dark:border-indigo-800">
            <h3 className="font-bold text-indigo-900 dark:text-indigo-200 text-xs uppercase tracking-wider mb-2">
              Transparent Focus Score Formula
            </h3>
            <div className="font-mono text-xs bg-white dark:bg-slate-900 p-3 rounded-lg border border-indigo-100 dark:border-indigo-900 text-slate-800 dark:text-slate-200 space-y-1">
              <p>CompletionScore = min(100, (ActualSeconds / PlannedSeconds) * 100)</p>
              <p>DistractionPenalty = min(50, DistractionCount * 7)</p>
              <p>EarlyQuitPenalty = (CompletionRatio &lt; 0.5) ? 15 : 0</p>
              <p className="font-bold text-indigo-600 dark:text-indigo-400 pt-1 border-t border-slate-200 dark:border-slate-800">
                FocusScore = clamp(0, 100, Math.round(CompletionScore - DistractionPenalty - EarlyQuitPenalty))
              </p>
            </div>
          </div>

          {/* Key SE Features checklist */}
          <div>
            <h3 className="font-semibold text-slate-900 dark:text-white mb-2 text-xs uppercase tracking-wider">
              System Verification Criteria
            </h3>
            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                <span>100% Client-Side LocalStorage</span>
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                <span>Consecutive Daily Streak System</span>
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                <span>Chart.js Visualization Engine</span>
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                <span>Safe JSON Backup Import/Export</span>
              </li>
            </ul>
          </div>
        </div>

        {/* Modal Footer */}
        <div className="p-4 border-t border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50 flex justify-end">
          <button
            onClick={onClose}
            className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-medium text-xs shadow-sm transition-colors"
          >
            Close Overview
          </button>
        </div>
      </div>
    </div>
  );
};
