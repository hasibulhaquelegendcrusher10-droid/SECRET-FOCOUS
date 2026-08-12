# FocusGuard – Smart Study Distraction Tracker

> **Course Project:** Software Engineering (CSE)  
> **Application Name:** FocusGuard  
> **Subtitle:** Smart Study Distraction Tracker  

FocusGuard is a university Software Engineering course project designed to help students measure, analyze, and improve study concentration. It provides real-time session tracking, distraction event logging, rule-based productivity insights, transparent focus score algorithms, and client-side LocalStorage data management.

---

## 1. Project Overview
FocusGuard is an offline-first, client-side web application built for students who want to track their study sessions and quantify focus quality. By recording interruptions in real time without stopping the study timer, FocusGuard calculates an objective Focus Score for each session and provides interactive charts and productivity insights to improve study habits over time.

---

## 2. Problem Statement
Modern university students face constant digital and ambient distractions (social media, smartphone notifications, messaging, video streaming, daydreaming). Without quantitative tracking:
- Students struggle to measure actual productive study time versus planned study time.
- Traditional timer apps only measure duration, ignoring interruption frequency and study quality.
- Existing analytics platforms often require intrusive cloud accounts, paid subscriptions, or complex setups.

---

## 3. Project Objectives
1. **Quantify Concentration:** Calculate objective, deterministic Focus Scores based on session duration, completion ratio, and distraction frequency.
2. **Real-Time Distraction Logging:** Provide a non-interruptive 1-click modal to log distraction categories (*Social Media, Phone, YouTube, Chatting, Gaming, Break, Noise, Daydreaming, Internet Browsing, Other*) during study sessions.
3. **Data-Driven Insights:** Provide interactive Chart.js visualizations for weekly study distribution, distraction categories, subject breakdown, and focus score trends.
4. **Goal & Streak Motivation:** Help students maintain continuous study habits through daily/weekly goal progress bars and consecutive-day study streaks.
5. **Data Privacy & Portability:** Keep all user data 100% private in browser LocalStorage, supporting JSON data export, backup import, and complete application reset.

---

## 4. Target Users
- **University Students:** Preparing for exams, completing assignments, and managing coursework across multiple subjects.
- **Self-Directed Learners:** Studying programming, language acquisition, or professional certifications.
- **Researchers & Writers:** Needing deep-focus blocks with distraction auditing.

---

## 5. Main Features
- **First-Time Setup Onboarding:** Guided setup to capture student name and academic objective.
- **Interactive Focus Session Timer:** Circular SVG countdown ring, pause/resume controls, and state persistence against browser refreshes.
- **Instant Distraction Recorder:** Quick 10-category log with optional note entry that records timestamps without interrupting the active countdown.
- **Session Performance Summary:** Displays actual duration, focus score %, distraction audit log, and confetti celebration upon saving.
- **Searchable Study History:** Filterable by subject, date range, or sorting order (*Newest, Oldest, Highest Focus, Most Distraction*), with detailed session inspection modals.
- **Analytics & Productivity Insights:** 8 key performance indicators (KPIs), 4 Chart.js charts, and rule-based behavioral insights.
- **Goals Tracker:** Live progress bars for daily/weekly study targets, max daily distraction limit, and target focus score.
- **Full Settings & Data Management:** Profile customization, Light/Dark mode theme switcher, JSON backup export/import, demo data generator, and app reset.

---

## 6. Functional Requirements
- **FR-1 (Setup):** Collect student name and goal during initial setup; store profile in LocalStorage.
- **FR-2 (Session Configuration):** Allow selecting or entering custom subjects, study goals, session types, and durations.
- **FR-3 (Active Timer):** Run a precise countdown clock with circular progress ring, pause/resume capability, and refresh-safe recovery.
- **FR-4 (Distraction Recording):** Record distraction category, time offset, and note on "I'm Distracted" click without stopping the session timer.
- **FR-5 (Focus Score Calculation):** Compute focus score (0-100%) using completion ratio, distraction penalties, and early termination penalties.
- **FR-6 (History Management):** Support searching, filtering, inspecting, deleting individual sessions, or clearing all study logs.
- **FR-7 (Analytics & Charts):** Render real-time charts for weekly study distribution, distraction category breakdown, focus trends, and subject study time.
- **FR-8 (Goal Tracking):** Track progress toward daily/weekly hours, max distractions, and focus targets with achievement alerts.
- **FR-9 (Data Portability & Backup):** Export LocalStorage data as formatted JSON files and restore data via validated import.
- **FR-10 (Theme & Customization):** Persist Light/Dark theme preference globally.

