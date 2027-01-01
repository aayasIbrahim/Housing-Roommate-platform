# NestMate — Housing & Roommate Platform (Frontend)

NestMate is a full-stack housing and roommate platform where users can find verified homes, connect with property owners or compatible roommates, manage bookings, complete secure payments, and chat in real time — all from a single account.

This repository contains the **Next.js frontend**. It talks to the NestMate Express/Prisma backend API.

- **Frontend repo:** https://github.com/aayasIbrahim/Housing-Roommate-platform
- **Backend repo:** https://github.com/aayasIbrahim/Housing--Roommate-Platform-backend

---

## Demo Credentials

Use the seeded test accounts below to log in and explore each role locally (created by running `npm run seed` in the backend):

| Role | Email | Password |
| --- | --- | --- |
| Admin | `superadmin@gmail.com` | `Super@admin12345` |
| Owner | `owner@housing.local` | `Owner@123` |
| Seeker | `seeker@housing.local` | `Seeker@123` |

> These are local development seed accounts only. Never reuse them in production.

**Google Login:** the frontend uses the OAuth client ID configured in `.env.local` (`NEXT_PUBLIC_GOOGLE_CLIENT_ID`). For local development, add `http://localhost:3000` to the authorized JavaScript origins in Google Cloud Console.

---

## Key Features

- **Authentication & Security** — email/password registration with email verification, password recovery, password change, Google OAuth login, httpOnly cookie sessions, and role-based route guards.
- **Role-based Dashboards** — dedicated dashboards for **Seeker**, **Owner**, and **Admin** with summaries, charts, and recent activity.
- **Property Marketplace** — public property search and detail pages, advanced filters, image galleries, favorites, and full owner-side listing management.
- **Booking Management** — seekers request bookings, owners approve/reject/cancel, and both sides track booking history with status badges.
- **Payments & Refunds** — Stripe-powered checkout for bookings, payment history, and refund workflows.
- **Realtime Chat** — Socket.IO-based direct messaging with typing indicators, read receipts, presence status, and unread notifications.
- **Owner Applications** — seekers apply to become owners with document uploads; admins review, approve, or reject applications.
- **Reviews & Ratings** — property reviews, star ratings, and owner responses.
- **Reports & Moderation** — users report properties, profiles, or messages; admins resolve reports and manage users.
- **Notifications** — in-app notification center with realtime updates.
- **Profiles & Audit Logs** — public profile views, profile editing, and administrator audit logging.

---

## Tech Stack

| Layer | Technology |
| --- | --- |
| Framework | Next.js 16 (App Router, Turbopack) |
| UI | React 19, Tailwind CSS v4, shadcn/ui, Base UI, Phosphor Icons |
| Language | TypeScript |
| Data Fetching | TanStack Query, ofetch |
| Forms & Validation | TanStack Form, Zod |
| Realtime | Socket.IO Client |
| Auth | Google OAuth (`@react-oauth/google`), httpOnly cookies |
| Payments | Stripe Checkout (via backend) |
| Tooling | Biome, Bun/npm |

**Backend stack (separate repo):** Express 5, TypeScript, Prisma ORM, PostgreSQL, Redis, Socket.IO, Stripe, Cloudinary, Nodemailer.

---

## Getting Started

### Prerequisites

- Node.js 20+
- npm (or Bun)
- A running NestMate backend API — see the [backend repo](https://github.com/aayasIbrahim/Housing--Roommate-Platform-backend)

### 1. Install dependencies

```bash
npm install
```

### 2. Configure environment variables

Create a `.env.local` file in the project root:

```env
# Backend origin used by the Next.js /api/v1 proxy (no trailing slash)
BACKEND_URL=http://localhost:5000

# Public API base URL (optional)
NEXT_PUBLIC_API_BASE_URL=http://localhost:5000/api/v1

# Required for Google login
NEXT_PUBLIC_GOOGLE_CLIENT_ID=your_google_client_id.apps.googleusercontent.com

# Optional: override the Socket.IO server URL (defaults to the backend origin)
NEXT_PUBLIC_SOCKET_URL=http://localhost:5000
```

Notes:

- All `/api/v1/*` requests are proxied to `BACKEND_URL` by `next.config.ts`, so auth cookies stay first-party (same-origin) in the browser.
- Only variables prefixed with `NEXT_PUBLIC_` are exposed to the browser.
- Restart the dev server after changing environment variables.

### 3. Start the backend API

In the backend repo:

```bash
npm install
# create .env from .env.example, then run Prisma setup and seed
npm run seed
npm run dev
```

The backend usually runs at `http://localhost:5000`.

### 4. Run the frontend

```bash
npm run dev
```

Open **http://localhost:3000**.

### Production build

```bash
npm run build
npm run start
```

---

## Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the Next.js development server |
| `npm run build` | Create a production build |
| `npm run start` | Start the production server |
| `npm run lint` | Run Biome checks |
| `npm run format` | Format files with Biome |

---

## Main Routes

### Public

| Route | Purpose |
| --- | --- |
| `/` | Marketing homepage |
| `/properties` | Public property search |
| `/properties/[id]` | Public property details |
| `/about`, `/contact` | Static info pages |
| `/login`, `/register` | Authentication |
| `/verify-email`, `/forgot-password`, `/reset-password`, `/change-password` | Account recovery & security |
| `/payment/success`, `/payment/cancel` | Stripe checkout return pages |

### Seeker (`/seeker`)

`/seeker` dashboard, properties, bookings, payments, favorites, messages, notifications, reviews, reports, profile, and `/seeker/owner-application` (apply to become an owner).

### Owner (`/owner`)

`/owner` dashboard, properties (list / new / edit), bookings, payments, favorites, messages, notifications, reviews, reports, and profile.

### Admin (`/admin`)

`/admin` dashboard, users, profiles, properties, owner applications, bookings, payments, reports, reviews, conversations, notifications, audit logs, and profile.

---

## Project Structure

```text
src/
  app/
    (public)/            Marketing, auth, and payment pages
    (dashboard)/         Seeker, owner, and admin dashboards
  api/                   Typed backend API functions per domain
  components/
    admin/               Admin dashboard widgets and tables
    auth/                Auth and role guards
    dashboard/           Shared dashboard shell, sidebar, header
    form/                TanStack Form + Zod forms
    marketing/           Public site components
    modules/             Feature modules (booking, payment, chat, ...)
    shared/              Reusable shared UI
    ui/                  shadcn/Base UI primitives
  hooks/                 TanStack Query & Socket.IO hooks
  lib/                   API client, socket client, utilities
  providers/             Query, Google Auth, Socket providers
  routes/                Role-based route definitions
  types/                 Shared TypeScript types
  utils/                 Domain helpers
  validations/           Zod schemas
```

---

## Architecture Notes

- **API proxy:** `next.config.ts` rewrites `/api/v1/:path*` to `${BACKEND_URL}/api/v1/:path*` to preserve httpOnly cookies.
- **State & caching:** TanStack Query hooks wrap every API module in `src/api`.
- **Realtime:** Socket.IO client connects with credentials/cookies; the server persists messages first, then broadcasts (see backend `project.md` for the event contract, idempotent sends via `clientMessageId`, and Redis scaling notes).
- **Guards:** `AuthGuard`, `GuestOnlyGuard`, and `RoleGuard` enforce protected routes per role.

---

## License

Private project — built for portfolio and job demonstration purposes.
