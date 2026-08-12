/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { FocusGuardData, ActiveSessionState, UserProfile, AppSettings } from './types';
import {
  loadFocusGuardData,
  saveFocusGuardData,
  saveActiveSessionState,
} from './services/storage';
import { calculateStreak } from './services/analytics';
import { Header } from './components/Header';
import { Sidebar } from './components/Sidebar';
import { Dashboard } from './components/Dashboard';
import { FocusSession } from './components/FocusSession';
import { History } from './components/History';
import { AnalyticsView } from './components/AnalyticsView';
import { GoalsView } from './components/GoalsView';
import { SettingsView } from './components/SettingsView';
import { OnboardingModal } from './components/OnboardingModal';
import { SystemInfoModal } from './components/SystemInfoModal';
import { ToastContainer, ToastMessage } from './components/Toast';

export default function App() {
  const [data, setData] = useState<FocusGuardData>(() => loadFocusGuardData());
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isSystemInfoOpen, setIsSystemInfoOpen] = useState(false);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  // Apply Theme class to document root
  useEffect(() => {
    const root = document.documentElement;
    if (data.settings.theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [data.settings.theme]);

  // Show Toast helper
  const showToast = (message: string, type: 'success' | 'error' | 'info' = 'info') => {
    const newToast: ToastMessage = {
      id: `toast_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
      type,
      message,
    };
    setToasts((prev) => [...prev, newToast]);

    // Auto dismiss after 3.5 seconds
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== newToast.id));
    }, 3500);
  };

  const handleDismissToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  // Reload data state from LocalStorage
  const handleReloadData = () => {
    const updated = loadFocusGuardData();
    setData(updated);
  };

  // Switch navigation tabs
  const handleSelectTab = (tab: AppSettings['activeTab']) => {
    const updated = {
      ...data,
      settings: {
        ...data.settings,
        activeTab: tab,
      },
    };
    saveFocusGuardData(updated);
    setData(updated);
  };

  // Toggle Dark / Light mode
  const handleToggleTheme = () => {
    const nextTheme: AppSettings['theme'] =
      data.settings.theme === 'dark' ? 'light' : 'dark';
    const updated = {
      ...data,
      settings: {
        ...data.settings,
        theme: nextTheme,
      },
    };
    saveFocusGuardData(updated);
    setData(updated);
  };

  // Handle active session state change
  const handleActiveSessionChange = (session: ActiveSessionState | null) => {
    saveActiveSessionState(session);
    setData((prev) => ({
      ...prev,
      activeSession: session,
    }));
  };

  // Handle onboarding complete
  const handleOnboardingComplete = (profile: UserProfile) => {
    const updated: FocusGuardData = {
      ...data,
      userProfile: profile,
    };
    saveFocusGuardData(updated);
    setData(updated);
    showToast(`Welcome to FocusGuard, ${profile.name}!`, 'success');
  };

  const streakInfo = calculateStreak(data.sessions);

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex flex-col font-sans transition-colors selection:bg-indigo-500 selection:text-white">
      {/* Toast Notifications */}
      <ToastContainer toasts={toasts} onDismiss={handleDismissToast} />

      {/* First-time Onboarding Modal */}
      <OnboardingModal
        isOpen={!data.userProfile.onboardingCompleted || !data.userProfile.name}
        onComplete={handleOnboardingComplete}
      />

      {/* Software Engineering System Info Modal */}
      <SystemInfoModal
        isOpen={isSystemInfoOpen}
        onClose={() => setIsSystemInfoOpen(false)}
      />

      {/* Top Fixed Header */}
      <Header
        userName={data.userProfile.name}
        currentStreak={streakInfo.currentStreak}
        theme={data.settings.theme}
        onToggleTheme={handleToggleTheme}
        onOpenSystemInfo={() => setIsSystemInfoOpen(true)}
        isMobileMenuOpen={isMobileMenuOpen}
        onToggleMobileMenu={() => setIsMobileMenuOpen((prev) => !prev)}
      />

      {/* Main Body Layout */}
      <div className="flex-1 flex max-w-7xl w-full mx-auto">
        {/* Sidebar Navigation */}
        <Sidebar
          activeTab={data.settings.activeTab}
          onSelectTab={handleSelectTab}
          isMobileOpen={isMobileMenuOpen}
          onCloseMobile={() => setIsMobileMenuOpen(false)}
          isSessionActive={!!data.activeSession}
        />

        {/* Main View Content Area */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 overflow-x-hidden min-w-0">
          {data.settings.activeTab === 'dashboard' && (
            <Dashboard
              data={data}
              onNavigate={handleSelectTab}
              onStartNewSession={() => handleSelectTab('focus')}
            />
          )}

          {data.settings.activeTab === 'focus' && (
            <FocusSession
              activeSession={data.activeSession}
              onActiveSessionChange={handleActiveSessionChange}
              onSessionCompleted={handleReloadData}
              onShowToast={showToast}
            />
          )}

          {data.settings.activeTab === 'history' && (
            <History
              sessions={data.sessions}
              onDataChanged={handleReloadData}
              onShowToast={showToast}
            />
          )}

          {data.settings.activeTab === 'analytics' && (
            <AnalyticsView
              sessions={data.sessions}
              theme={data.settings.theme}
            />
          )}

          {data.settings.activeTab === 'goals' && (
            <GoalsView
              goals={data.goals}
              sessions={data.sessions}
              onGoalsUpdated={handleReloadData}
              onShowToast={showToast}
            />
          )}

          {data.settings.activeTab === 'settings' && (
            <SettingsView
              data={data}
              onDataUpdated={handleReloadData}
              onToggleTheme={handleToggleTheme}
              onShowToast={showToast}
            />
          )}
        </main>
      </div>
    </div>
  );
}