---

## 7. Non-Functional Requirements
- **NFR-1 (Performance):** Page renders in < 1 second; timer updates smoothly with zero UI lag.
- **NFR-2 (Reliability & Persistence):** Active timer and session history survive browser refreshes or accidental tab closes via `LocalStorage`.
- **NFR-3 (Usability & Accessibility):** Clean, accessible interface with keyboard focus indicators, high contrast, and responsive layout across desktop, tablet, and mobile screens.
- **NFR-4 (Data Integrity):** Mathematical operations safely handle edge cases (`0` duration, `0` distractions, empty datasets) without returning `NaN`, `Infinity`, or negative values.
- **NFR-5 (Privacy):** Zero server transmission; all data remains in client-side LocalStorage.

---

## 8. Technologies Used
- **Frontend Core:** React 19, TypeScript, Vite
- **Styling & UI:** Tailwind CSS v4, Lucide React Icons
- **Data Visualization:** Chart.js, React-ChartJS-2
- **Feedback & Effects:** Canvas-Confetti, Custom Reusable Toast System
- **Persistence:** HTML5 Browser LocalStorage API (`focusguard_app_data_v1`)

---

## 9. System Modules
1. **Header & Navigation Drawer (`Header.tsx`, `Sidebar.tsx`):** Top bar with study streak badge, theme toggle, and responsive sidebar navigation.
2. **Dashboard Module (`Dashboard.tsx`):** Overview cards, quick focus session starter, daily focus hours summary, and recent activity feed.
3. **Focus Session Engine (`FocusSession.tsx`):** Pre-session setup form, active countdown ring, pause/resume handler, distraction modal, and summary dialog.
4. **History & Detail Log (`History.tsx`):** Search, filter, and table views for past study logs with audit modals and single/bulk deletion.
5. **Analytics & Charts (`AnalyticsView.tsx`):** KPI summary grid, 4 Chart.js charts, and automated rule-based productivity insights.
6. **Goals Tracker (`GoalsView.tsx`):** Target progress bars and achievement status badges.
7. **Settings & Data Engine (`SettingsView.tsx`, `storage.ts`):** Profile settings, theme switcher, JSON backup import/export, demo data loader, and reset utility.
8. **Calculation Engine (`analytics.ts`):** Mathematical focus score calculation, streak calculator, and insight generator.

---

## 10. Data Storage
All application state is stored locally in `localStorage.getItem('focusguard_app_data_v1')`.

### LocalStorage Schema Example
```json
{
  "version": "1.0.0",
  "userProfile": {
    "name": "Alex",
    "studyGoal": "Master Software Engineering Concepts",
    "createdAt": "2026-08-12T10:00:00.000Z",
    "onboardingCompleted": true
  },
  "sessions": [
    {
      "id": "session_1723456789",
      "subject": "Software Engineering",
      "studyGoal": "Requirements Engineering & UML",
      "sessionType": "Deep Focus",
      "plannedDurationMinutes": 25,
      "actualDurationSeconds": 1500,
      "startTime": "2026-08-12T09:00:00.000Z",
      "endTime": "2026-08-12T09:25:00.000Z",
      "distractions": [
        {
          "id": "dist_1",
          "timestamp": "2026-08-12T09:10:00.000Z",
          "timeOffsetSeconds": 600,
          "category": "Phone",
          "note": "Checked WhatsApp message"
        }
      ],
      "focusScore": 93,
      "completed": true
    }
  ],
  "goals": {
    "dailyStudyHoursGoal": 3.0,
    "weeklyStudyHoursGoal": 18.0,
    "maxDailyDistractionsLimit": 5,
    "targetFocusScore": 85
  },
  "settings": {
    "theme": "light",
    "soundEnabled": true,
    "activeTab": "dashboard"
  },
  "activeSession": null
}
```

---

## 11. Focus Score Formula
Focus Scores are computed deterministically using a transparent 3-part mathematical formula:

1. **Completion Score (0 – 100):**
   $$\text{CompletionScore} = \min\left(100, \frac{\text{ActualSeconds}}{\text{PlannedSeconds}} \times 100\right)$$

2. **Distraction Penalty:**
   $$\text{DistractionPenalty} = \min\left(50, \text{DistractionCount} \times 7\right)$$

