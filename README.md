# NestMate Frontend

NestMate is a housing and roommate platform for finding verified homes, connecting with property owners or compatible roommates, managing bookings, and communicating from one account.

## Repository

- Frontend: [Housing-Roommate-platform](https://github.com/aayasIbrahim/Housing-Roommate-platform)
- Backend: [Housing--Roommate-Platform-backend](https://github.com/aayasIbrahim/Housing--Roommate-Platform-backend)

## Features

- User authentication, email verification, password recovery, and Google login
- Role-based dashboards for seekers, owners, and administrators
- Property browsing, search, favorites, details, and image management
- Booking requests, payments, refunds, and booking history
- Direct conversations and notification updates
- Owner applications and administrator review tools
- Property reports, reviews, ratings, profiles, and audit logs

## Tech Stack

- Next.js 16 App Router
- React 19
- TypeScript
- Tailwind CSS
- TanStack Query
- TanStack Form
- Zod
- ofetch
- Socket.IO
- Google OAuth
- Biome

## Getting Started

### Requirements

- Node.js 20 or later
- npm
- A running NestMate backend API

### Installation

```bash
npm install
```

Create a `.env.local` file in the project root:

```env
BACKEND_URL=http://localhost:5000
NEXT_PUBLIC_GOOGLE_CLIENT_ID=your_google_client_id.apps.googleusercontent.com
```

`NEXT_PUBLIC_GOOGLE_CLIENT_ID` is required for the Google login button. Create the OAuth client in Google Cloud Console and add the frontend origin to its authorized JavaScript origins.

For local development, the application is usually available at:

- Frontend: `http://localhost:3000`
- Backend: `http://localhost:5000`

API requests to `/api/v1/*` are proxied to `BACKEND_URL` by `next.config.ts`.

### Run

```bash
npm run dev
```

Open `http://localhost:3000`.

### Production Build

```bash
npm run build
npm run start
```

## Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the Next.js development server |
| `npm run build` | Create a production build |
| `npm run start` | Start the production server |
| `npm run lint` | Run Biome checks |
| `npm run format` | Format files with Biome |

## Main Routes

| Route | Purpose |
| --- | --- |
| `/` | Public marketing homepage |
| `/properties` | Public property search |
| `/login` | User login |
| `/register` | Account registration |
| `/seeker` | Seeker dashboard |
| `/owner` | Owner dashboard |
| `/admin` | Administrator dashboard |

## Project Structure

```text
src/
  app/          Pages and route layouts
  components/   Reusable UI and feature components
  api/          Backend API functions
  hooks/        TanStack Query hooks
  providers/    Application providers
  lib/          API client and shared utilities
  utils/        Domain-specific helpers
  validations/  Zod form schemas
  types/        Shared TypeScript types
```

## Development Notes

- Keep environment files in the project root. Next.js does not load `.env` files from `src/`.
- Browser-safe variables must begin with `NEXT_PUBLIC_`.
- Authentication cookies are sent with API requests through the same-origin `/api/v1` proxy.
- Restart the development server after changing environment variables.

## License

Private project.
