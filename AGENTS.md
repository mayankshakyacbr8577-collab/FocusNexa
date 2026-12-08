# FocusNexa - Project Guide

## Project Overview
FocusNexa is an AI-powered study platform with a MERN stack (MongoDB, Express, React, Node.js) architecture. It provides study session tracking, topics/goals management, analytics, weekly reports, and AI-generated insights/study plans via Google Gemini (with mock-data fallback when no API key is configured).

There is also an `SRS.md` (requirements) and `STATUS.md` (progress tracker) in the repo root — check `STATUS.md` for current feature status.

## Project Structure
```
FocusNexa/
├── backend/                  # Express.js API server (ES modules, "type": "module")
│   ├── config/db.js          # MongoDB connection
│   ├── controllers/          # auth, session, topic, goal, analytics, weeklyReport, ai, user
│   ├── middleware/           # authMiddleware.js (protect), errorMiddleware.js
│   ├── models/               # User, StudySession, Topic, Goal, WeeklyReport
│   ├── routes/               # one file per resource
│   ├── services/             # emailService.js (nodemailer password-reset emails)
│   └── utils/generateToken.js
├── frontend/                 # React 19 + Vite app
│   └── src/
│       ├── pages/            # Landing, Login, Register, ForgotPassword, ResetPassword,
│       │                     # Dashboard, StudySessions, Topics, Goals, Analytics,
│       │                     # WeeklyReport, AIInsights, StudyPlan, Profile,
│       │                     # Settings, NotFound
│       ├── components/       # Navbar, Sidebar, StudyTimer, cards, charts, etc.
│       ├── context/          # AuthContext.jsx
│       ├── hooks/            # useTimer.js
│       └── services/api.js   # axios instance + grouped API functions
└── package.json              # workspace root with convenience scripts
```

## Setup & Configuration

### Environment Variables

**Backend (`backend/.env`)** — see `backend/.env.example`:
```
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb://localhost:27017/focusnexa
JWT_SECRET=focusnexa_super_secret_jwt_key_2024_change_in_production
JWT_EXPIRE=7d
GEMINI_API_KEY=          # optional — AI falls back to mock data if empty
GEMINI_MODEL=gemini-1.5-flash   # optional, defaults to gemini-1.5-flash
CORS_ORIGIN=http://localhost:5173

# Password reset email (SMTP). If unset in development, reset links are
# printed to the backend console instead of being emailed.
SMTP_HOST=
SMTP_PORT=587
SMTP_USER=
SMTP_PASS=
EMAIL_FROM=FocusNexa <no-reply@focusnexa.app>
CLIENT_URL=http://localhost:5173   # used to build /reset-password/<token> links
```

**Frontend (`frontend/.env`):**
```
VITE_API_URL=/api        # falls back to http://localhost:5000/api if unset
```

### Running the Application

From the repo root (recommended — root `package.json` has convenience scripts):
```bash
npm run dev:backend     # nodemon server.js on port 5000
npm run dev:frontend    # Vite dev server on port 5173
npm run build:frontend  # production build
npm run lint:frontend   # eslint
```

Or run directly:
```bash
cd backend && npm run dev     # nodemon; npm start for plain node
cd frontend && npm run dev    # Vite; npm run preview for built app
```

**MongoDB:** must be running locally at `mongodb://localhost:27017`, database name `focusnexa`.

## Key Features

### Authentication
- Register/login with JWT (signed via `backend/utils/generateToken.js`)
- `protect` middleware guards all resource routes
- Token stored in `localStorage` as `focusnexa_token`; user object as `focusnexa_user`
- `frontend/src/services/api.js` axios interceptors attach the Bearer token and redirect to `/login` on 401
- Auth state via `frontend/src/context/AuthContext.jsx`

### API Endpoints (all under `/api`, all protected except auth)

**Auth** (`authRoutes.js`):
- POST `/api/auth/register` - Register new user
- POST `/api/auth/login` - Login user
- POST `/api/auth/forgot-password` - Request a password-reset email (rate-limited 5/15min; always returns a generic message)
- PUT `/api/auth/reset-password/:token` - Set a new password with a reset token (rate-limited; token expires in 15 min)
- GET `/api/auth/me` - Current user profile (protected)

**Sessions** (`sessionRoutes.js`):
- GET/POST `/api/sessions` - List / create study sessions
- PUT/DELETE `/api/sessions/:id` - Update / delete

**Topics** (`topicRoutes.js`):
- GET/POST `/api/topics` - List / create topics
- PUT/DELETE `/api/topics/:id` - Update / delete

**Goals** (`goalRoutes.js`):
- GET/POST `/api/goals` - List / create goals
- PUT/DELETE `/api/goals/:id` - Update / delete

**Analytics** (`analyticsRoutes.js`):
- GET `/api/analytics` - Aggregated study analytics

**Weekly Report** (`weeklyReportRoutes.js`):
- GET `/api/weekly-report` - Weekly summary (study time, sessions, goals completed, focus score)

**AI** (`aiRoutes.js`):
- GET `/api/ai/insights` - AI-generated insights (Gemini; mock fallback)
- POST `/api/ai/study-plan` - Generate personalized study plan (Gemini; mock fallback)

**Users** (`userRoutes.js`):
- PUT `/api/users/profile` - Update user profile

**Health:**
- GET `/api/health` - `{ message: 'Server is running' }`

