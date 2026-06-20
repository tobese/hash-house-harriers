# Hash House Harriers

A modern web app for managing HHH kennels — clubs, members, runs, attendance, hash trash, and more. Built with Next.js, Prisma (SQLite), and TypeScript.

## Features

- **Auth** — Email/password + Google OAuth via NextAuth.js; dev-mode passwordless login
- **Club management** — Create and manage kennels with location, description, and auto-incrementing run numbers
- **Member management** — Add members, assign club roles (Grand Master, Hare Raiser, etc.), and promote to club admin
- **Run CRUD** — Schedule runs with date, time, location, hares, hash cash, and notes
- **Walk-in check-in** — Sign in attendees and guests with virgin/walker/cash-paid fields
- **Attendance tracking** — Table of attendees per run with badges for virgins and walkers
- **Hash trash** — Write and edit run reports per run
- **QR check-in** — Public mobile-friendly check-in page; QR code displayed on run detail page
- **Photo gallery** — Upload and manage photos per run (stored locally under `/public/uploads`)
- **Ceremony tracking** — Record hash name ceremonies bestowed during runs; view history per member
- **Member run history** — Every member has a detail page showing attended runs, hared runs, reports written, and ceremonies
- **Email notifications** — Optional SMTP-based email to members when a run is created
- **Global directory** — Browse all clubs on a map
- **Multi-club membership** — People can belong to multiple kennels
- **Permissions** — Superadmin (global), Club Admin (per club), Member (view-only)

## Tech Stack

| Layer | Choice |
|-------|--------|
| Framework | Next.js 16 (App Router, Turbopack) |
| Database | SQLite via Prisma |
| Auth | NextAuth.js v5 |
| Styling | Tailwind CSS v4 |
| Email | Nodemailer (optional SMTP) |
| QR | `qrcode` (server-side SVG generation) |

## Getting Started

### Prerequisites

- Node.js >= 18
- npm

### Setup

```bash
git clone <repo-url>
cd hhh-app
npm install
```

### Database

```bash
npx prisma db push
```

This creates a SQLite database at `prisma/dev.db` with the full schema.

> **Important:** The Prisma engine inside Turbopack SSR requires an **absolute path** for the database URL.  
> Create `.env.local` (gitignored) with:
> ```
> DATABASE_URL="file:/absolute/path/to/prisma/dev.db"
> ```
> See `AGENTS.md` (included in the repo) for full details.

### Environment

Copy the template (`.env` is included in the repo with safe defaults for dev):

- `AUTH_SECRET` — auto-generated; change for production
- `AUTH_GOOGLE_ID` / `AUTH_GOOGLE_SECRET` — optional, for Google OAuth
- `AUTH_DEV_MODE=true` — enables passwordless login at `/dev-login`
- `SMTP_HOST` / `SMTP_PORT` / `SMTP_USER` / `SMTP_PASS` / `SMTP_FROM` — optional, for email notifications

### Run

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) and register an account.

In dev mode, use `/dev-login` to log in as any user without a password.

## API Routes

| Method | Path | Purpose |
|--------|------|---------|
| POST | `/api/auth/*` | NextAuth.js auth endpoints |
| GET/POST | `/api/clubs` | List / create clubs |
| GET/PUT/DELETE | `/api/clubs/[id]` | Club detail, update, delete |
| POST | `/api/clubs/[id]/join` | Join a club |
| GET/POST | `/api/clubs/[id]/members` | List / add members |
| POST | `/api/clubs/[id]/members/[membershipId]/notifications` | Toggle email notifications |
| GET/POST | `/api/clubs/[id]/roles` | List / create club roles |
| GET/POST | `/api/clubs/[id]/runs` | List / create runs |
| POST | `/api/clubs/[id]/runs/[runId]/attendance` | Admin check-in |
| POST/DELETE | `/api/clubs/[id]/runs/[runId]/checkin` | Public QR check-in |
| POST | `/api/clubs/[id]/runs/[runId]/ceremony` | Record naming ceremony |
| POST/DELETE | `/api/clubs/[id]/runs/[runId]/photos` | Upload / delete photos |
| POST | `/api/clubs/[id]/runs/[runId]/report` | Create / edit hash trash |
| POST | `/api/register` | Register a new user |

## Permissions

| Role | Scope | Abilities |
|------|-------|-----------|
| Superadmin | Global | Manage all clubs, users |
| Club Admin | Per club | Manage members, roles, runs, hares, attendance |
| Member | Per club | View runs, check in via QR, see member list |
| Unregistered | None | Can be added as guest to runs |

## Project Structure

```
src/
├── app/
│   ├── api/           # API routes (auth, clubs, members, runs, etc.)
│   ├── clubs/         # Club pages (detail, members, roles, runs)
│   ├── dev-login/     # Dev-mode login page
│   ├── login/         # Standard login page
│   ├── my-clubs/      # User's club dashboard
│   ├── register/      # Registration page
│   ├── runs/          # Global runs view
│   ├── globals.css    # Tailwind + global styles
│   ├── layout.tsx     # Root layout with nav
│   └── page.tsx       # Landing / call to action
├── components/        # Shared UI components
├── lib/               # Auth, permissions, Prisma client, email, QR
└── types/             # Shared TypeScript types
```

## License

MIT