3. **Early Termination Penalty:**
   $$\text{EarlyQuitPenalty} = \begin{cases} 15 & \text{if } \frac{\text{ActualSeconds}}{\text{PlannedSeconds}} < 0.5 \\ 0 & \text{otherwise} \end{cases}$$

4. **Final Clamped Focus Score:**
   $$\text{FocusScore} = \text{clamp}\left(0, 100, \text{Math.round}(\text{CompletionScore} - \text{DistractionPenalty} - \text{EarlyQuitPenalty})\right)$$

---

## 12. User Flow
1. **First-Time Setup:** Launch app -> Onboarding modal -> Enter student name & academic objective.
2. **Dashboard View:** Review daily focus hours, distraction counts, streak status, and quick goal progress.
3. **Start Focus Session:** Go to *Focus Session* -> Select subject (*Software Engineering, Database, etc.*), study goal, and planned duration -> Click *Start Session*.
4. **Log Distractions:** Click *"I'm Distracted"* during study -> Select category (*Phone, Social Media, etc.*) + optional note -> Distraction recorded without stopping clock.
5. **Complete Session:** Timer finishes or click *"End Session"* -> Review summary performance modal -> Save session -> Confetti celebration & history entry.
6. **Audit & Review:** Filter logs in *History*, analyze long-term metrics in *Analytics*, monitor targets in *Goals*, or load demo data in *Settings*.

---

## 13. How to Run
1. **Install Dependencies:**
   ```bash
   npm install
   ```

2. **Start Development Server:**
   ```bash
   npm run dev
   ```

3. **Compile / Lint Check:**
   ```bash
   npm run build
   npm run lint
   ```

---

## 14. Project Structure
```
FocusGuard/
├── index.html
├── metadata.json
├── package.json
├── tsconfig.json
├── vite.config.ts
├── README.md
├── src/
│   ├── App.tsx                    # Shell, navigation, global state & modals
│   ├── main.tsx                   # React 18 root entry point
│   ├── index.css                  # Tailwind v4 configuration
│   ├── types/
│   │   └── index.ts               # Core TypeScript definitions & interfaces
│   ├── services/
│   │   ├── analytics.ts           # Focus score algorithm, insights, streak logic
│   │   └── storage.ts             # LocalStorage CRUD, JSON backup export/import
│   └── components/
│       ├── Header.tsx             # Navbar, streak badge, theme switcher
│       ├── Sidebar.tsx            # Navigation drawer & quick-start button
│       ├── Dashboard.tsx          # Main metrics overview, quick focus, recent feed
│       ├── FocusSession.tsx       # Pre-session form, SVG timer ring, distraction modal
│       ├── History.tsx            # Filterable session log table & audit details
│       ├── AnalyticsView.tsx      # KPI cards, 4 Chart.js charts, productivity insights
│       ├── GoalsView.tsx          # Goal progress bars & editor
│       ├── SettingsView.tsx       # Profile, theme, JSON backup import/export, demo data
│       ├── OnboardingModal.tsx    # First-time student welcome dialog
│       ├── SystemInfoModal.tsx    # Software Engineering viva architecture modal
│       └── Toast.tsx              # Toast notification container
```

---

## 15. Testing Overview
The application has undergone thorough manual and automated validation:
1. **Complete User Flow Testing:** From onboarding -> focus session -> distraction logging -> summary -> history -> analytics -> backup export/import -> app reset.
2. **Refresh & Persistence Test:** Verified that active session state, theme, profile settings, and session logs persist across page refreshes.
3. **Data Safety & Boundary Testing:** Validated calculations against `0` study seconds, `0` distractions, empty datasets, and invalid JSON backup files.
4. **Responsive Layout Testing:** Verified rendering across 1920px desktop, 1366px laptop, 1024px tablet, 768px tablet, 480px mobile, 390px mobile, and 360px mobile viewports.
5. **Theme Testing:** Tested color contrast, card backgrounds, modal readability, and Chart.js color schemes in both Light and Dark modes.

---

## 16. Future Improvements
- **Cloud Synchronization & User Auth:** Multi-device sync using Firebase Auth and Firestore.
- **Browser Extension Integration:** Automatic tab detection and distraction warning extension.
- **Mobile Companion App:** React Native mobile application with background vibration alerts.
- **Website & App Blocking:** Native blocking integrations for distracting domain names.
- **Audio Soundscapes:** Ambient white noise, binaural beats, and lo-fi audio player during focus sessions.
- **Advanced AI Productivity Recommendations:** LLM-assisted personalized study schedules based on peak focus hours.

