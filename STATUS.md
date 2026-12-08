# FocusNexa - Project Progress & Audit Status Report

**Audit Date:** November 30, 2026
**Scope:** Full-repository comparison against `SRS.md`

---

## OVERALL STATUS: CORE WEB APP FUNCTIONAL (GAPS & BUGS REMAIN BEFORE EXTENSION PHASE)

The core MERN web application (Auth, Sessions, Topics, Goals, Dashboard, Analytics, Weekly Report, AI Mock Fallback) runs end-to-end with MongoDB. However, several SRS requirements are only partially implemented, `GEMINI_API_KEY` is currently empty (AI features return mock data), `Settings.jsx` has non-functional account buttons, `analyticsController.js` has calculation/unit bugs, and the entire Chrome Extension & Browser Activity suite (SRS Phases 11–16) has not been started.

---

## AUDIT CLASSIFICATION SUMMARY

| Module / Area | Classification | Verified Status |
|---|---|---|
| Authentication (`FR-1.1` – `FR-1.5`) | **COMPLETED** | Register, Login, JWT middleware, Protected routes, Sidebar Logout tested live |
| Study Sessions (`FR-3.1` – `FR-3.5`) | **COMPLETED** | Timer controls, Create, View, Edit, Delete tested via API & UI |
| Goals (`FR-5.1` – `FR-5.5`) | **COMPLETED** | Create, Edit, Delete, Complete, progress bar tested via API & UI |
| Dashboard (`FR-6.1` – `FR-6.6`) | **PARTIALLY COMPLETED** | Live stats/charts/recent items work; missing AI Quick Insight (`FR-6.5`) & clickable session details (`FR-6.3`) |
| Topics (`FR-4.1` – `FR-4.5`) | **PARTIALLY COMPLETED** | CRUD + subtopics tested; `Topic.totalTime` never accumulates (`FR-4.5`) and topic rename does not update sessions (`FR-4.2`) |
| Analytics (`FR-6.2`, `FR-8.1` – `FR-8.4`) | **NEEDS FIXING** | Endpoint returns 200, but `averageDailyStudyTime` mixes minutes/hours, weekly range looks into future, Focus Score lacks color-coding/history |
| Weekly Reports (`FR-7.1` – `FR-7.4`) | **IMPLEMENTED** | API tested (`200`); UI not browser-tested; summary is a static template (not AI), goals count uses `createdAt` instead of completed |
| AI Insights (`FR-9.1` – `FR-9.6`) | **PARTIALLY COMPLETED** | Works with mock fallback (`GEMINI_API_KEY` is empty); live Gemini untested; no UI notice for mock fallback |
| AI Smart Study Plan (`FR-10.1` – `FR-10.5`) | **PARTIALLY COMPLETED** | Works with mock fallback (`GEMINI_API_KEY` is empty); live Gemini untested; no UI error/fallback feedback |
| User Profile (`FR-2.1` – `FR-2.3`) | **IMPLEMENTED** | API tested; email is read-only; avatar upload/edit not implemented |
| Settings (UI Page) | **PARTIALLY COMPLETED** | Saves to `localStorage` only (no effect on theme/reminders); `Change Password` & `Delete Account` buttons have no handlers |
| Responsive UI | **IMPLEMENTED** | Desktop (`1280x800`) tested live; mobile/tablet breakpoints (`< 1024px`) not browser-tested |
| Chrome Extension Foundation (`FR-11`) | **NOT STARTED** | No `extension/` directory (`manifest.json`, `background.js`, `popup.*`, `content.js`); web app has download modal placeholder only |
| Extension Study Mode & Sync (`FR-12`) | **NOT STARTED** | No implementation exists |
| Browser Activity Tracking (`FR-13`) | **NOT STARTED** | No `POST /api/activity` route, controller, or `Activity` model exists |
| Distraction Detection & Blocking (`FR-14`) | **NOT STARTED** | No blocklist/whitelist or blocking logic exists |
| Extension + Dashboard Integration (`FR-15`) | **NOT STARTED** | No browser activity charts or history deletion exists |
| AI + Activity Integration (`FR-16`) | **NOT STARTED** | No browser activity fed into Gemini prompts |

---

## BACKEND AUDIT

### API Endpoints (16 Route Entries Verified)

