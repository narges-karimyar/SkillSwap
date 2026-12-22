# SkillSwap

SkillSwap is a web platform for people to teach what they know and learn from one another. Members can find collaborators, arrange skill exchanges, and build a record of completed sessions. Experienced members can apply to become instructors and publish courses for learners.

## Project target

The target is to provide one place where a learner can:

1. Create a profile listing skills they can teach and skills they want to learn.
2. Discover people and skills, then request a one-to-one skill exchange.
3. Coordinate an accepted exchange through sessions and participant messaging.
4. Confirm completion and leave feedback, building trust in the community.
5. Progress from a free member to a verified member after two qualifying exchanges, then apply to teach as a Pro instructor.
6. Discover courses, enroll in available free courses, and use learning tools such as lesson progress, quizzes, assignments, reviews, course messages, and live-class schedules where provided.
7. Manage their activity from a personal dashboard, including exchanges, matches, messages, notifications, reviews, and learning.

Administrators have protected tools to manage users, exchanges, instructor applications, courses, reports, categories, and platform activity.

## Current capabilities

- React single-page app with public home, skill discovery, community, how-it-works, sign-in, and registration pages.
- Member profiles, searchable directory, dashboard, exchange requests and status updates, completion confirmation, and peer feedback.
- Exchange sessions, participant-only messages, and notifications.
- Instructor application and approval flow; Pro course and bundle authoring; course and bundle discovery; free enrollment; learning progress; quizzes; assignments; reviews; and live-class scheduling.
- Admin dashboard and protected moderation and management routes.
- Express API backed by MongoDB, with JWT authentication and password hashing.

Paid course and bundle checkout and instructor payout execution are not available yet because no payment provider is configured. The backend includes a payment ledger helper intended for use only after a real provider webhook has been verified. Course assets currently use external URLs; file upload, managed storage, and live video hosting require additional providers.

## Technology

- **Frontend:** React 19, Vite, React Router, Tailwind CSS, Framer Motion, and Lucide icons.
- **Backend:** Node.js (ES modules), Express 5, Mongoose, MongoDB, JWT, and bcryptjs.
- **Database:** Local MongoDB or MongoDB Atlas. Atlas/replica-set MongoDB is needed for the transaction-backed payment ledger.

## Repository layout

```text
SkillSwap/
├── frontend/     # React and Vite client
└── backend/      # Express API, MongoDB models, routes, and controllers
```

## Requirements

- Node.js and npm versions compatible with the installed Vite and backend dependencies.
- MongoDB running locally or a MongoDB Atlas connection string.

## Local development

### 1. Configure the backend

```powershell
cd backend
Copy-Item .env.example .env
```

Edit `backend/.env` and set at least:

```dotenv
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/skillswap
JWT_SECRET=replace-with-a-long-random-secret-at-least-32-characters
FRONTEND_ORIGIN=http://localhost:5173
ADMIN_EMAILS=admin@example.com
COURSE_MODERATION_REQUIRED=false
```

Use a private, long random value for `JWT_SECRET`. Keep `.env` out of version control and never put backend secrets in the frontend. For Atlas, replace `MONGO_URI` with your connection string and allow the development machine in the Atlas network settings.

### 2. Install dependencies

In separate terminals, run:

```powershell
cd backend
npm install
npm run dev
```

```powershell
cd frontend
npm install
npm run dev
```

The frontend is served by Vite, normally at `http://localhost:5173`; the API listens on `http://localhost:5000`. The frontend defaults to that API URL. To use another API origin, set `VITE_API_URL` in the frontend environment.

Check the API is running at `http://localhost:5000/api/health`; it should return `{ "status": "ok" }`.

## Administrator setup

1. Put the intended administrator email in the backend `ADMIN_EMAILS` allowlist.
2. Register that account through SkillSwap and make sure MongoDB and the API are running.
3. From `backend/`, promote the allowlisted account:

```powershell
npm run admin:promote -- admin@example.com
```

Sign in with that account to use `/admin`. Admin privileges are server controlled; public registration cannot grant them. Keep the allowlist and credentials private.

## API overview

All API routes use the `/api` prefix. `GET /api/health` is the health check.

| Route group | Purpose |
| --- | --- |
| `/api/auth` | Registration, login, and password changes |
| `/api/users` | Member profiles, directory, and reports |
| `/api/dashboard` | Authenticated member dashboard data |
| `/api/exchanges` | Exchange requests, status, completion, and feedback |
| `/api/sessions` | Exchange learning sessions |
| `/api/messages` | Exchange participant messaging |
| `/api/notifications` | Notifications and read state |
| `/api/instructors` | Instructor applications, studio, enrollments, and learning |
| `/api/courses` | Course discovery, authoring, content, reviews, and assignments |
| `/api/course-bundles` | Course bundle discovery and enrollment |
| `/api/live-classes` | Live-class schedules |
| `/api/skills` | Skill categories |
| `/api/admin` | Protected administration and moderation |

Authenticated routes require a bearer token returned by the auth endpoints. Admin routes require an authorized administrator account.

## Available scripts

| Directory | Command | Purpose |
| --- | --- | --- |
| `frontend` | `npm run dev` | Start the Vite development server |
| `frontend` | `npm run build` | Build the production frontend bundle |
| `frontend` | `npm run preview` | Preview the production build locally |
| `frontend` | `npm run lint` | Run Oxlint |
| `backend` | `npm run dev` | Start the API with Nodemon |
| `backend` | `npm start` | Start the API with Node.js |
| `backend` | `npm run admin:promote -- email` | Promote an allowlisted registered user to admin |

## Security and operating notes

- Configure CORS with `FRONTEND_ORIGIN` for the deployed frontend origin.
- Use HTTPS and deployment-specific secrets in production.
- Course content is access-controlled by course and enrollment; public course listings do not expose course content.
- Paid purchases and payouts must remain disabled until a payment provider integration verifies payment webhooks.
- Provide real external HTTP(S) URLs for course assets; uploads and video delivery are not included.

## Project status

SkillSwap is an active full-stack application. The core member, exchange, instructor, course, and administration flows are represented in the codebase. Payment processing, payout execution, managed media storage, and live video delivery need additional integrations before those parts can be offered as production services.
