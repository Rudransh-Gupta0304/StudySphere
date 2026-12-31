# StudySphere — Student Productivity & Academic Planning Platform

StudySphere is a full-stack **MERN** student productivity SaaS platform featuring a minimalist, motion-designed React 19 + Tailwind CSS 4 frontend and a secure Express + MongoDB + JWT REST API backend.

### Highlights
- **Interactive Academic Workspace:** Dashboard with live MongoDB KPIs, Pomodoro Focus Timer with session logging, `Ctrl+K` Command Palette, FullCalendar (Month/Week/Day + drag-and-drop + all-day events), searchable Notes with tag chips & reading time, Subjects with inline syllabus progress, Recharts Analytics with sortable subject comparison & CSV export, and an in-app Notification Center.
- **Security & Observability:** JWT + HTTP-only cookies, `bcryptjs` hashing, auth rate limiting, HTTP security headers, structured request logging, Change Password flow, and JSON academic data export.
- **Performance & Quality:** Route-level `React.lazy` + Vite vendor chunk splitting, global `ErrorBoundary`, skip-to-content accessibility, GitHub Actions CI, and automated unit + MongoDB Atlas integration tests.

### Documentation
- [REST API Reference](docs/API.md)
- [Production Deployment Checklist (Atlas + Render + Vercel)](docs/DEPLOYMENT.md)

---

## Technology Stack

### Frontend (`client/`)
- **React 19** + **Vite**
- **Tailwind CSS 4** (CSS-variable light/dark design tokens)
- **React Router DOM** (protected routes + animated page transitions)
- **Framer Motion (`motion`)**
- **Axios** (centralized API client with JWT interceptors)
- **FullCalendar** (Day / Week / Month interactive calendar with drag-and-drop)
- **Recharts** (analytics & study visualizations)
- **Lucide React** (icons)

### Backend (`server/`)
- **Node.js** + **Express.js** (ES Modules)
- **MongoDB** + **Mongoose ODM**
- **JWT (`jsonwebtoken`)** + **HTTP-only cookies**
- **bcryptjs** password hashing
- **express-validator** request validation
- **cors** + **dotenv**

---

## Project Architecture

```text
StudySphere/
├── client/
│   ├── src/
│   │   ├── assets/
│   │   ├── components/         # Layout, widgets, and ui/ primitives
│   │   ├── context/            # ThemeContext, AuthContext, StudyContext
│   │   ├── hooks/              # useTheme, useAuth, useStudy
│   │   ├── layouts/            # MainLayout
│   │   ├── pages/              # Dashboard, Calendar, Notes, Subjects, Analytics, Notifications, Settings, Profile, Login, Register
│   │   ├── services/           # Axios api.js + 7 domain service modules
│   │   └── utils/              # motion.js, constants.js, cn.js
│   ├── .env.example
│   └── vercel.json             # Vercel SPA routing fallback
├── server/
│   ├── src/
│   │   ├── config/             # db.js (Mongoose connection)
│   │   ├── controllers/        # auth, user, subject, task, event, note, notification, analytics
│   │   ├── middleware/         # authMiddleware, errorMiddleware, validationMiddleware
│   │   ├── models/             # User, Subject, Task, Event, Note, Notification
│   │   ├── routes/             # Express routers with validation
│   │   ├── utils/              # apiResponse, jwt, ownership
│   │   ├── app.js
│   │   └── server.js
│   ├── tests/                  # Automated integration tests (node:test + supertest)
│   └── .env.example
├── render.yaml                 # Render backend deployment blueprint
└── package.json                # Root scripts (concurrently)
```

---

## Local Setup & Running

### 1. Install dependencies
```bash
npm run install:all
```

### 2. Configure environment variables

Copy the example files and fill in your real values (never commit `.env` files):

- **Backend (`server/.env`)** — copy from `server/.env.example`:
  ```env
  PORT=5000
  NODE_ENV=development
  MONGO_URI=your_mongodb_atlas_connection_string
  JWT_SECRET=your_strong_random_jwt_secret
  JWT_EXPIRES_IN=7d
  CLIENT_URL=http://localhost:5173
  ```
