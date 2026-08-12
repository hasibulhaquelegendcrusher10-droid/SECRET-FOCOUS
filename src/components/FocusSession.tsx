import React, { useState, useEffect, useRef } from 'react';
import {
  Play,
  Pause,
  AlertTriangle,
  Square,
  Clock,
  Target,
  BookOpen,
  Sparkles,
  CheckCircle2,
  X,
  MessageSquare,
  Award,
  RefreshCw,
} from 'lucide-react';
import confetti from 'canvas-confetti';
import {
  ActiveSessionState,
  DistractionCategory,
  DistractionEvent,
  SessionType,
  StudySession,
} from '../types';
import {
  calculateFocusScore,
  formatTimerDigits,
  formatDurationHuman,
  calculateGoalProgress,
} from '../services/analytics';
import { saveActiveSessionState, addCompletedSession, loadFocusGuardData } from '../services/storage';

interface FocusSessionProps {
  activeSession: ActiveSessionState | null;
  onActiveSessionChange: (session: ActiveSessionState | null) => void;
  onSessionCompleted: () => void;
  onShowToast: (message: string, type?: 'success' | 'error' | 'info') => void;
}

const SUGGESTED_SUBJECTS = [
  'Software Engineering',
  'Data Structures',
  'Database',
  'Mathematics',
  'Accounting',
  'Other',
];

const DURATION_PRESETS = [15, 25, 30, 45, 60, 90];

const DISTRACTION_CATEGORIES: Array<{
  category: DistractionCategory;
  label: string;
  icon: string;
}> = [
  { category: 'Social Media', label: 'Social Media', icon: '📱' },
  { category: 'Phone', label: 'Phone Call / Text', icon: '📞' },
  { category: 'YouTube/Video', label: 'YouTube / Video', icon: '🎥' },
  { category: 'Chatting', label: 'Chatting', icon: '💬' },
  { category: 'Gaming', label: 'Gaming', icon: '🎮' },
  { category: 'Food/Break', label: 'Food / Snack', icon: '🍕' },
  { category: 'Noise', label: 'External Noise', icon: '🔊' },
  { category: 'Daydreaming', label: 'Daydreaming', icon: '💭' },
  { category: 'Internet Browsing', label: 'Web Surfing', icon: '🌐' },
  { category: 'Other', label: 'Other Distraction', icon: '⚠️' },
];

