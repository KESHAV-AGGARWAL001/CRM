# BrokerHub - Property CRM SaaS

A multi-tenant property CRM platform built for Indian real estate brokers. Manage leads, properties, agents, commissions, and more — all from a single dashboard.

## Tech Stack

- **Framework:** Next.js 14 (App Router)
- **Language:** TypeScript
- **Database:** Supabase (PostgreSQL + Row Level Security)
- **Auth:** Supabase Auth (Email/Password + MFA)
- **Styling:** Tailwind CSS + shadcn/ui
- **Billing:** Razorpay (INR)
- **Email:** Resend
- **Charts:** Recharts
- **Forms:** React Hook Form + Zod
- **Tables:** TanStack Table
- **Kanban:** @hello-pangea/dnd
- **Testing:** Vitest (unit) + Playwright (E2E)
- **Error Tracking:** Sentry
- **Deployment:** Docker / Vercel

## Features

- **Multi-Tenancy** — Subdomain-based routing (`{slug}.brokerhub.com`) with shared DB + RLS
- **Lead Management** — Full pipeline with kanban board, stage history, scoring, duplicate detection, CSV import
- **Property Listings** — Create, edit, and track properties with document attachments
- **Agent Management** — Invite agents, assign leads, track performance
- **Commissions** — Track and manage agent commissions
- **Calendar & Reminders** — Follow-up scheduling with notification system
- **Messages** — In-app messaging with templates
- **Reports & Analytics** — Pipeline funnel, lead sources, agent performance, timeline trends
- **Billing & Subscriptions** — Razorpay-powered with Free / Pro (₹1999/mo) / Enterprise (₹4999/mo) plans
- **White-Label Branding** — Custom logo and colors for Pro/Enterprise orgs
- **Super Admin Panel** — Platform-wide org management, MRR charts, user oversight, impersonation
- **Marketing Site** — Landing page with pricing, features, FAQ, testimonials
- **Security** — CSRF protection, rate limiting, input sanitization, MFA support

## Getting Started

### Prerequisites

- Node.js 18+
- A [Supabase](https://supabase.com) project
- (Optional) Razorpay, Resend, and Sentry accounts

### Setup

1. **Clone the repo**
   ```bash
   git clone git@github.com:KESHAV-AGGARWAL001/CRM.git
   cd CRM
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Configure environment**
   ```bash
   cp .env.local.example .env.local
   # Fill in your Supabase, Razorpay, Resend, and Sentry keys
   ```

4. **Run Supabase migrations**

   Execute all 20 migration files in order (00001–00020) in the Supabase SQL Editor.

5. **Start the dev server**
   ```bash
   npm run dev
   ```

   Open [http://localhost:3000](http://localhost:3000).

> For the full setup guide (storage buckets, admin user, CI/CD, Docker), see [SETUP.md](SETUP.md).

## Scripts

| Command              | Description                |
| -------------------- | -------------------------- |
| `npm run dev`        | Start dev server           |
| `npm run build`      | Production build           |
| `npm run start`      | Start production server    |
| `npm run lint`       | Run ESLint                 |
| `npm run test`       | Run unit tests (watch)     |
| `npm run test:run`   | Run unit tests (single)    |
| `npm run test:coverage` | Run tests with coverage |

## Project Structure

```
src/
├── app/
│   ├── (auth)/          # Login, signup, onboarding, MFA
│   ├── (dashboard)/     # Main CRM pages (leads, properties, agents, etc.)
│   ├── (marketing)/     # Public landing pages
│   ├── (super-admin)/   # Platform admin panel
│   └── api/             # API routes
├── components/          # Feature-organized React components
├── hooks/               # Custom React hooks
├── lib/
│   ├── helpers/         # Auth, rate limiting, sanitization, plan limits
│   ├── razorpay/        # Billing client & plan config
│   ├── supabase/        # DB client (browser, server, admin)
│   ├── types/           # TypeScript type definitions
│   └── validations/     # Zod schemas
├── providers/           # React context providers
└── middleware.ts        # Subdomain routing, CSRF, MFA enforcement
supabase/
└── migrations/          # 20 sequential SQL migration files
```

## Subscription Plans

| Feature       | Free              | Pro (₹1999/mo)     | Enterprise (₹4999/mo) |
| ------------- | ----------------- | ------------------- | ---------------------- |
| Agents        | 3                 | Unlimited           | Unlimited              |
| Leads         | 100               | Unlimited           | Unlimited              |
| Storage       | 250 MB            | Unlimited           | Unlimited              |
| Branding      | -                 | Custom logo/colors  | Custom logo/colors     |
| Trial         | -                 | 14 days free        | 14 days free           |

## Docker

```bash
docker-compose up --build
```

Runs on port 3000 with `.env.local` mounted.

## License

Private — All rights reserved.
