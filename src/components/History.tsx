import React, { useState } from 'react';
import {
  Search,
  Filter,
  Trash2,
  Eye,
  Calendar,
  Clock,
  AlertTriangle,
  Award,
  X,
  ChevronDown,
  ArrowUpDown,
  BookOpen,
  Sparkles,
} from 'lucide-react';
import { StudySession } from '../types';
import { formatDurationHuman } from '../services/analytics';
import { deleteSessionById, clearAllSessions } from '../services/storage';

interface HistoryProps {
  sessions: StudySession[];
  onDataChanged: () => void;
  onShowToast: (message: string, type?: 'success' | 'error' | 'info') => void;
}

export const History: React.FC<HistoryProps> = ({
  sessions,
  onDataChanged,
  onShowToast,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedSubject, setSelectedSubject] = useState<string>('ALL');
  const [dateFilter, setDateFilter] = useState<'ALL' | 'TODAY' | 'WEEK' | 'MONTH'>('ALL');
  const [sortBy, setSortBy] = useState<'NEWEST' | 'OLDEST' | 'SCORE_HIGH' | 'DISTRACTIONS_HIGH'>('NEWEST');

  // Selected session for detail view modal
  const [detailSession, setDetailSession] = useState<StudySession | null>(null);

  // Deletion modals
  const [deleteCandidateId, setDeleteCandidateId] = useState<string | null>(null);
  const [isClearAllConfirmOpen, setIsClearAllConfirmOpen] = useState(false);

  // Extract unique subjects for filter dropdown
  const uniqueSubjects = Array.from(new Set(sessions.map((s) => s.subject)));

  // Filter & Search logic
  const now = new Date();
  const todayStr = now.toISOString().split('T')[0];

  const sevenDaysAgo = new Date();
  sevenDaysAgo.setDate(now.getDate() - 7);

  const thirtyDaysAgo = new Date();
  thirtyDaysAgo.setDate(now.getDate() - 30);

  let filtered = sessions.filter((s) => {
    // Search
    const searchMatch =
      s.subject.toLowerCase().includes(searchTerm.toLowerCase()) ||
      s.studyGoal.toLowerCase().includes(searchTerm.toLowerCase());

    if (!searchMatch) return false;

    // Subject Filter
    if (selectedSubject !== 'ALL' && s.subject !== selectedSubject) {
      return false;
    }

    // Date Filter
    const sDate = new Date(s.startTime);
    if (dateFilter === 'TODAY' && s.startTime.split('T')[0] !== todayStr) {
      return false;
    }
    if (dateFilter === 'WEEK' && sDate < sevenDaysAgo) {
      return false;
    }
    if (dateFilter === 'MONTH' && sDate < thirtyDaysAgo) {
      return false;
    }

    return true;
  });

  // Sorting
  filtered.sort((a, b) => {
    if (sortBy === 'NEWEST') return new Date(b.startTime).getTime() - new Date(a.startTime).getTime();
    if (sortBy === 'OLDEST') return new Date(a.startTime).getTime() - new Date(b.startTime).getTime();
    if (sortBy === 'SCORE_HIGH') return b.focusScore - a.focusScore;
    if (sortBy === 'DISTRACTIONS_HIGH') return b.distractions.length - a.distractions.length;
    return 0;
  });

  // Delete single session
  const handleDeleteSingle = (id: string) => {
    deleteSessionById(id);
    setDeleteCandidateId(null);
    onDataChanged();
    onShowToast('Study session deleted from history.', 'info');
  };

  // Clear all history
  const handleConfirmClearAll = () => {
    clearAllSessions();
    setIsClearAllConfirmOpen(false);
    onDataChanged();
    onShowToast('All study session history cleared.', 'info');
  };

  return (
    <div className="space-y-6 animate-fade-in pb-12">
      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
            Study Session History
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            View, search, filter, and audit past study focus logs
          </p>
        </div>

        {sessions.length > 0 && (
          <button
            onClick={() => setIsClearAllConfirmOpen(true)}
            className="px-4 py-2 rounded-xl border border-rose-200 dark:border-rose-900 bg-rose-50/50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300 font-semibold text-xs hover:bg-rose-100 dark:hover:bg-rose-900/60 transition-colors flex items-center gap-1.5 self-start sm:self-auto"
          >
            <Trash2 className="w-4 h-4" />
            <span>Clear All History</span>
          </button>
        )}
      </div>

      {/* Filter & Search Bar */}
      <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-xs grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {/* Search */}
        <div className="relative">
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search by subject or goal..."
            className="w-full pl-9 pr-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
        </div>

        {/* Filter Subject */}
        <div className="relative">
          <select
            value={selectedSubject}
            onChange={(e) => setSelectedSubject(e.target.value)}
            className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500 appearance-none"
          >
            <option value="ALL">All Subjects ({sessions.length})</option>
            {uniqueSubjects.map((sub) => (
              <option key={sub} value={sub}>
                {sub}
              </option>
            ))}
          </select>
          <ChevronDown className="w-4 h-4 text-slate-400 absolute right-3 top-2.5 pointer-events-none" />
        </div>

        {/* Date Filter */}
        <div className="relative">
          <select
            value={dateFilter}
            onChange={(e) => setDateFilter(e.target.value as any)}
            className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500 appearance-none"
          >
            <option value="ALL">All Time</option>
            <option value="TODAY">Today Only</option>
            <option value="WEEK">Last 7 Days</option>
            <option value="MONTH">Last 30 Days</option>
          </select>
          <ChevronDown className="w-4 h-4 text-slate-400 absolute right-3 top-2.5 pointer-events-none" />
        </div>

        {/* Sort */}
        <div className="relative">
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as any)}
            className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500 appearance-none"
          >
            <option value="NEWEST">Newest First</option>
            <option value="OLDEST">Oldest First</option>
            <option value="SCORE_HIGH">Highest Focus Score</option>
            <option value="DISTRACTIONS_HIGH">Most Distractions</option>
          </select>
          <ChevronDown className="w-4 h-4 text-slate-400 absolute right-3 top-2.5 pointer-events-none" />
        </div>
      </div>

      {/* History List Table / Cards */}
      {filtered.length === 0 ? (
        <div className="p-12 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 text-center space-y-3">
          <div className="w-12 h-12 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-400 flex items-center justify-center mx-auto">
            <BookOpen className="w-6 h-6" />
          </div>
          <h3 className="font-bold text-slate-800 dark:text-slate-200 text-sm">
            No Study Sessions Found
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 max-w-sm mx-auto">
            {sessions.length === 0
              ? 'You have not recorded any study sessions yet. Complete your first focus session to see it logged here!'
              : 'No session records match your search query or filter selection.'}
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((s) => {
            const dateStr = new Date(s.startTime).toLocaleDateString('en-US', {
              month: 'short',
              day: 'numeric',
              year: 'numeric',
              hour: '2-digit',
              minute: '2-digit',
            });

            return (
              <div
                key={s.id}
                className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-xs hover:border-indigo-300 dark:hover:border-indigo-800 transition-all flex flex-col md:flex-row md:items-center justify-between gap-4"
              >
                {/* Left Info */}
                <div className="space-y-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-slate-900 dark:text-white text-base truncate">
                      {s.subject}
                    </span>
                    <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-indigo-50 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300 shrink-0">
                      {s.sessionType}
                    </span>
                    {s.isDemo && (
                      <span className="px-1.5 py-0.5 rounded text-[9px] font-semibold bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300 shrink-0">
                        Demo
                      </span>
                    )}
                  </div>

                  <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                    Goal: {s.studyGoal || 'General Focus'}
                  </p>

                  <p className="text-[11px] text-slate-400 dark:text-slate-500 flex items-center gap-1 pt-1">
                    <Calendar className="w-3.5 h-3.5" />
                    <span>{dateStr}</span>
                  </p>
                </div>

                {/* Right Metrics & Actions */}
                <div className="flex items-center justify-between md:justify-end gap-6 border-t md:border-t-0 pt-3 md:pt-0 border-slate-100 dark:border-slate-800 shrink-0">
                  <div className="text-left md:text-right">
                    <p className="font-extrabold text-sm text-slate-900 dark:text-white">
                      {formatDurationHuman(s.actualDurationSeconds)}
                    </p>
                    <p className="text-[10px] text-slate-400">
                      Planned: {s.plannedDurationMinutes}m
                    </p>
                  </div>

                  <div className="text-left md:text-right">
                    <p className="font-bold text-xs text-rose-600 dark:text-rose-400">
                      {s.distractions.length} Distraction{s.distractions.length === 1 ? '' : 's'}
                    </p>
                  </div>

                  <div
                    className={`px-3 py-1.5 rounded-xl font-black text-sm ${
                      s.focusScore >= 80
                        ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
                        : s.focusScore >= 60
                        ? 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300'
                        : 'bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300'
                    }`}
                  >
                    {s.focusScore}%
                  </div>

                  <div className="flex items-center gap-1 pl-2 border-l border-slate-100 dark:border-slate-800">
                    <button
                      onClick={() => setDetailSession(s)}
                      className="p-2 rounded-lg text-slate-500 hover:text-indigo-600 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                      title="View session detail log"
                    >
                      <Eye className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => setDeleteCandidateId(s.id)}
                      className="p-2 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950 transition-colors"
                      title="Delete this session"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* SESSION DETAIL MODAL */}
      {detailSession && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/80 backdrop-blur-xs animate-fade-in">
          <div className="bg-white dark:bg-slate-900 rounded-3xl shadow-2xl border border-slate-200 dark:border-slate-800 max-w-xl w-full p-6 sm:p-8 space-y-6 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-4">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                  Detailed Study Log
                </span>
                <h2 className="text-xl font-extrabold text-slate-900 dark:text-white">
                  {detailSession.subject}
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Goal: {detailSession.studyGoal || 'General Focus'}
                </p>
              </div>
              <button
                onClick={() => setDetailSession(null)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Metrics Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs bg-slate-50 dark:bg-slate-800/50 p-4 rounded-xl border border-slate-200/60 dark:border-slate-700/60">
              <div>
                <p className="text-slate-400">Actual Duration</p>
                <p className="font-bold text-slate-900 dark:text-white mt-0.5">
                  {formatDurationHuman(detailSession.actualDurationSeconds)}
                </p>
              </div>
              <div>
                <p className="text-slate-400">Planned Duration</p>
                <p className="font-bold text-slate-900 dark:text-white mt-0.5">
                  {detailSession.plannedDurationMinutes} mins
                </p>
              </div>
              <div>
                <p className="text-slate-400">Completion %</p>
                <p className="font-bold text-indigo-600 dark:text-indigo-400 mt-0.5">
                  {Math.min(
                    100,
                    Math.round(
                      (detailSession.actualDurationSeconds / (detailSession.plannedDurationMinutes * 60)) * 100
                    )
                  )}
                  %
                </p>
              </div>
              <div>
                <p className="text-slate-400">Focus Score</p>
                <p className="font-bold text-emerald-600 dark:text-emerald-400 mt-0.5">
                  {detailSession.focusScore}%
                </p>
              </div>
              <div>
                <p className="text-slate-400">Distraction Count</p>
                <p className="font-bold text-rose-600 dark:text-rose-400 mt-0.5">
                  {detailSession.distractions.length}
                </p>
              </div>
              <div>
                <p className="text-slate-400">Session Type</p>
                <p className="font-bold text-indigo-600 dark:text-indigo-400 mt-0.5">
                  {detailSession.sessionType}
                </p>
              </div>
            </div>

            {/* Timestamps */}
            <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200/60 dark:border-slate-700/60 text-xs grid grid-cols-1 sm:grid-cols-2 gap-2">
              <div>
                <span className="text-slate-400 font-medium">Start Time: </span>
                <span className="font-bold text-slate-800 dark:text-slate-200">
                  {new Date(detailSession.startTime).toLocaleString('en-US', {
                    dateStyle: 'medium',
                    timeStyle: 'short',
                  })}
                </span>
              </div>
              <div>
                <span className="text-slate-400 font-medium">End Time: </span>
                <span className="font-bold text-slate-800 dark:text-slate-200">
                  {new Date(detailSession.endTime).toLocaleString('en-US', {
                    dateStyle: 'medium',
                    timeStyle: 'short',
                  })}
                </span>
              </div>
            </div>

            {/* Distraction events timeline */}
            <div className="space-y-3">
              <h3 className="font-bold text-slate-900 dark:text-white text-xs uppercase tracking-wider">
                Recorded Distractions Audit Log ({detailSession.distractions.length})
              </h3>

              {detailSession.distractions.length === 0 ? (
                <p className="text-xs text-emerald-600 dark:text-emerald-400 font-medium p-3 bg-emerald-50 dark:bg-emerald-950/40 rounded-xl">
                  🎉 Pure focus! Zero distractions were recorded during this study session.
                </p>
              ) : (
                <div className="space-y-2 max-h-52 overflow-y-auto pr-1">
                  {detailSession.distractions.map((d, i) => {
                    const timeLogged = new Date(d.timestamp).toLocaleTimeString([], {
                      hour: '2-digit',
                      minute: '2-digit',
                    });
                    return (
                      <div
                        key={d.id || i}
                        className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200/60 dark:border-slate-700/60 text-xs flex items-start justify-between gap-3"
                      >
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-bold text-slate-800 dark:text-slate-200">
                              {d.category}
                            </span>
                            <span className="text-[10px] text-slate-400">({timeLogged})</span>
                          </div>
                          {d.note && (
                            <p className="text-slate-500 dark:text-slate-400 text-[11px] mt-0.5">
                              "{d.note}"
                            </p>
                          )}
                        </div>
                        <span className="text-[10px] font-mono text-indigo-600 dark:text-indigo-400 font-bold shrink-0">
                          +{Math.floor(d.timeOffsetSeconds / 60)}m in
                        </span>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            <button
              onClick={() => setDetailSession(null)}
              className="w-full py-3 rounded-xl bg-slate-900 text-white dark:bg-slate-800 font-bold text-xs hover:bg-slate-800"
            >
              Close Details
            </button>
          </div>
        </div>
      )}

      {/* SINGLE DELETE CONFIRMATION MODAL */}
      {deleteCandidateId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/80 backdrop-blur-xs animate-fade-in">
          <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 max-w-sm w-full space-y-4 border border-slate-200 dark:border-slate-800">
            <h3 className="font-bold text-slate-900 dark:text-white text-base">
              Delete Session Record?
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Are you sure you want to delete this study session log? Dashboard statistics and analytics will update automatically.
            </p>
            <div className="flex items-center gap-3 pt-2">
              <button
                onClick={() => setDeleteCandidateId(null)}
                className="flex-1 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-300"
              >
                Cancel
              </button>
              <button
                onClick={() => handleDeleteSingle(deleteCandidateId)}
                className="flex-1 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold shadow-md shadow-rose-600/20"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}

      {/* CLEAR ALL CONFIRMATION MODAL */}
      {isClearAllConfirmOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/80 backdrop-blur-xs animate-fade-in">
          <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 max-w-sm w-full space-y-4 border border-slate-200 dark:border-slate-800">
            <div className="w-10 h-10 rounded-xl bg-rose-100 text-rose-600 dark:bg-rose-950 flex items-center justify-center">
              <AlertTriangle className="w-5 h-5" />
            </div>
            <h3 className="font-bold text-slate-900 dark:text-white text-base">
              Clear Entire Study History?
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              This action will permanently delete all {sessions.length} study session logs from LocalStorage. This action cannot be undone unless you export a backup first.
            </p>
            <div className="flex items-center gap-3 pt-2">
              <button
                onClick={() => setIsClearAllConfirmOpen(false)}
                className="flex-1 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-300"
              >
                Cancel
              </button>
              <button
                onClick={handleConfirmClearAll}
                className="flex-1 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold shadow-md shadow-rose-600/20"
              >
                Yes, Clear All
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