| Endpoint | Method | Status | Notes |
|---|---|---|---|
| `/api/health` | GET | ✅ Working | Health check tested |
| `/api/auth/register` | POST | ✅ Working | Tested live (`201`) |
| `/api/auth/login` | POST | ✅ Working | Tested live (`200`) |
| `/api/auth/me` | GET | ✅ Working | Protected JWT check |
| `/api/users/profile` | PUT | ✅ Working | Tested live (`200`) |
| `/api/sessions` | GET / POST | ✅ Working | Tested live (`200` / `201`) |
| `/api/sessions/:id` | PUT / DELETE | ✅ Working | Update tested live (`200`) |
| `/api/topics` | GET / POST | ✅ Working | Tested live (`200` / `201`) |
| `/api/topics/:id` | PUT / DELETE | ✅ Working | Update tested live (`200`) |
| `/api/goals` | GET / POST | ✅ Working | Tested live (`200` / `201`) |
| `/api/goals/:id` | PUT / DELETE | ✅ Working | Update tested live (`200`) |
| `/api/analytics` | GET | ⚠️ Needs Fixing | Returns `200`, but has unit & date-range calculation bugs |
| `/api/weekly-report` | GET | ⚠️ Implemented | Returns `200`, uses static template summary & `createdAt` for goals |
| `/api/ai/insights` | GET | ⚠️ Fallback Only | Returns mock data (`GEMINI_API_KEY` empty) |
| `/api/ai/study-plan` | POST | ⚠️ Fallback Only | Returns mock data (`GEMINI_API_KEY` empty) |
| `/api/activity` | POST / GET | ❌ Missing | Required by SRS `FR-13.4` & `FR-15` |

### Database Models
- `User.js` — Active (password re-hash bug fixed)
- `StudySession.js` — Active
- `Topic.js` — Active (`totalTime` field is never updated)
- `Goal.js` — Active (missing `min: 1` validation on `target`)
- `WeeklyReport.js` — **Unused** (never imported in any controller)
- `Activity.js` — **Missing** (required by SRS §6 / `FR-13`)

### Security & Validation Findings
- **Mass Assignment in Updates:** `sessionController.js`, `topicController.js`, and `goalController.js` pass raw `req.body` to `findByIdAndUpdate(req.params.id, req.body, { new: true })` without whitelisting allowed fields or enabling `runValidators: true`.
- **Missing Input Validation & Rate Limiting:** No request validation middleware (e.g., email format, `target >= 1`, `duration > 0`), no NoSQL injection sanitization, and no rate limiting on auth endpoints.
- **Wrong Status Code on Ownership Failure:** Update/delete controllers return `401` instead of `403` on user mismatch, which causes the frontend Axios interceptor to clear localStorage and redirect to `/login`.

---

## FRONTEND AUDIT

### Pages
- **Active & Tested in Browser (`1280x800`):** `Login.jsx`, `Register.jsx`, `Dashboard.jsx`, `StudySessions.jsx`, `Topics.jsx`, `Goals.jsx`
- **Implemented (Code Inspected, Not Browser-Tested):** `Analytics.jsx`, `WeeklyReport.jsx`, `AIInsights.jsx`, `StudyPlan.jsx`, `Profile.jsx`, `Settings.jsx`, `NotFound.jsx`
- **Unused:** `Landing.jsx` & `landing.css` (unauthenticated `/` now redirects directly to `/login`)

### Components & Hooks
- **Active:** `Navbar.jsx`, `Sidebar.jsx`, `ProtectedRoute.jsx`, `StatCard.jsx`, `ChartCard.jsx`, `StudyTimer.jsx`, `SessionCard.jsx`, `TopicCard.jsx`, `GoalCard.jsx`, `EmptyState.jsx`, `ExtensionCTA.jsx`, `Icons.jsx`
- **Unused:** `Loading.jsx`, `useTimer.js`

### Lint & Build
- `npm run lint:frontend`: ✅ `0` errors, `0` warnings
- `npm run build:frontend`: ✅ Builds cleanly (`vite build`)
- Automated unit/integration tests: ❌ None configured (`backend` `npm test` is a placeholder)

---

## RECOMMENDED NEXT DEVELOPMENT PHASE

1. **Stabilization & Bug Fixes (Before Extension Phase):**
   - Fix `analyticsController.js` (`averageDailyStudyTime` minutes-to-hours unit conversion, `weeklyStudyHours` date range, `monthlyStudyHours` end-of-month timestamp) and `weeklyReportController.js` (`goalsCompleted` logic).
   - Whitelist fields and add `{ new: true, runValidators: true }` on `PUT` endpoints; return `403` for unauthorized resource access.
   - Accumulate `Topic.totalTime` when sessions are created/updated/deleted.
   - Wire or remove dead `Change Password` / `Delete Account` buttons in `Settings.jsx`, and add fallback/error alerts in `AIInsights.jsx` and `StudyPlan.jsx`.
2. **Verify Live Gemini AI Integration:**
   - Configure `GEMINI_API_KEY` in `backend/.env` and test `GET /api/ai/insights` and `POST /api/ai/study-plan` against the live Gemini API.
3. **Start SRS Phase 11 (Chrome Extension Foundation):**
   - Build `extension/` (`manifest.json` MV3, `background.js`, `content.js`, `popup.html/js/css`) and connect it to `/api/activity` and Study Mode sync.
