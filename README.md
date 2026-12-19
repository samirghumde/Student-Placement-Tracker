# PlaceTrack — Student Placement Application Tracker

A full-stack MERN web app that helps students track their job and internship applications, interview schedules, application statuses, and deadlines in one place.

Built by **Samir Purushottam Ghumde** for the **Frigga Cloud — Software Developer Intern** assignment.

---

## Features and Functionality

- **Authentication:** Register, log in, and edit basic student profile details (college, branch, graduation year). Passwords are hashed with `bcryptjs` and routes are protected with JWT.
- **Application CRUD:** Add, view, update, and delete job applications with company details, role, job type, work mode, location, package (LPA), application date, interview date/round, deadline, job URL, recruiter details, and notes.
- **Status Tracking:** Track applications across 6 stages with a recorded status history timeline:
  `Applied`, `Online Assessment`, `Technical Interview`, `HR Interview`, `Selected`, `Rejected`.
- **Dashboard:** Shows total applications, selected companies, rejected applications, upcoming interviews, a status breakdown chart, upcoming deadlines, and recent applications.
- **Search & Filter:** Search by company/role/location/notes, filter by status and work mode, sort results, and switch between Table and Pipeline (Kanban) views.
- **Interviews Page:** Lists upcoming and past scheduled interviews.
- **Validation & Error Handling:** Client-side form validation, `express-validator` checks, Mongoose validation, and centralized Express error handling.

---

## Technologies Used

- **Frontend:** React 18, Vite 6, React Router 7, Tailwind CSS v4, Axios, Recharts, Lucide Icons
- **Backend:** Node.js, Express.js 4, `express-validator`, `jsonwebtoken`, `bcryptjs`, `helmet`, `cors`, `morgan`, `express-rate-limit`
- **Database:** MongoDB with Mongoose 8
- **Testing:** Node.js built-in test runner (`node --test`)

---

## Application Architecture

PlaceTrack follows a 3-tier client–server structure:

```mermaid
flowchart LR
    Client["React App (Vite :5173)"] --> Proxy["Vite Proxy (/api)"]
    Proxy --> API["Express API (:5001)"]
    API --> DB["MongoDB (Mongoose)"]
```

- **`client/`** — React SPA with Context API (`AuthContext`, `ToastContext`), an Axios service layer (`services/`), protected/guest routes, and reusable UI components. Route pages are lazy-loaded with `React.lazy` and `Suspense`.
- **`server/`** — Layered REST API split into `models/`, `routes/`, `validators/`, `controllers/`, `middleware/`, and `utils/`. `app.js` exports the Express app separately so `server/tests/api.test.js` can test it directly.
- **Database** — `users` and `applications` collections linked by `user` `ObjectId`. Each application embeds a `statusHistory` array (capped at 50 entries). All application queries filter by `req.user._id`.

### Folder Structure

```text
.
├── package.json                  # Root helper scripts (install:all, dev, build, test, seed)
├── docs/                         # README screenshots
├── server/
│   ├── server.js                 # Entry point, env checks, DB connect, graceful shutdown
│   ├── .env.example              # Backend environment variable template
│   ├── src/
│   │   ├── app.js                # Express app factory (used by server.js and tests)
│   │   ├── config/db.js          # Mongoose connection helper
│   │   ├── constants/            # Shared enums (statuses, job types, work modes)
│   │   ├── models/               # User and Application schemas
│   │   ├── middleware/           # protect (JWT), handleValidation, errorHandler
│   │   ├── validators/           # express-validator request rules
│   │   ├── controllers/          # authController & applicationController
│   │   ├── routes/               # authRoutes & applicationRoutes
│   │   ├── utils/                # AppError, asyncHandler, JWT helpers
│   │   └── seed.js               # Demo dataset script (10 sample applications)
│   └── tests/
│       └── api.test.js           # Automated API integration tests (9 tests)
└── client/
    ├── vite.config.js            # Vite config with /api -> http://localhost:5001 proxy
    ├── .env.example              # Optional VITE_API_URL for deployed builds
    └── src/
        ├── App.jsx               # Lazy-loaded routes, AuthProvider, ToastProvider, ErrorBoundary
        ├── index.css             # Tailwind CSS v4 & utility animations
        ├── constants/            # Status badge colors & date/package formatters
        ├── services/             # Axios instance & API wrappers
        ├── context/              # AuthContext & ToastContext
        ├── components/           # Layout, Sidebar, StatCard, StatusChart, KanbanBoard,
        │                         # ApplicationModal, ApplicationDetailDrawer, ConfirmDialog, etc.
        └── pages/                # LoginPage, RegisterPage, DashboardPage,
                                  # ApplicationsPage, InterviewsPage, NotFoundPage
```