### Frontend Pages & Routing (`frontend/src/App.jsx`)
- Public: `/` (landing), `/login`, `/register`, `/forgot-password`, `/reset-password/:token`
- Authenticated users visiting public auth routes are redirected to `/dashboard`
- Protected (wrapped in `ProtectedRoute` + `Sidebar`/`Navbar` layout):
  `/dashboard`, `/sessions`, `/topics`, `/goals`, `/analytics`, `/weekly-report`, `/ai-insights`, `/study-plan`, `/profile`, `/settings`
- Guests hitting a protected path are redirected to `/login` with a `from` return path
- `*` → `NotFound` (standalone for guests, inside layout when authenticated)

### Frontend API Layer (`frontend/src/services/api.js`)
Grouped exports: `authAPI`, `sessionAPI`, `topicAPI`, `goalAPI`, `analyticsAPI`, `weeklyReportAPI`, `aiAPI`, `userAPI`.

## Frontend Configuration

### Vite Config (`frontend/vite.config.js`)
- Dev server port: **5173**, `host: true`
- Proxy: `/api` → `http://localhost:5000` (changeOrigin)
- Plugins: `@vitejs/plugin-react` + `@rolldown/plugin-babel` with `reactCompilerPreset()` (React Compiler)

### Styling
- Global design system with CSS custom properties: `frontend/src/index.css`
- Page styles: `frontend/src/pages/pages.css`, `frontend/src/pages/landing.css`
- Component styles: `frontend/src/components/components.css`

## Database Models (Mongoose)

### User (`models/User.js`)
- name, email (unique, lowercase), password (bcrypt-hashed via pre-save hook, `select: false`)
- avatar, learningGoals, preferredDuration (default 60), preferredTopics `[String]`
- `resetPasswordToken` / `resetPasswordExpire` (`select: false`) — stores only the SHA-256 hash of the raw token
- `matchPassword()` and `getResetPasswordToken()` methods; timestamps

### StudySession (`models/StudySession.js`)
- user (ref User), topic, subtopic, duration (minutes), date, goal
- completed (default true); timestamps

### Topic (`models/Topic.js`)
- user (ref User), name, subtopics `[String]`, totalTime (default 0)
- timestamps — note: **no color/icon fields**

### Goal (`models/Goal.js`)
- user (ref User), title, target, progress (default 0), completed (default false), deadline
- timestamps

### WeeklyReport (`models/WeeklyReport.js`)
- user (ref User), weekStart, weekEnd
- studyTime, sessions, goalsCompleted, focusScore (all default 0)
- timestamps

## Common Issues & Solutions

### Frontend-Backend Connection
- Both servers must run (backend :5000, frontend :5173)
- Vite proxy forwards `/api` → backend; CORS allows `http://localhost:5173` (credentials enabled)
- If `VITE_API_URL` is set to an absolute URL, requests bypass the proxy — prefer `/api`

### MongoDB Connection
- Ensure `mongod` is running locally; check `MONGODB_URI` in `backend/.env`

### Port Conflicts
- Windows: `taskkill //F //PID <process_id>` or `netstat -ano | findstr :5173`
- Backend port via `PORT` env (default 5000), frontend via `vite.config.js` (5173)

### AI Features Returning Mock Data
- Expected when `GEMINI_API_KEY` is empty or the Gemini call fails — controllers log and return mock responses
- Set `GEMINI_API_KEY` (and optionally `GEMINI_MODEL`) in `backend/.env` for real AI output

## Verification Steps

```bash
# Health check
curl http://localhost:5000/api/health

# Test login
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"test123"}'

# Lint frontend
npm run lint:frontend
```

Manual: open `http://localhost:5173`, register/login, verify dashboard loads and API calls succeed (check browser Network tab).

## Development Notes

### Code Style
- Backend: ES modules (`"type": "module"`), Express 4, async/await, centralized error handler
- Frontend: React 19 functional components + hooks, React Compiler enabled via Babel
- Axios service layer with interceptors; JWT in localStorage

### Testing
- No test infrastructure configured (`npm test` in backend is a placeholder)
- Lint is the only automated check: `npm run lint:frontend`

### Build
```bash
cd frontend && npm run build   # outputs to frontend/dist
# Backend: no build step — plain Node ESM
```

## Dependencies

### Backend (`backend/package.json`)
- express, cors, dotenv
- mongoose (MongoDB ODM)
- jsonwebtoken, bcryptjs (auth)
- nodemailer + express-rate-limit (password reset)
- @google/generative-ai (Gemini)
- nodemon (dev)

### Frontend (`frontend/package.json`)
- react 19, react-dom, react-router-dom 7, axios, recharts
- vite 8, @vitejs/plugin-react, @rolldown/plugin-babel, babel-plugin-react-compiler
- eslint + react-hooks/react-refresh plugins

## Deployment Considerations

### Before Production
- Change `JWT_SECRET`; set `NODE_ENV=production`
- Use production `MONGODB_URI` and `CORS_ORIGIN`
- Set `GEMINI_API_KEY`/`GEMINI_MODEL` for real AI features
- `cd frontend && npm run build`; serve `dist/` via nginx/static host
- Point `VITE_API_URL` appropriately (or keep `/api` and reverse-proxy to backend)
- Run backend under a process manager (PM2/systemd)
