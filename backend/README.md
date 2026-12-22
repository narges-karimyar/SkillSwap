# SkillSwap backend

The API uses Express, Mongoose, and MongoDB. It extends the existing `User` collection with profile fields and server-controlled member/instructor statuses; new users default to Free Members. Existing password hashes remain in the existing `password` field and are excluded from ordinary Mongoose queries.

## Local configuration

Copy `.env.example` to `.env`, then set `MONGO_URI`, a long random `JWT_SECRET`, `FRONTEND_ORIGIN`, and trusted `ADMIN_EMAILS` addresses. Register and sign into the intended account, then run `npm run admin:promote -- name@example.com` from `backend` to grant admin access. The address must be allowlisted in `ADMIN_EMAILS`. Admin privileges are never granted from a public signup or login request. Do not commit `.env` or place secrets in the frontend.

The current Mongo URI and JWT configuration already used by this project can remain in place. New fields use Mongoose defaults, so this work does not require dropping or replacing existing data. Atlas/replica-set MongoDB is required by the future payment ledger service because it uses MongoDB transactions.

Start the API with `npm run dev` in `backend`. Health check: `GET /api/health`.

## Implemented API groups

- `/api/auth`: register, login, change password. Registration sets Free status and hashes passwords. Login is rate limited.
- `/api/users`: authenticated profile read/update, member directory/search, public member profiles, and account reports.
- `/api/dashboard`: current user's exchange/session/activity summary, recommendations, and Instructor Journey progress.
- `/api/exchanges`: create/list/read requests, accept/decline/cancel, mutual completion, and one review per participant.
- `/api/sessions`, `/api/messages`, `/api/notifications`: exchange sessions, participant-only messages, and per-user notification read state.
- `/api/instructors`: application status/submission, Pro studio metrics, students, learning enrollment/progress/reviews, and an explicit unavailable payout response.
- `/api/courses`, `/api/course-bundles`, `/api/live-classes`: public discovery and filters, Pro-owned course/bundle management, free enrollment, lesson progress, course reviews, and live-class schedules.
- `/api/skills/categories`: public skill categories; admin-only create/update.
- `/api/admin`: admin-only dashboard totals, paginated user search and suspension, user details and histories, skill exchange search, instructor application decisions, course and course review moderation, category management, report decisions, transaction/payout reads, monthly analytics, and administrator audit history. Admin access is enforced by `protect` plus `requireAdmin` on every route.

## Account progression

An exchange only counts after both participants confirm completion and both leave feedback. Once two qualifying exchanges exist, the backend sets `memberStatus` to `verified`. A verified user may submit a Pro application with teaching skills, experience, sample lesson URL, portfolio URL, and acceptance of the 20% platform commission. An admin must approve it before the user becomes Pro and can publish courses. Rejections include feedback and allow a new application.

## Payments

There is no payment provider configured in this project. Paid course, paid bundle, and payout requests return an unavailable response; no endpoint fabricates a successful purchase. `services/paymentLedger.js` contains provider-webhook-only helpers for idempotent, transaction-backed successful course sales and refunds. It must only be called after a real provider signature and payment status are verified. It splits each successful payment in cents: 80% instructor, remainder SkillSwap. Do not expose that helper as a public endpoint until a provider adapter and verified webhook are configured.

Course content is not included in public course listings. Paid lesson URLs require enrollment; quiz answer keys are never returned by the content API. Courses use external HTTP(S) asset URLs today; file upload/storage and live video hosting need an object-storage/video provider.

## Admin deployment

Set `ADMIN_EMAILS` in the backend environment, register the intended administrator account, then run `npm run admin:promote -- admin@example.com` from `backend`. Sign in through the frontend; admins are directed to `/admin`. The admin frontend calls only the protected `/api/admin` routes. Keep `JWT_SECRET`, `MONGO_URI`, and the allowlist private. No payment provider is configured, so payout execution remains disabled.