---

## Setup and Installation

### Prerequisites

- Node.js v18+
- npm v9+
- MongoDB running locally (`mongodb://127.0.0.1:27017`) or a MongoDB Atlas URI

### Steps

1. **Install dependencies**

   ```bash
   npm run install:all
   ```

2. **Create backend environment file**

   ```bash
   cp server/.env.example server/.env
   ```

   Configure `server/.env`:

   ```env
   PORT=5001
   NODE_ENV=development
   MONGODB_URI=mongodb://127.0.0.1:27017/placetrack
   JWT_SECRET=replace_with_a_long_random_secret_key
   JWT_EXPIRES_IN=7d
   CLIENT_URL=http://localhost:5173
   ```

   *(Port `5001` is used to avoid colliding with macOS AirPlay Receiver on port `5000`. In local development, Vite proxies `/api` to `http://localhost:5001`.)*

3. **(Optional) Seed sample data**

   ```bash
   npm run seed
   ```

   Demo account: `demo@placetrack.dev` / `Password@123` (10 sample applications).

---

## Running the Application

Run both backend and frontend together:

```bash
npm run dev
```

Or separately:

```bash
npm run dev:server   # API at http://localhost:5001
npm run dev:client   # App at http://localhost:5173
```

Open **http://localhost:5173** in your browser.

### Tests & Build

```bash
npm test        # Runs 9 API integration tests against placetrack_test DB
npm run build   # Builds the React frontend into client/dist
```

---

## Screenshots

### Login
![Login Page](docs/login.png)

### Dashboard
![Dashboard](docs/dashboard.png)

### Applications Table
![Applications Table](docs/applications-table.png)

### Pipeline (Kanban) View
![Pipeline View](docs/pipeline-kanban.png)

### Application Details Drawer
![Application Details Drawer](docs/pipeline-drawer.png)

### Interviews
![Interviews](docs/interviews.png)

---

## AI Development Experience — Code0

I used the **Code0 (CodeZero)** VS Code extension (`https://marketplace.visualstudio.com/items?itemName=frigga.code0`) to review, harden, and optimize the application. Below are the 4 tasks completed with Code0:

1. **Controller Security & Performance Review (`applicationController.js`)**
   - *How it helped:* Confirmed regex escaping, user scoping, and sort whitelisting were safe. Flagged adding max bounds for `search`/`page`, making status/history updates atomic (`$set` + `$push` + `$slice`), adding `deadline`/`updatedAt` indexes, and hardening date/number normalizers.
   - *Verified & outcome:* Applied those fixes (kept `Promise.all` dashboard queries for readability) and re-ran `npm test`.

2. **Validation & Error Handling Edge Cases (`applicationValidators.js`, `errorHandler.js`)**
   - *How it helped:* Found that disallowed CORS origins returned `500` instead of `403`, Mongoose `VersionError`/`ParallelSaveError` were unmapped, and non-string/boolean/array inputs could be coerced by `express-validator`.
   - *Verified & outcome:* Returned `AppError(..., 403)` for CORS rejections in `app.js`, mapped concurrency errors to `409`, added strict `.isString()`/`typeof` checks, and verified with `npm test`.

3. **Stale Request Race Condition (`ApplicationsPage.jsx`)**
   - *How it helped:* Pointed out that fast search/filter changes could let an older response overwrite newer results. Suggested a `useRef` request-generation counter instead of `AbortController` because `api.js` normalizes Axios cancel errors into generic errors.
   - *Verified & outcome:* Added `fetchGeneration` checking with cleanup in `ApplicationsPage.jsx` and verified with `npm run build`.

4. **Frontend Bundle Splitting (`App.jsx`)**
   - *How it helped:* Identified that static page imports bundled Recharts into the main entry chunk (`730.34 kB`), and recommended lazy-loading route pages while keeping `Layout` and providers eager.
   - *Verified & outcome:* Implemented `React.lazy` and `Suspense` in `App.jsx`, cutting the initial entry bundle to `282.58 kB` (`92.68 kB` gzip) and removing the Vite chunk-size warning.

*(A 5th prompt asking Code0 to draft extra tests in `api.test.js` reviewed the files and hit the extension's plan limit before editing, so the 4 additional integration tests — invalid JWT `401`, CORS `403`, malformed JSON `400`, coerced payloads / oversized search `400` — were added directly and verified with `npm test`.)*

---


