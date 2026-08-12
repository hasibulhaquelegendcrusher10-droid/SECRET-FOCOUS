import React from 'react';
import {
  LayoutDashboard,
  Timer,
  History,
  BarChart3,
  Target,
  Settings,
  Sparkles,
  Play,
} from 'lucide-react';
import { AppSettings } from '../types';

interface SidebarProps {
  activeTab: AppSettings['activeTab'];
  onSelectTab: (tab: AppSettings['activeTab']) => void;
  isMobileOpen: boolean;
  onCloseMobile: () => void;
  isSessionActive: boolean;
}

export const Sidebar: React.FC<SidebarProps> = ({
  activeTab,
  onSelectTab,
  isMobileOpen,
  onCloseMobile,
  isSessionActive,
}) => {
  const navItems: Array<{
    id: AppSettings['activeTab'];
    label: string;
    icon: React.ElementType;
    badge?: string;
  }> = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    {
      id: 'focus',
      label: 'Focus Session',
      icon: Timer,
      badge: isSessionActive ? 'LIVE' : undefined,
    },
    { id: 'history', label: 'History', icon: History },
    { id: 'analytics', label: 'Analytics', icon: BarChart3 },
    { id: 'goals', label: 'Goals', icon: Target },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  const handleNavClick = (tabId: AppSettings['activeTab']) => {
    onSelectTab(tabId);
    onCloseMobile();
  };

  const navContent = (
    <div className="flex flex-col h-full py-6 px-3">
      {/* Quick Start Focus Button */}
      <div className="px-2 mb-6">
        <button
          onClick={() => handleNavClick('focus')}
          className={`w-full py-3 px-4 rounded-xl text-white font-semibold flex items-center justify-center gap-2 shadow-lg transition-all transform active:scale-95 ${
            isSessionActive
              ? 'bg-amber-600 hover:bg-amber-500 shadow-amber-600/20 animate-pulse'
              : 'bg-indigo-600 hover:bg-indigo-500 shadow-indigo-600/20'
          }`}
        >
          {isSessionActive ? (
            <>
              <span className="w-2.5 h-2.5 rounded-full bg-white animate-ping" />
              <span>View Active Timer</span>
            </>
          ) : (
            <>
              <Play className="w-4 h-4 fill-white" />
              <span>Start Focus Session</span>
            </>
          )}
        </button>
      </div>

      {/* Main Navigation Links */}
      <nav className="flex-1 space-y-1.5 px-2">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;

          return (
            <button
              key={item.id}
              onClick={() => handleNavClick(item.id)}
              className={`w-full flex items-center justify-between px-3.5 py-3 rounded-xl font-medium text-sm transition-all ${
                isActive
                  ? 'bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 font-semibold shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800/60 hover:text-slate-900 dark:hover:text-slate-200'
              }`}
            >
              <div className="flex items-center gap-3">
                <Icon
                  className={`w-5 h-5 ${
                    isActive
                      ? 'text-indigo-600 dark:text-indigo-400'
                      : 'text-slate-400 dark:text-slate-500'
                  }`}
                />
                <span>{item.label}</span>
              </div>

              {item.badge && (
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-500 text-white animate-pulse">
                  {item.badge}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Bottom SE Student Project Footer Card */}
      <div className="mt-auto px-2 pt-4">
        <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/60 dark:border-slate-700/50 text-xs">
          <div className="flex items-center gap-2 font-semibold text-slate-800 dark:text-slate-200 mb-1">
            <Sparkles className="w-4 h-4 text-indigo-500" />
            <span>CSE SE Project</span>
          </div>
          <p className="text-slate-500 dark:text-slate-400 leading-relaxed text-[11px]">
            Modular study distraction tracker with LocalStorage persistence & real-time analytics.
          </p>
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Persistent Sidebar */}
      <aside className="hidden md:block w-64 shrink-0 bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800 min-h-[calc(100vh-4rem)]">
        {navContent}
      </aside>

      {/* Mobile Drawer Navigation */}
      {isMobileOpen && (
        <div className="fixed inset-0 z-40 md:hidden">
          {/* Backdrop */}
          <div
            onClick={onCloseMobile}
            className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs transition-opacity"
          />

          {/* Drawer Container */}
          <aside className="fixed inset-y-0 left-0 w-72 bg-white dark:bg-slate-900 shadow-2xl z-50 flex flex-col">
            {navContent}
          </aside>
        </div>
      )}
    </>
  );
};