- **Frontend (`client/.env`)** — copy from `client/.env.example`:
  ```env
  VITE_API_URL=http://localhost:5000/api
  ```

### 3. Run frontend and backend together
```bash
npm run dev
```
- Frontend: `http://localhost:5173`
- Backend API: `http://localhost:5000/api`
- Health Check: `http://localhost:5000/api/health`

---

## REST API Endpoints

### Health
- `GET /api/health` — API & database status

### Authentication (`/api/auth`)
- `POST /api/auth/register` — Register account (returns user + JWT + sets HTTP-only cookie)
- `POST /api/auth/login` — Sign in with email/password
- `GET /api/auth/me` — Get current authenticated user (protected)
- `POST /api/auth/logout` — Clear auth cookie

### Users (`/api/users`, protected)
- `GET /api/users/profile`
- `PUT /api/users/profile`
- `PATCH /api/users/preferences`

### Subjects (`/api/subjects`, protected)
- `GET /api/subjects`
- `GET /api/subjects/:id` (includes linked tasks, notes, and events)
- `POST /api/subjects`
- `PUT /api/subjects/:id`
- `DELETE /api/subjects/:id`

### Tasks (`/api/tasks`, protected)
- `GET /api/tasks` (supports `status`, `priority`, `subject`, `dueBefore`, `dueAfter`, `sort`, `page`, `limit`)
- `GET /api/tasks/:id`
- `POST /api/tasks`
- `PUT /api/tasks/:id`
- `PATCH /api/tasks/:id/status`
- `DELETE /api/tasks/:id`

### Calendar Events (`/api/events`, protected)
- `GET /api/events` (supports `start`, `end`, `eventType`, `category`, `subject`)
- `GET /api/events/:id`
- `POST /api/events`
- `PUT /api/events/:id`
- `DELETE /api/events/:id`

### Notes (`/api/notes`, protected)
- `GET /api/notes` (supports `search`, `tag`, `subject`, `pinned`, `sort`, `page`, `limit`)
- `GET /api/notes/:id`
- `POST /api/notes`
- `PUT /api/notes/:id`
- `PATCH /api/notes/:id/pin`
- `DELETE /api/notes/:id`

### Notifications (`/api/notifications`, protected, in-app only)
- `GET /api/notifications`
- `PATCH /api/notifications/:id/read`
- `PATCH /api/notifications/read-all`
- `DELETE /api/notifications/:id`
- `DELETE /api/notifications`

### Analytics (`/api/analytics`, protected)
- `GET /api/analytics/dashboard`
- `GET /api/analytics/weekly`
- `GET /api/analytics/monthly`
- `GET /api/analytics/subjects`

---

## Testing

Run the automated backend integration test suite (uses an isolated in-memory MongoDB instance via `mongodb-memory-server` + `supertest`):

```bash
npm run test:server
```

Run frontend linting and production build:

```bash
npm run lint:client
npm run build
```

---

## Deployment Guide

### 1. Database (MongoDB Atlas)
1. Create a cluster in MongoDB Atlas and configure a database user & network access IP allowlist.
2. Copy the connection string (`MONGO_URI`) for the Render backend configuration.

### 2. Backend (Render)
1. Connect your GitHub repository to Render and use the included `render.yaml` blueprint (or create a Web Service with Root Directory `server`, Build Command `npm install`, Start Command `npm start`).
2. Set the required environment variables in Render:
   - `NODE_ENV=production`
   - `MONGO_URI=<your-mongodb-atlas-uri>`
   - `JWT_SECRET=<strong-random-secret>`
   - `JWT_EXPIRES_IN=7d`
   - `CLIENT_URL=<your-vercel-frontend-url>`
3. Verify `GET https://<your-render-service>.onrender.com/api/health`.

### 3. Frontend (Vercel)
1. Import the repository in Vercel and set **Root Directory** to `client`.
2. Add environment variable:
   - `VITE_API_URL=https://<your-render-service>.onrender.com/api`
3. Deploy — `client/vercel.json` handles SPA client-side routing automatically.

### Live Deployment URLs
- **Frontend URL (Vercel):** _Pending user deployment & environment configuration_
- **Backend URL (Render):** _Pending user deployment & MongoDB Atlas `MONGO_URI` configuration_