export const FocusSession: React.FC<FocusSessionProps> = ({
  activeSession,
  onActiveSessionChange,
  onSessionCompleted,
  onShowToast,
}) => {
  // Setup form states (when no session is active)
  const [selectedSubject, setSelectedSubject] = useState('Software Engineering');
  const [customSubject, setCustomSubject] = useState('');
  const [studyGoal, setStudyGoal] = useState('Complete Chapter & Practice Exercises');
  const [plannedMins, setPlannedMins] = useState(25);
  const [customMins, setCustomMins] = useState('');
  const [sessionType, setSessionType] = useState<SessionType>('Deep Focus');
  const [formError, setFormError] = useState('');

  // Modals inside session
  const [isDistractionModalOpen, setIsDistractionModalOpen] = useState(false);
  const [distractionCategory, setDistractionCategory] = useState<DistractionCategory>('Social Media');
  const [distractionNote, setDistractionNote] = useState('');

  const [isEndConfirmOpen, setIsEndConfirmOpen] = useState(false);
  const [isSummaryModalOpen, setIsSummaryModalOpen] = useState(false);
  const [summaryData, setSummaryData] = useState<StudySession | null>(null);

  // Timer reference for ticker loop
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  // Synchronize timer loop with activeSession state
  useEffect(() => {
    if (!activeSession || activeSession.isPaused) {
      if (timerRef.current) clearInterval(timerRef.current);
      return;
    }

    // Tick interval
    timerRef.current = setInterval(() => {
      const now = Date.now();
      const deltaSecs = Math.floor((now - activeSession.lastTickTimestamp) / 1000);

      if (deltaSecs >= 1) {
        const newRemaining = Math.max(0, activeSession.remainingSeconds - deltaSecs);
        const newElapsed = activeSession.elapsedSeconds + deltaSecs;

        const updatedSession: ActiveSessionState = {
          ...activeSession,
          remainingSeconds: newRemaining,
          elapsedSeconds: newElapsed,
          lastTickTimestamp: now,
        };

        saveActiveSessionState(updatedSession);
        onActiveSessionChange(updatedSession);

        // Timer finished!
        if (newRemaining <= 0) {
          if (timerRef.current) clearInterval(timerRef.current);
          handleFinishSession(updatedSession);
        }
      }
    }, 1000);

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [activeSession, onActiveSessionChange]);

  // Start new focus session handler
  const handleStartSession = (e: React.FormEvent) => {
    e.preventDefault();
    const finalSubject =
      selectedSubject === 'Other' ? customSubject.trim() : selectedSubject;

    if (!finalSubject) {
      setFormError('Please select or type a study subject.');
      return;
    }

    const duration =
      plannedMins === -1 ? parseInt(customMins, 10) : plannedMins;

    if (!duration || isNaN(duration) || duration <= 0) {
      setFormError('Please enter a valid study duration in minutes.');
      return;
    }

    const newActiveSession: ActiveSessionState = {
      id: `session_${Date.now()}`,
      subject: finalSubject,
      studyGoal: studyGoal.trim() || 'General Focus Study',
      sessionType,
      plannedDurationMinutes: duration,
      remainingSeconds: duration * 60,
      elapsedSeconds: 0,
      isPaused: false,
      startTime: new Date().toISOString(),
      lastTickTimestamp: Date.now(),
      distractions: [],
    };

    saveActiveSessionState(newActiveSession);
    onActiveSessionChange(newActiveSession);
    setFormError('');
    onShowToast(`Focus Session Started! Stay disciplined.`, 'info');
  };

  // Pause / Resume handler
  const handleTogglePause = () => {
    if (!activeSession) return;

    const updatedSession: ActiveSessionState = {
      ...activeSession,
      isPaused: !activeSession.isPaused,
      lastTickTimestamp: Date.now(),
    };

    saveActiveSessionState(updatedSession);
    onActiveSessionChange(updatedSession);
    onShowToast(
      updatedSession.isPaused ? 'Session Paused' : 'Session Resumed! Get back to study.',
      'info'
    );
  };

  // Open Distraction recorder modal
  const handleOpenDistractionModal = () => {
    setDistractionNote('');
    setDistractionCategory('Social Media');
    setIsDistractionModalOpen(true);
  };

  // Save Distraction event
  const handleSaveDistraction = () => {
    if (!activeSession) return;

    const newEvent: DistractionEvent = {
      id: `dist_${Date.now()}`,
      timestamp: new Date().toISOString(),
      timeOffsetSeconds: activeSession.elapsedSeconds,
      category: distractionCategory,
      note: distractionNote.trim() || undefined,
    };

    const updatedSession: ActiveSessionState = {
      ...activeSession,
      distractions: [...activeSession.distractions, newEvent],
      lastTickTimestamp: Date.now(),
    };

    saveActiveSessionState(updatedSession);
    onActiveSessionChange(updatedSession);
    setIsDistractionModalOpen(false);
    onShowToast('Distraction recorded. Get back to focus!', 'error');
  };

  // Trigger Finish Session & Summary
  const handleFinishSession = (currentActive: ActiveSessionState) => {
    const focusScore = calculateFocusScore(
      currentActive.elapsedSeconds,
      currentActive.plannedDurationMinutes,
      currentActive.distractions.length
    );

    const completedSession: StudySession = {
      id: currentActive.id,
      subject: currentActive.subject,
      studyGoal: currentActive.studyGoal,
      sessionType: currentActive.sessionType,
      plannedDurationMinutes: currentActive.plannedDurationMinutes,
      actualDurationSeconds: currentActive.elapsedSeconds,
      startTime: currentActive.startTime,
      endTime: new Date().toISOString(),
      distractions: currentActive.distractions,
      focusScore,
      completed: currentActive.remainingSeconds <= 0 || currentActive.elapsedSeconds >= currentActive.plannedDurationMinutes * 54,
    };

    setSummaryData(completedSession);
    setIsSummaryModalOpen(true);
  };

  // Save final session from summary modal into LocalStorage
  const handleConfirmSaveSummary = () => {
    if (!summaryData) return;

    // Trigger celebration confetti
    try {
      confetti({
        particleCount: 80,
        spread: 60,
        origin: { y: 0.6 },
      });
    } catch (e) {
      // ignore if confetti fails
    }

    const previousData = loadFocusGuardData();
    const prevProgress = calculateGoalProgress(previousData.sessions, previousData.goals);

    addCompletedSession(summaryData);
    onActiveSessionChange(null);
    setIsSummaryModalOpen(false);

    const newData = loadFocusGuardData();
    const newProgress = calculateGoalProgress(newData.sessions, newData.goals);

    // Goal completion messages
    if (prevProgress.dailyGoalPercentage < 100 && newProgress.dailyGoalPercentage >= 100) {
      onShowToast('🎉 Daily study goal completed!', 'success');
    } else if (prevProgress.weeklyGoalPercentage < 100 && newProgress.weeklyGoalPercentage >= 100) {
      onShowToast('🏆 You reached your weekly study target!', 'success');
    } else if (prevProgress.todayFocusScore < previousData.goals.targetFocusScore && summaryData.focusScore >= previousData.goals.targetFocusScore) {
      onShowToast('🌟 Excellent! Your focus score target has been reached.', 'success');
    } else {
      onShowToast('Session completed & saved to history!', 'success');
    }

    setSummaryData(null);
    onSessionCompleted();
  };

  // Calculate live session focus percentage
  const liveFocusScore = activeSession
    ? calculateFocusScore(
        activeSession.elapsedSeconds,
        activeSession.plannedDurationMinutes,
        activeSession.distractions.length
      )
    : 100;

  // Calculate SVG circular stroke offset for timer ring
  const plannedSecondsTotal = activeSession ? activeSession.plannedDurationMinutes * 60 : 1;
  const progressRatio = activeSession
    ? Math.max(0, Math.min(1, activeSession.remainingSeconds / plannedSecondsTotal))
    : 1;
  const strokeDashoffset = 283 * (1 - progressRatio);

  return (
    <div className="max-w-4xl mx-auto space-y-6 animate-fade-in pb-12">
      {!activeSession ? (
        /* PRE-SESSION SETUP FORM */
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-xl overflow-hidden">
          {/* Form Header */}
          <div className="p-6 sm:p-8 bg-gradient-to-r from-indigo-600 to-indigo-700 text-white flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-white/10 flex items-center justify-center text-white backdrop-blur-md">
              <Clock className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-xl sm:text-2xl font-bold">Configure Focus Session</h2>
              <p className="text-xs text-indigo-100 opacity-90 mt-0.5">
                Set your study objective, subject, and timer duration before starting.
              </p>
            </div>
          </div>

          <form onSubmit={handleStartSession} className="p-6 sm:p-8 space-y-6">
            {formError && (
              <div className="p-4 rounded-xl bg-rose-50 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-300 text-xs font-medium">
                {formError}
              </div>
            )}

            {/* Subject Select */}
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-2">
                Study Subject <span className="text-rose-500">*</span>
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 mb-3">
                {SUGGESTED_SUBJECTS.map((subj) => (
                  <button
                    key={subj}
                    type="button"
                    onClick={() => {
                      setSelectedSubject(subj);
                      setFormError('');
                    }}
                    className={`py-2.5 px-3 rounded-xl border text-xs font-semibold transition-all ${
                      selectedSubject === subj
                        ? 'bg-indigo-50 dark:bg-indigo-950/80 border-indigo-500 text-indigo-700 dark:text-indigo-300 shadow-xs'
                        : 'bg-slate-50 dark:bg-slate-800/50 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                    }`}
                  >
                    {subj}
                  </button>
                ))}
              </div>

              {selectedSubject === 'Other' && (
                <input
                  type="text"
                  required
                  value={customSubject}
                  onChange={(e) => setCustomSubject(e.target.value)}
                  placeholder="Type custom subject name (e.g. Physics / Machine Learning)"
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              )}
            </div>

            {/* Study Goal Input */}
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-2">
                Session Objective / Goal
              </label>
              <div className="relative">
                <input
                  type="text"
                  value={studyGoal}
                  onChange={(e) => setStudyGoal(e.target.value)}
                  placeholder="What specifically do you plan to achieve in this session?"
                  className="w-full px-4 py-3 pl-10 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
                <Target className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
              </div>
            </div>

            {/* Planned Duration Selection */}
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-2">
                Planned Duration
              </label>
              <div className="grid grid-cols-3 sm:grid-cols-6 gap-2.5 mb-3">
                {DURATION_PRESETS.map((mins) => (
                  <button
                    key={mins}
                    type="button"
                    onClick={() => {
                      setPlannedMins(mins);
                      setFormError('');
                    }}
                    className={`py-3 px-2 rounded-xl border text-center transition-all ${
                      plannedMins === mins
                        ? 'bg-indigo-600 border-indigo-600 text-white font-bold shadow-md'
                        : 'bg-slate-50 dark:bg-slate-800/50 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                    }`}
                  >
                    <span className="block text-sm font-extrabold">{mins}</span>
                    <span className="block text-[10px] opacity-80">mins</span>
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setPlannedMins(-1)}
                  className={`text-xs font-semibold hover:underline ${
                    plannedMins === -1
                      ? 'text-indigo-600 dark:text-indigo-400 font-bold'
                      : 'text-slate-500'
                  }`}
                >
                  Set Custom Duration
                </button>
                {plannedMins === -1 && (
                  <input
                    type="number"
                    min="1"
                    max="300"
                    value={customMins}
                    onChange={(e) => setCustomMins(e.target.value)}
                    placeholder="Enter minutes (e.g. 40)"
                    className="w-36 px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white text-xs"
                  />
                )}
              </div>
            </div>

            {/* Session Type */}
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-2">
                Session Type
              </label>
              <select
                value={sessionType}
                onChange={(e) => setSessionType(e.target.value as SessionType)}
                className="w-full px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                <option value="Deep Focus">Deep Focus</option>
                <option value="Exam Prep">Exam Prep</option>
                <option value="Homework">Homework</option>
                <option value="Reading">Reading</option>
                <option value="Coding">Coding</option>
                <option value="Revision">Revision</option>
                <option value="General Study">General Study</option>
              </select>
            </div>

            {/* Submit Button */}
            <div className="pt-4">
              <button
                type="submit"
                className="w-full py-4 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-base shadow-lg shadow-indigo-600/25 flex items-center justify-center gap-2 transition-all transform active:scale-98"
              >
                <Play className="w-5 h-5 fill-white" />
                <span>Start Focus Session</span>
              </button>
            </div>
          </form>
        </div>
      ) : (
        /* ACTIVE SESSION LIVE TIMER VIEW */
        <div className="space-y-6">
          {/* Active Session Info Header */}
          <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-lg flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold uppercase tracking-wider bg-indigo-100 text-indigo-800 dark:bg-indigo-950 dark:text-indigo-300">
                  {activeSession.sessionType}
                </span>
                <span className="text-xs text-slate-400">
                  Planned: {activeSession.plannedDurationMinutes}m
                </span>
              </div>
              <h2 className="text-xl font-extrabold text-slate-900 dark:text-white">
                {activeSession.subject}
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                <Target className="w-3.5 h-3.5 text-indigo-500" />
                <span>{activeSession.studyGoal}</span>
              </p>
            </div>

            <div className="flex items-center gap-3">
              <span
                className={`px-3 py-1 rounded-full text-xs font-bold flex items-center gap-1.5 ${
                  activeSession.isPaused
                    ? 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300'
                    : 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300 animate-pulse'
                }`}
              >
                <span
                  className={`w-2 h-2 rounded-full ${
                    activeSession.isPaused ? 'bg-amber-500' : 'bg-emerald-500'
                  }`}
                />
                <span>{activeSession.isPaused ? 'PAUSED' : 'STUDYING'}</span>
              </span>
            </div>
          </div>

          {/* Giant Timer Ring Card */}
          <div className="p-8 sm:p-12 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-xl flex flex-col items-center justify-center relative overflow-hidden text-center">
            {/* Background SVG Circular Timer */}
            <div className="relative w-64 h-64 sm:w-80 sm:h-80 flex items-center justify-center">
              <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
                <circle
                  cx="50"
                  cy="50"
                  r="45"
                  className="text-slate-100 dark:text-slate-800 stroke-current"
                  strokeWidth="6"
                  fill="transparent"
                />
                <circle
                  cx="50"
                  cy="50"
                  r="45"
                  className={`${
                    activeSession.isPaused
                      ? 'text-amber-500'
                      : 'text-indigo-600 dark:text-indigo-400'
                  } stroke-current transition-all duration-1000 ease-linear`}
                  strokeWidth="6"
                  strokeDasharray="283"
                  strokeDashoffset={strokeDashoffset}
                  strokeLinecap="round"
                  fill="transparent"
                />
              </svg>

              {/* Timer Digits Center Text */}
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-4xl sm:text-6xl font-black text-slate-900 dark:text-white tracking-tight font-mono">
                  {formatTimerDigits(activeSession.remainingSeconds)}
                </span>
                <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-widest mt-2">
                  {activeSession.isPaused ? 'Paused' : 'Remaining Time'}
                </span>
              </div>
            </div>

            {/* Quick Metrics Bar below timer */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 w-full max-w-xl mt-8 pt-6 border-t border-slate-100 dark:border-slate-800 text-center">
              <div>
                <p className="text-[10px] font-semibold text-slate-400 uppercase">Elapsed</p>
                <p className="text-sm font-bold text-slate-900 dark:text-white mt-0.5">
                  {formatDurationHuman(activeSession.elapsedSeconds)}
                </p>
              </div>
              <div>
                <p className="text-[10px] font-semibold text-slate-400 uppercase">Distractions</p>
                <p className="text-sm font-bold text-rose-600 dark:text-rose-400 mt-0.5">
                  {activeSession.distractions.length}
                </p>
              </div>
              <div>
                <p className="text-[10px] font-semibold text-slate-400 uppercase">Focus Score</p>
                <p className="text-sm font-bold text-emerald-600 dark:text-emerald-400 mt-0.5">
                  {liveFocusScore}%
                </p>
              </div>
              <div>
                <p className="text-[10px] font-semibold text-slate-400 uppercase">Pacing</p>
                <p className="text-sm font-bold text-indigo-600 dark:text-indigo-400 mt-0.5">
                  {Math.round((activeSession.elapsedSeconds / (activeSession.plannedDurationMinutes * 60)) * 100)}%
                </p>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-wrap items-center justify-center gap-4 mt-8 w-full max-w-md">
              {/* Pause / Resume */}
              <button
                onClick={handleTogglePause}
                className={`flex-1 py-3.5 px-5 rounded-xl font-bold text-sm flex items-center justify-center gap-2 shadow-md transition-all ${
                  activeSession.isPaused
                    ? 'bg-emerald-600 hover:bg-emerald-500 text-white'
                    : 'bg-amber-500 hover:bg-amber-400 text-white'
                }`}
              >
                {activeSession.isPaused ? (
                  <>
                    <Play className="w-4 h-4 fill-white" />
                    <span>Resume</span>
                  </>
                ) : (
                  <>
                    <Pause className="w-4 h-4 fill-white" />
                    <span>Pause</span>
                  </>
                )}
              </button>

              {/* I'm Distracted Button (Disabled when session is paused) */}
              <button
                onClick={handleOpenDistractionModal}
                disabled={activeSession.isPaused}
                title={activeSession.isPaused ? 'Resume session to record distractions' : 'Record a distraction event'}
                className={`flex-1 py-3.5 px-5 rounded-xl font-bold text-sm flex items-center justify-center gap-2 shadow-md transition-all ${
                  activeSession.isPaused
                    ? 'bg-slate-200 dark:bg-slate-800 text-slate-400 dark:text-slate-600 cursor-not-allowed shadow-none'
                    : 'bg-rose-600 hover:bg-rose-500 text-white shadow-rose-600/20 transform active:scale-95'
                }`}
              >
                <AlertTriangle className="w-4 h-4" />
                <span>I'm Distracted</span>
              </button>

              {/* End Session Button */}
              <button
                onClick={() => setIsEndConfirmOpen(true)}
                className="w-full py-3 px-5 rounded-xl border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 font-semibold text-xs flex items-center justify-center gap-2 transition-colors mt-1"
              >
                <Square className="w-3.5 h-3.5 fill-slate-500" />
                <span>End Session Early</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* CONFIRMATION MODAL TO END SESSION EARLY */}
      {isEndConfirmOpen && activeSession && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/80 backdrop-blur-xs animate-fade-in">
          <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 max-w-sm w-full space-y-4 border border-slate-200 dark:border-slate-800">
            <div className="w-10 h-10 rounded-xl bg-amber-100 text-amber-600 dark:bg-amber-950 dark:text-amber-300 flex items-center justify-center">
              <AlertTriangle className="w-5 h-5" />
            </div>
            <h3 className="font-bold text-slate-900 dark:text-white text-base">
              End Focus Session Early?
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Are you sure you want to end this study session for <strong className="text-slate-900 dark:text-white">{activeSession.subject}</strong>? Your recorded elapsed time and focus score will be calculated.
            </p>
            <div className="flex items-center gap-3 pt-2">
              <button
                onClick={() => setIsEndConfirmOpen(false)}
                className="flex-1 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                Continue Studying
              </button>
              <button
                onClick={() => {
                  setIsEndConfirmOpen(false);
                  handleFinishSession(activeSession);
                }}
                className="flex-1 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold shadow-md shadow-rose-600/20"
              >
                Yes, End Session
              </button>
            </div>
          </div>
        </div>
      )}

      {/* DISTRACTION RECORDER MODAL */}
      {isDistractionModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/80 backdrop-blur-xs animate-fade-in">
          <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-800 max-w-lg w-full p-6 sm:p-8 space-y-6">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-rose-100 text-rose-600 dark:bg-rose-950 dark:text-rose-300 flex items-center justify-center">
                  <AlertTriangle className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-bold text-slate-900 dark:text-white text-base">
                    Record Distraction Event
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    What drew your attention away from studying?
                  </p>
                </div>
              </div>
              <button
                onClick={() => setIsDistractionModalOpen(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Reason grid */}
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-2">
                Select Category
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {DISTRACTION_CATEGORIES.map((item) => (
                  <button
                    key={item.category}
                    type="button"
                    onClick={() => setDistractionCategory(item.category)}
                    className={`p-2.5 rounded-xl border text-left text-xs font-medium flex items-center gap-2 transition-all ${
                      distractionCategory === item.category
                        ? 'bg-rose-50 dark:bg-rose-950/80 border-rose-500 text-rose-800 dark:text-rose-200 font-bold shadow-xs'
                        : 'bg-slate-50 dark:bg-slate-800/50 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-100'
                    }`}
                  >
                    <span>{item.icon}</span>
                    <span className="truncate">{item.label}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Optional note */}
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1.5">
                Optional Short Note
              </label>
              <input
                type="text"
                value={distractionNote}
                onChange={(e) => setDistractionNote(e.target.value)}
                placeholder="e.g. Scrolled Instagram Reels / Checked text message"
                className="w-full px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white text-xs focus:outline-none focus:ring-2 focus:ring-rose-500"
              />
            </div>

            {/* Buttons */}
            <div className="flex items-center gap-3 pt-2">
              <button
                onClick={() => setIsDistractionModalOpen(false)}
                className="flex-1 py-3 rounded-xl border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 font-semibold text-xs hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                Cancel
              </button>
              <button
                onClick={handleSaveDistraction}
                className="flex-1 py-3 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs shadow-md shadow-rose-600/20"
              >
                Record & Resume Study
              </button>
            </div>
          </div>
        </div>
      )}

      {/* SESSION SUMMARY COMPLETION MODAL */}
      {isSummaryModalOpen && summaryData && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/80 backdrop-blur-xs animate-fade-in">
          <div className="bg-white dark:bg-slate-900 rounded-3xl shadow-2xl border border-slate-200 dark:border-slate-800 max-w-lg w-full p-6 sm:p-8 space-y-6 max-h-[90vh] overflow-y-auto">
            <div className="text-center space-y-2">
              <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-600 dark:bg-emerald-950 dark:text-emerald-400 flex items-center justify-center mx-auto shadow-lg shadow-emerald-500/20">
                <Award className="w-8 h-8" />
              </div>
              <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white">
                Focus Session Summary
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Here is your objective study performance report.
              </p>
            </div>

            {/* Summary Metrics Card */}
            <div className="p-5 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700/60 space-y-4">
              <div className="flex justify-between items-center pb-3 border-b border-slate-200/80 dark:border-slate-700/60">
                <div>
                  <p className="text-[10px] font-semibold text-slate-400 uppercase">Subject</p>
                  <p className="text-sm font-bold text-slate-900 dark:text-white">
                    {summaryData.subject}
                  </p>
                  <p className="text-xs text-slate-500 mt-0.5">{summaryData.studyGoal}</p>
                </div>
                <div className="text-right">
                  <p className="text-[10px] font-semibold text-slate-400 uppercase">Focus Score</p>
                  <p className="text-2xl font-black text-emerald-600 dark:text-emerald-400">
                    {summaryData.focusScore}%
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4 text-xs">
                <div>
                  <p className="text-slate-400 font-medium">Planned Duration</p>
                  <p className="font-bold text-slate-800 dark:text-slate-200 mt-0.5">
                    {summaryData.plannedDurationMinutes} minutes
                  </p>
                </div>
                <div>
                  <p className="text-slate-400 font-medium">Actual Focused Time</p>
                  <p className="font-bold text-slate-800 dark:text-slate-200 mt-0.5">
                    {formatDurationHuman(summaryData.actualDurationSeconds)}
                  </p>
                </div>
                <div>
                  <p className="text-slate-400 font-medium">Total Distractions</p>
                  <p className="font-bold text-rose-600 dark:text-rose-400 mt-0.5">
                    {summaryData.distractions.length} events
                  </p>
                </div>
                <div>
                  <p className="text-slate-400 font-medium">Top Distraction</p>
                  <p className="font-bold text-slate-800 dark:text-slate-200 mt-0.5">
                    {(() => {
                      if (summaryData.distractions.length === 0) return 'None recorded 🎉';
                      const counts: Record<string, number> = {};
                      summaryData.distractions.forEach((d) => {
                        counts[d.category] = (counts[d.category] || 0) + 1;
                      });
                      let top = '';
                      let max = 0;
                      Object.entries(counts).forEach(([cat, cnt]) => {
                        if (cnt > max) {
                          max = cnt;
                          top = cat;
                        }
                      });
                      return `${top} (${max}x)`;
                    })()}
                  </p>
                </div>
                <div>
                  <p className="text-slate-400 font-medium">Completion Ratio</p>
                  <p className="font-bold text-indigo-600 dark:text-indigo-400 mt-0.5">
                    {Math.min(
                      100,
                      Math.round(
                        (summaryData.actualDurationSeconds /
                          (summaryData.plannedDurationMinutes * 60)) *
                          100
                      )
                    )}
                    %
                  </p>
                </div>
                <div>
                  <p className="text-slate-400 font-medium">Session Date & Time</p>
                  <p className="font-bold text-slate-800 dark:text-slate-200 mt-0.5">
                    {new Date(summaryData.startTime).toLocaleDateString('en-US', {
                      month: 'short',
                      day: 'numeric',
                    })}{' '}
                    • {new Date(summaryData.startTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} - {new Date(summaryData.endTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </p>
                </div>
              </div>
            </div>

            {/* Action buttons */}
            <div className="flex flex-col sm:flex-row items-center gap-3">
              <button
                type="button"
                onClick={() => {
                  onActiveSessionChange(null);
                  setIsSummaryModalOpen(false);
                  setSummaryData(null);
                  onShowToast('Session discarded without saving to history.', 'info');
                }}
                className="w-full sm:w-auto px-5 py-3.5 rounded-xl border border-slate-300 dark:border-slate-700 text-slate-600 dark:text-slate-400 font-semibold text-xs hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                Discard Session
              </button>
              <button
                onClick={handleConfirmSaveSummary}
                className="w-full sm:flex-1 py-3.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs shadow-lg shadow-indigo-600/25 flex items-center justify-center gap-2 transition-all transform active:scale-98"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>Save Session to History</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
