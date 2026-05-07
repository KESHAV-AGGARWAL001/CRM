# BrokerHub — Complete Setup Guide

> Multi-tenant SaaS CRM for Indian property brokers. Built with Next.js 14, Supabase, Shadcn/ui, and Tailwind CSS.

## Table of Contents

1. [Prerequisites](#1-prerequisites)
2. [Project Installation](#2-project-installation)
3. [Supabase Setup](#3-supabase-setup)
4. [Database Setup (Migrations)](#4-database-setup-migrations)
5. [Storage Setup](#5-storage-setup)
6. [Environment Configuration](#6-environment-configuration)
7. [Creating the Admin User](#7-creating-the-admin-user)
8. [Running the Application](#8-running-the-application)
9. [Running Tests](#9-running-tests)
10. [Docker Deployment](#10-docker-deployment)
11. [CI/CD Pipeline](#11-cicd-pipeline)
12. [Creating Your First Organization & Agent](#12-creating-your-first-organization--agent)
13. [Feature Guide](#13-feature-guide)
14. [Optional Integrations](#14-optional-integrations)
15. [Project Structure](#15-project-structure)
16. [Database Schema](#16-database-schema)
17. [API Reference](#17-api-reference)
18. [Security](#18-security)
19. [Troubleshooting](#19-troubleshooting)

---

## 1. Prerequisites

Make sure you have the following installed on your machine:

| Tool | Minimum Version | Download |
|------|----------------|----------|
| Node.js | v18.17+ | https://nodejs.org |
| npm | v9+ | Comes with Node.js |
| Git | Any recent | https://git-scm.com |
| Docker | v20+ (optional) | https://docker.com |
| A modern browser | Chrome/Edge/Firefox | - |

You will also need:
- A **Supabase** account (free tier works) — https://supabase.com
- A **Razorpay** account for billing (optional) — https://razorpay.com
- A **Resend** account for email notifications (optional) — https://resend.com

---

## 2. Project Installation

```bash
# 1. Navigate to the project directory
cd property-crm

# 2. Install all dependencies
npm install

# 3. Install test dependencies
npm install -D vitest @vitejs/plugin-react

# 4. Install E2E test dependencies (optional)
npm install -D playwright @playwright/test
npx playwright install chromium

# 5. Copy the environment template
cp .env.local.example .env.local
```

### Dependencies Overview

| Package | Purpose |
|---------|---------|
| `next` 14.2 | React framework (App Router) |
| `react` / `react-dom` | UI library |
| `@supabase/supabase-js` + `@supabase/ssr` | Database, Auth, Realtime |
| `@tanstack/react-table` | Sortable/filterable data tables |
| `@hello-pangea/dnd` | Drag-and-drop for Kanban board |
| `react-hook-form` + `zod` | Form handling + validation |
| `recharts` | Dashboard charts (Bar, Pie, Area) |
| `cmdk` | Command palette (Cmd+K) |
| `resend` | Email notifications |
| `date-fns` | Date formatting utilities |
| `lucide-react` | Icon library |
| `next-themes` | Dark/Light/System theme |
| `sonner` | Toast notifications |
| `tailwindcss` + `shadcn/ui` | UI framework + component library |

### Dev Dependencies

| Package | Purpose |
|---------|---------|
| `vitest` | Unit test framework |
| `@vitejs/plugin-react` | React support for Vitest |
| `playwright` | E2E browser testing |
| `typescript` | Type checking |
| `eslint` + `eslint-config-next` | Linting |
| `tailwindcss` + `autoprefixer` + `postcss` | CSS build pipeline |

---

## 3. Supabase Setup

### 3.1 Create a New Supabase Project

1. Go to https://app.supabase.com
2. Click **"New Project"**
3. Fill in:
   - **Name**: `brokerhub` (or any name)
   - **Database Password**: Choose a strong password (save it)
   - **Region**: Select the closest region to your users (e.g., Mumbai for India)
4. Click **"Create new project"** and wait for it to provision

### 3.2 Get Your API Keys

Once the project is ready:

1. Go to **Settings** > **API** in the Supabase Dashboard
2. Copy these values (you'll need them in Step 6):

| Key | Where to Find |
|-----|--------------|
| **Project URL** | Under "Project URL" |
| **anon (public) key** | Under "Project API keys" > `anon` `public` |
| **service_role key** | Under "Project API keys" > `service_role` `secret` |

> **Warning**: The `service_role` key bypasses Row Level Security. Never expose it on the client side.

---

## 4. Database Setup (Migrations)

Run the SQL migration files **in order** in the Supabase SQL Editor.

### How to Run Migrations

1. Go to **SQL Editor** in your Supabase Dashboard
2. Click **"New query"**
3. Copy-paste the contents of each migration file (one at a time, in order)
4. Click **"Run"** for each one

### Migration Files (run in this exact order)

| # | File | What It Creates |
|---|------|----------------|
| 1 | `00001_create_profiles.sql` | `profiles` table — user profiles extending auth |
| 2 | `00002_create_agents.sql` | `agents` table — agent-specific data |
| 3 | `00003_create_leads.sql` | `leads` table — the core lead entity |
| 4 | `00004_create_lead_assignments.sql` | `lead_assignments` — assignment history |
| 5 | `00005_create_lead_stage_history.sql` | `lead_stage_history` — audit trail |
| 6 | `00006_create_follow_up_reminders.sql` | `follow_up_reminders` — scheduled reminders |
| 7 | `00007_create_notification_log.sql` | `notification_log` — email tracking |
| 8 | `00008_rls_policies.sql` | Row Level Security policies for all tables |
| 9 | `00009_functions_and_triggers.sql` | DB functions: auto-profile creation, stage tracking, round-robin assignment |
| 10 | `00010_seed_data.sql` | Seed data instructions (read this file) |
| 11 | `00011_create_properties.sql` | `properties` table — property listings |
| 12 | `00012_create_documents.sql` | `documents` table — file attachments |
| 13 | `00013_create_commissions.sql` | `commissions` table — deal commission tracking |
| 14 | `00014_create_messages.sql` | `messages` + `message_templates` tables |
| 15 | `00015_create_organizations.sql` | `organizations`, `organization_members`, `organization_invitations`, `subscription_plans`, `subscriptions` tables — multi-tenancy foundation |
| 16 | `00016_add_org_id_to_tables.sql` | Adds `organization_id` column to all existing tables |
| 17 | `00017_rebuild_rls_policies.sql` | Organization-scoped RLS policies |
| 18 | `00018_update_functions.sql` | Updated DB functions for multi-tenant context |
| 19 | `00019_seed_plans.sql` | Seeds subscription plans (Free, Pro, Enterprise) |
| 20 | `00020_enforce_org_id_not_null.sql` | NOT NULL constraints on `organization_id` columns |

> **Important**: Run them **one at a time** and verify each succeeds before running the next. Later migrations depend on earlier ones.

---

## 5. Storage Setup

The Document Management feature requires a Supabase Storage bucket.

1. Go to **Storage** in your Supabase Dashboard
2. Click **"New bucket"**
3. Create a bucket with:
   - **Name**: `documents`
   - **Public**: `No` (private bucket — files served through authenticated URLs)
   - **File size limit**: `50MB` (or your preference)
   - **Allowed MIME types**: Leave empty to allow all types
4. Click **"Create bucket"**

### Storage RLS Policies

After creating the bucket, set up access policies:

1. Click on the `documents` bucket
2. Go to **Policies** tab
3. Add these policies:

**Policy 1 — Authenticated users can upload**:
```sql
CREATE POLICY "Authenticated users can upload" ON storage.objects
  FOR INSERT TO authenticated
  WITH CHECK (bucket_id = 'documents');
```

**Policy 2 — Authenticated users can read**:
```sql
CREATE POLICY "Authenticated users can read" ON storage.objects
  FOR SELECT TO authenticated
  USING (bucket_id = 'documents');
```

**Policy 3 — Users can delete own uploads**:
```sql
CREATE POLICY "Users can delete own uploads" ON storage.objects
  FOR DELETE TO authenticated
  USING (bucket_id = 'documents' AND auth.uid()::text = (storage.foldername(name))[1]);
```

---

## 6. Environment Configuration

Edit the `.env.local` file in your project root:

```env
# === REQUIRED ===

# Supabase (from Step 3.2)
NEXT_PUBLIC_SUPABASE_URL=https://your-project-id.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
SUPABASE_SERVICE_ROLE_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...

# Multi-tenant / Domain Configuration
NEXT_PUBLIC_ROOT_DOMAIN=brokerhub.com
NEXT_PUBLIC_APP_URL=https://app.brokerhub.com
NEXT_PUBLIC_DEV_ORG_SLUG=my-test-org

# Super Admin
SUPER_ADMIN_EMAIL=admin@brokerhub.com

# === BILLING (Optional — needed for paid plans) ===

# Razorpay
RAZORPAY_KEY_ID=your-razorpay-key-id
RAZORPAY_KEY_SECRET=your-razorpay-key-secret
RAZORPAY_WEBHOOK_SECRET=your-razorpay-webhook-secret
NEXT_PUBLIC_RAZORPAY_KEY_ID=your-razorpay-key-id

# === NOTIFICATIONS (Optional) ===

# Resend (Email)
RESEND_API_KEY=re_xxxxxxxxxxxx
RESEND_FROM_EMAIL=noreply@brokerhub.app

# Twilio (SMS)
TWILIO_ACCOUNT_SID=your-twilio-account-sid
TWILIO_AUTH_TOKEN=your-twilio-auth-token
TWILIO_PHONE_NUMBER=+1234567890

# WhatsApp Business API
WHATSAPP_BUSINESS_PHONE_ID=your-whatsapp-phone-id
WHATSAPP_ACCESS_TOKEN=your-whatsapp-access-token

# === ERROR TRACKING (Optional) ===

# Sentry
NEXT_PUBLIC_SENTRY_DSN=https://xxxxx@sentry.io/xxxxx
SENTRY_DSN=https://xxxxx@sentry.io/xxxxx
```

| Variable | Required | Where to Get It |
|----------|----------|----------------|
| `NEXT_PUBLIC_SUPABASE_URL` | Yes | Supabase Dashboard > Settings > API |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Yes | Supabase Dashboard > Settings > API |
| `SUPABASE_SERVICE_ROLE_KEY` | Yes | Supabase Dashboard > Settings > API |
| `NEXT_PUBLIC_ROOT_DOMAIN` | Yes | Your domain (e.g., `brokerhub.com`) |
| `NEXT_PUBLIC_APP_URL` | Yes | Your app URL (e.g., `https://app.brokerhub.com`) |
| `NEXT_PUBLIC_DEV_ORG_SLUG` | Dev only | Org slug for local development |
| `SUPER_ADMIN_EMAIL` | Yes | Email of the super admin user |
| `RAZORPAY_*` | Optional | https://dashboard.razorpay.com |
| `RESEND_API_KEY` | Optional | https://resend.com/api-keys |
| `RESEND_FROM_EMAIL` | Optional | Verified sender email in Resend |
| `TWILIO_*` | Optional | https://console.twilio.com |
| `WHATSAPP_*` | Optional | Meta Business Suite |
| `NEXT_PUBLIC_SENTRY_DSN` | Optional | https://sentry.io |

> The app works without optional keys — billing defaults to free plan, emails are logged but not sent, error tracking degrades to console.

---

## 7. Creating the Admin User

The first user must be created manually as an admin/super_admin.

### Option A — Via Supabase Dashboard (Recommended)

1. Go to **Authentication** > **Users** in your Supabase Dashboard
2. Click **"Add user"** > **"Create new user"**
3. Fill in:
   - **Email**: your admin email (should match `SUPER_ADMIN_EMAIL`)
   - **Password**: a strong password
   - **Auto Confirm User**: Toggle ON
   - **User Metadata** (JSON):
     ```json
     { "full_name": "Your Name", "role": "super_admin" }
     ```
4. Click **"Create user"**

The `handle_new_user()` trigger (from migration #9) will automatically create a row in the `profiles` table.

### Option B — If User Metadata Was Not Set

If you created the user without metadata, promote them manually:

1. Go to **SQL Editor** in Supabase Dashboard
2. Run:
   ```sql
   UPDATE public.profiles
   SET role = 'super_admin', full_name = 'Your Name'
   WHERE email = 'your-email@example.com';
   ```

### Verify It Worked

Run this query in the SQL Editor:
```sql
SELECT id, email, full_name, role, is_active FROM public.profiles;
```

You should see your user with `role = 'super_admin'`.

---

## 8. Running the Application

```bash
# Start the development server
npm run dev
```

The app will be available at **http://localhost:3000**

### First Login

1. Open http://localhost:3000
2. You'll see the BrokerHub marketing landing page
3. Click **"Start Free Trial"** or **"Login"**
4. Log in with the admin email and password from Step 7
5. Complete the onboarding flow to create your first organization
6. You'll be redirected to the Dashboard

### Available Scripts

| Script | Command | Description |
|--------|---------|-------------|
| Dev server | `npm run dev` | Start Next.js in development mode (hot reload) |
| Build | `npm run build` | Create optimized production build |
| Start | `npm start` | Run the production build |
| Lint | `npm run lint` | Run ESLint checks |
| Type check | `npx tsc --noEmit` | Verify TypeScript types |
| Test (watch) | `npm test` | Run tests in watch mode (re-runs on file change) |
| Test (single run) | `npm run test:run` | Run all tests once and exit |
| Test (coverage) | `npm run test:coverage` | Run tests with code coverage report |
| E2E tests | `npx playwright test` | Run E2E browser tests |

### Build for Production

```bash
# Create an optimized production build
npm run build

# Start the production server
npm start
```

### Keyboard Shortcuts (Dashboard)

| Shortcut | Action |
|----------|--------|
| `Cmd/Ctrl + K` | Open command palette |
| `G then D` | Go to Dashboard |
| `G then L` | Go to Leads |
| `G then P` | Go to Properties |
| `G then A` | Go to Agents |
| `G then S` | Go to Settings |
| `N` | New Lead |
| `/` | Focus search |
| `?` | Show shortcuts dialog |

---

## 9. Running Tests

BrokerHub includes unit tests (Vitest) and E2E tests (Playwright).

### Unit Tests

```bash
# Install test dependencies (if not already installed)
npm install -D vitest @vitejs/plugin-react

# Run all tests once
npm run test:run

# Run tests in watch mode (re-runs on changes)
npm test

# Run tests with coverage report
npm run test:coverage
```

### Test Structure

```
src/
├── test/
│   ├── setup.ts                              # Global mocks (Supabase, auth)
│   └── fixtures.ts                           # Fake data + mock factories
├── lib/
│   ├── helpers/__tests__/
│   │   ├── sanitize.test.ts                  # SQL injection protection (10 tests)
│   │   ├── rate-limit.test.ts                # Rate limiter logic (8 tests)
│   │   ├── plan-limits.test.ts               # Subscription plan enforcement (10 tests)
│   │   └── api-auth.test.ts                  # Auth chain verification (7 tests)
│   └── validations/__tests__/
│       ├── lead.test.ts                      # Lead create/update schemas (18 tests)
│       ├── agent.test.ts                     # Agent create/update schemas (18 tests)
│       ├── property.test.ts                  # Property create/update schemas (20 tests)
│       ├── commission.test.ts                # Commission create/update schemas (15 tests)
│       ├── message.test.ts                   # Message + template schemas (11 tests)
│       └── reminder.test.ts                  # Reminder create/update schemas (14 tests)
└── app/api/
    ├── leads/__tests__/route.test.ts         # Leads GET+POST (15 tests)
    ├── agents/__tests__/route.test.ts        # Agents GET+POST (12 tests)
    ├── properties/__tests__/route.test.ts    # Properties GET+POST (14 tests)
    ├── commissions/__tests__/route.test.ts   # Commissions GET+POST (12 tests)
    └── organizations/__tests__/route.test.ts # Organizations GET+POST (8 tests)
```

### What Is Tested

| Category | Coverage | What It Verifies |
|----------|----------|-----------------|
| **Validation Schemas** | 6 files, ~96 tests | Zod schema parsing: required fields, type coercion, enum values, max lengths, UUID format, default values |
| **Helper Functions** | 4 files, ~35 tests | `sanitizeSearchInput` (XSS/SQL injection), `rateLimit` (window tracking, key independence), `checkPlanLimit` (plan enforcement), `authenticateAndGetOrg` (auth chain) |
| **API Routes** | 5 files, ~61 tests | Auth guards (401/403), input validation (400), plan limits, role-based access, DB error handling (500), correct data insertion, query filters |

### Mock Strategy

Tests mock Supabase at the module boundary — no real database calls. Each test uses fake data from `src/test/fixtures.ts`:

- **`createMockSupabase()`** — Returns a chainable mock that supports `.from().select().eq().order()...` patterns
- **`createMockAuthResult()`** — Returns a successful auth result with configurable role
- **`createMockAuthFailure()`** — Returns a 401/403 auth failure response
- **`MOCK_*` constants** — Pre-built fake data for every entity (user, lead, agent, property, commission, etc.)

### E2E Tests (Playwright)

```bash
# Install Playwright
npm install -D playwright @playwright/test
npx playwright install chromium

# Run E2E tests
npx playwright test

# Run with UI mode
npx playwright test --ui

# View test report
npx playwright show-report
```

E2E test files:
```
e2e/
├── fixtures/auth.ts        # Auth fixture for reusing browser state
├── auth.spec.ts            # Login/signup page tests
├── dashboard.spec.ts       # Dashboard rendering tests
└── leads.spec.ts           # Lead management tests
```

### Configuration

- **Unit tests**: `vitest.config.ts` — Node environment, `@/` path aliases, V8 coverage provider
- **E2E tests**: `playwright.config.ts` — Chromium only, `http://localhost:3000` base URL, auto-starts dev server

---

## 10. Docker Deployment

BrokerHub includes Docker support for containerized deployment.

### Quick Start with Docker

```bash
# Build and run with Docker Compose
docker-compose up --build

# Or build manually
docker build -t brokerhub .
docker run -p 3000:3000 --env-file .env.local brokerhub
```

### Docker Files

| File | Purpose |
|------|---------|
| `Dockerfile` | Multi-stage build: install deps, build Next.js standalone, minimal runtime |
| `docker-compose.yml` | Single-service compose with `.env.local` injection |
| `.dockerignore` | Excludes node_modules, .next, .git, .env files |

### Production Deployment

The app is configured with `output: "standalone"` in `next.config.ts`, which produces a minimal Node.js server. The Docker image uses the standalone output for smaller image size (~150MB vs ~1GB+).

For cloud deployment:
1. Build the Docker image
2. Push to your container registry (ECR, GCR, Docker Hub)
3. Deploy to your platform (ECS, Cloud Run, Railway, Fly.io, etc.)
4. Set all environment variables from Section 6
5. Ensure port 3000 is exposed

---

## 11. CI/CD Pipeline

BrokerHub includes GitHub Actions workflows for continuous integration.

### CI Workflow (`.github/workflows/ci.yml`)

Runs on every push and pull request to `main`:
1. Checkout code
2. Install Node.js 18 + cache npm
3. `npm ci` — install dependencies
4. `npm run lint` — ESLint checks
5. `npx tsc --noEmit` — TypeScript type checking
6. `npm run test:run` — Unit tests

### E2E Workflow (`.github/workflows/e2e.yml`)

Runs on push to `main` only:
1. Same Node.js setup
2. Install Playwright + Chromium
3. Build the application
4. Run Playwright E2E tests
5. Upload test report as artifact

### Required GitHub Secrets

Set these in your repository's Settings > Secrets and Variables > Actions:

| Secret | Required For | Description |
|--------|-------------|-------------|
| `NEXT_PUBLIC_SUPABASE_URL` | CI + E2E | Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | CI + E2E | Supabase anon key |
| `TEST_USER_EMAIL` | E2E only | Test user email for login tests |
| `TEST_USER_PASSWORD` | E2E only | Test user password for login tests |

---

## 12. Creating Your First Organization & Agent

### Create an Organization

After first login, you'll be prompted to create an organization:

1. Enter your **brokerage name** (e.g., "Kumar Properties")
2. Choose a **slug** (e.g., `kumar-properties`) — this becomes your subdomain
3. A Free plan subscription is auto-created with a 14-day trial

### Create Your First Agent

Once inside your organization:

1. Go to **Agents** in the sidebar (owner/admin only)
2. Click **"Add Agent"**
3. Fill in the agent's details:
   - **Full Name**: Agent's name
   - **Email**: Agent's email (this creates a login account for them)
   - **Password**: Temporary password (agent can change it later in Settings)
   - **Phone**: Contact number
   - **Areas Covered**: Comma-separated areas (e.g., "Bandra, Andheri, Juhu")
   - **Specializations**: Comma-separated (e.g., "Residential, Luxury")
   - **Max Active Leads**: Maximum leads this agent can handle (default 50)
4. Click **"Create Agent"**

This creates:
- A Supabase Auth user (login credentials)
- A `profiles` row with `role = 'agent'`
- An `agents` row with capacity and territory settings
- An `organization_members` row linking agent to your org

The agent can now log in and will only see leads assigned to them (enforced by Row Level Security).

### Invite via Link (Alternative)

1. Go to **Settings** > **Team** in the sidebar
2. Enter the agent's email and select their role
3. They'll receive an invitation link to join your organization

---

## 13. Feature Guide

### Marketing & Onboarding

| Feature | URL | Description |
|---------|-----|-------------|
| **Landing Page** | `/` | Marketing page with features, pricing, testimonials, FAQ |
| **Signup** | `/signup` | Self-service registration with organization creation |
| **Login** | `/login` | Email/password authentication |
| **Onboarding** | `/onboarding` | Organization setup wizard after signup |
| **Invitation** | `/invite/[token]` | Accept team invitation link |
| **Terms of Service** | `/terms` | Legal terms (Indian IT Act, Razorpay, data processing) |
| **Privacy Policy** | `/privacy` | Privacy policy (GDPR + Indian IT Act 2000 + SPDI rules) |
| **Security** | `/security` | Security practices and data protection overview |
| **Pricing** | `/pricing` | Plan comparison with INR pricing |

### Core CRM Features

| Feature | URL | Access | Description |
|---------|-----|--------|-------------|
| **Dashboard** | `/dashboard` | All | KPI cards, pipeline funnel, source chart, agent performance, trends, realtime refresh |
| **Leads Table** | `/leads` | All | Searchable/filterable lead list with sorting, pagination, realtime updates |
| **Kanban Board** | `/leads/kanban` | All | Drag-and-drop pipeline view, optimistic stage updates |
| **Lead Detail** | `/leads/[id]` | All | Full lead info, **lead score badge**, stage history, assignment, **custom metadata**, notes |
| **Create Lead** | `/leads/new` | All | Form with auto round-robin assignment + **duplicate detection** |
| **Agents** | `/agents` | Owner/Admin | Agent management with capacity tracking |
| **Assignments** | `/assignments` | Owner/Admin | Assignment history with manual reassignment |
| **Activity Feed** | `/activity` | All | Unified timeline of stage changes, assignments, and notifications |
| **Settings** | `/settings` | All | Profile, **Security (2FA)**, Team, Billing, Organization, Branding |

### Enhancement Features

| Feature | URL | Access | Description |
|---------|-----|--------|-------------|
| **Properties** | `/properties` | All | Property listings database with grid view, search, filters |
| **Calendar** | `/calendar` | All | Monthly calendar with follow-up reminders, color-coded by type |
| **Messages** | `/messages` | All | WhatsApp/SMS/Email compose, templates, message history |
| **Documents** | `/documents` | All | File upload/download with categories, attached to leads/properties |
| **Commissions** | `/commissions` | All | Deal commission tracking with approval workflow |
| **Reports** | `/reports` | All | Analytics reports (owner/admin) + CSV export (all users) |
| **Bulk Import** | `/leads/import` | Owner/Admin | CSV upload with column mapping, preview, and validation |
| **Notifications** | `/notifications` | All | In-app notification center with unread badge, mark-as-read |

### Power User Features

| Feature | Description |
|---------|-------------|
| **Command Palette** | `Cmd/Ctrl + K` — Search leads, properties, navigate pages instantly |
| **Keyboard Shortcuts** | Quick navigation shortcuts (see Section 8) |
| **Two-Factor Authentication** | TOTP-based 2FA via any authenticator app (Settings > Security) |
| **MFA Enforcement** | Users with 2FA enabled must verify on each login |
| **Lead Scoring** | Automatic 0-100 score based on completeness, engagement, recency, source quality |
| **Duplicate Detection** | Phone/email match warning when creating leads |
| **Cookie Consent** | GDPR-compliant cookie consent banner |
| **GDPR Data Export** | Download all your personal data as JSON (Settings > Profile > Danger Zone) |
| **Account Deletion** | Self-service account deletion with PII anonymization |
| **Email Verification** | Banner prompting unverified users to verify their email |
| **Trial Banner** | Yellow/red banners when trial is expiring or expired |
| **Payment Failed Banner** | Red banner when subscription payment fails |
| **Invoice History** | Past payment invoices in billing settings |
| **PWA Support** | Installable as a Progressive Web App on mobile/desktop |
| **Help Center** | Floating FAQ button with common questions and support contact |
| **Loading Skeletons** | Smooth loading states for all major pages |

### User Roles

| Capability | Super Admin | Owner | Admin | Agent |
|-----------|-------------|-------|-------|-------|
| Manage all organizations | Yes | No | No | No |
| Impersonate users | Yes | No | No | No |
| View all leads | Yes | Yes | Yes | Only assigned leads |
| Create leads | Yes | Yes | Yes | Yes |
| Edit any lead | Yes | Yes | Yes | Only assigned leads |
| Delete leads | Yes | Yes | Yes | No |
| Manage agents | Yes | Yes | Yes | No |
| Manual assignment | Yes | Yes | Yes | No |
| Bulk import | Yes | Yes | Yes | No |
| View all commissions | Yes | Yes | Yes | Only own commissions |
| Create commissions | Yes | Yes | Yes | No |
| Approve/pay commissions | Yes | Yes | Yes | No |
| Create message templates | Yes | Yes | Yes | No |
| View reports | Full | Full | Full | Export only |
| Billing / plan changes | Yes | Yes | No | No |
| Team invitations | Yes | Yes | Yes | No |
| Enable 2FA | Yes | Yes | Yes | Yes |
| Export personal data | Yes | Yes | Yes | Yes |
| Delete account | Yes | Yes | Yes | Yes |

### Subscription Plans

| Feature | Free | Pro (INR 1,999/mo) | Enterprise (INR 4,999/mo) |
|---------|------|-----|------------|
| Agents | 3 | 15 | Unlimited |
| Leads | 100 | 2,500 | Unlimited |
| Storage | 250 MB | 10 GB | Unlimited |
| White Label | No | Yes | Yes |
| API Access | No | Yes | Yes |
| Priority Support | No | No | Yes |

---

## 14. Optional Integrations

### Razorpay Billing

1. Sign up at https://dashboard.razorpay.com
2. Get your Key ID and Key Secret from Settings > API Keys
3. Add to `.env.local`:
   ```
   RAZORPAY_KEY_ID=rzp_test_xxxxxxxxxxxx
   RAZORPAY_KEY_SECRET=xxxxxxxxxxxxxxxxxxxx
   RAZORPAY_WEBHOOK_SECRET=xxxxxxxxxxxxxxxxxxxx
   NEXT_PUBLIC_RAZORPAY_KEY_ID=rzp_test_xxxxxxxxxxxx
   ```
4. Set up webhook in Razorpay Dashboard:
   - URL: `https://your-domain.com/api/billing/webhook`
   - Events: `subscription.activated`, `subscription.charged`, `subscription.cancelled`, `payment.captured`

### Email Notifications (Resend)

1. Sign up at https://resend.com
2. Create an API key at https://resend.com/api-keys
3. Add to `.env.local`:
   ```
   RESEND_API_KEY=re_xxxxxxxxxxxx
   RESEND_FROM_EMAIL=noreply@yourdomain.com
   ```
4. Verify your sending domain in Resend Dashboard
5. Emails will be sent for: team invitations, lead assignment, stage changes

### Error Tracking (Sentry)

1. Sign up at https://sentry.io
2. Create a Next.js project
3. Add to `.env.local`:
   ```
   NEXT_PUBLIC_SENTRY_DSN=https://xxxxx@sentry.io/xxxxx
   SENTRY_DSN=https://xxxxx@sentry.io/xxxxx
   ```
4. Both client and server Sentry configs are pre-configured (`sentry.client.config.ts`, `sentry.server.config.ts`)

### WhatsApp Business API

1. Set up a Meta Business account at https://business.facebook.com
2. Create a WhatsApp Business app in the Meta Developer Console
3. Get your Phone Number ID and Access Token
4. Add to `.env.local`:
   ```
   WHATSAPP_BUSINESS_PHONE_ID=your-phone-id
   WHATSAPP_ACCESS_TOKEN=your-access-token
   ```

### Twilio (SMS)

1. Sign up at https://www.twilio.com
2. Get your Account SID, Auth Token, and a phone number
3. Add to `.env.local`:
   ```
   TWILIO_ACCOUNT_SID=your-sid
   TWILIO_AUTH_TOKEN=your-token
   TWILIO_PHONE_NUMBER=+1234567890
   ```

> Even without these integrations, the Messages feature works as a CRM communication log — messages are recorded in the database for tracking purposes.

---

## 15. Project Structure

```
property-crm/
├── public/
│   └── logo.svg                              # App logo
├── supabase/
│   └── migrations/                           # 20 SQL migration files (00001-00020)
├── e2e/                                      # Playwright E2E tests
│   ├── fixtures/auth.ts                      # Auth fixture
│   ├── auth.spec.ts                          # Login/signup tests
│   ├── dashboard.spec.ts                     # Dashboard tests
│   └── leads.spec.ts                         # Lead management tests
├── .github/workflows/
│   ├── ci.yml                                # CI: lint, typecheck, unit tests
│   └── e2e.yml                               # E2E: Playwright browser tests
├── src/
│   ├── app/
│   │   ├── layout.tsx                        # Root layout (fonts, providers, cookie consent)
│   │   ├── page.tsx                          # Marketing landing page
│   │   ├── globals.css                       # Tailwind + CSS variables + animations
│   │   ├── not-found.tsx                     # Global 404 error page
│   │   ├── global-error.tsx                  # Root error boundary
│   │   ├── manifest.ts                       # PWA web app manifest
│   │   ├── robots.ts                         # SEO robots.txt
│   │   ├── sitemap.ts                        # SEO sitemap
│   │   ├── (auth)/                           # Auth pages (no sidebar)
│   │   │   ├── layout.tsx
│   │   │   ├── error.tsx                     # Auth error boundary
│   │   │   ├── login/page.tsx
│   │   │   ├── signup/page.tsx
│   │   │   ├── forgot-password/page.tsx
│   │   │   ├── reset-password/page.tsx
│   │   │   ├── onboarding/page.tsx           # Organization setup wizard
│   │   │   ├── verify-mfa/page.tsx           # MFA challenge page
│   │   │   └── invite/[token]/page.tsx       # Accept team invitation
│   │   ├── (marketing)/                      # Public marketing pages
│   │   │   ├── terms/page.tsx                # Terms of Service
│   │   │   ├── privacy/page.tsx              # Privacy Policy
│   │   │   └── security/page.tsx             # Security practices
│   │   ├── auth/callback/route.ts            # Supabase auth callback
│   │   ├── (dashboard)/                      # Authenticated pages (with sidebar)
│   │   │   ├── layout.tsx                    # Sidebar + topbar + banners + help button
│   │   │   ├── error.tsx                     # Dashboard error boundary
│   │   │   ├── dashboard/
│   │   │   │   ├── page.tsx                  # Dashboard with realtime refresh
│   │   │   │   └── loading.tsx               # Dashboard skeleton
│   │   │   ├── leads/
│   │   │   │   ├── page.tsx                  # Lead list with realtime refresh
│   │   │   │   ├── loading.tsx               # Leads skeleton
│   │   │   │   └── ...                       # Kanban, detail, import, new
│   │   │   ├── properties/
│   │   │   │   ├── page.tsx
│   │   │   │   └── loading.tsx               # Properties skeleton
│   │   │   ├── agents/
│   │   │   │   ├── page.tsx
│   │   │   │   └── loading.tsx               # Agents skeleton
│   │   │   ├── commissions/
│   │   │   │   ├── page.tsx
│   │   │   │   └── loading.tsx               # Commissions skeleton
│   │   │   ├── activity/page.tsx             # Unified activity feed
│   │   │   ├── notifications/page.tsx        # Notification center
│   │   │   ├── calendar/page.tsx
│   │   │   ├── messages/page.tsx
│   │   │   ├── documents/page.tsx
│   │   │   ├── reports/page.tsx
│   │   │   └── settings/page.tsx
│   │   └── api/                              # API routes
│   │       ├── health/route.ts               # Public health check endpoint
│   │       ├── leads/                        # CRUD + assign + import
│   │       ├── agents/                       # CRUD
│   │       ├── properties/                   # CRUD
│   │       ├── documents/                    # Upload + delete
│   │       ├── commissions/                  # CRUD
│   │       ├── reminders/                    # CRUD
│   │       ├── messages/                     # Send + templates
│   │       ├── reports/                      # Export + summary
│   │       ├── dashboard/stats/              # Dashboard aggregation
│   │       ├── notifications/                # Trigger, list, read
│   │       ├── organizations/                # CRUD + members + transfer + usage + logo + slug
│   │       ├── invitations/                  # Create + accept invitation
│   │       ├── billing/                      # Razorpay subscriptions + webhook + portal + invoices
│   │       ├── account/                      # GDPR: data export + account deletion
│   │       └── super-admin/                  # Stats, orgs, users, impersonate
│   ├── components/
│   │   ├── ui/                               # 22 shadcn/ui primitives
│   │   ├── layout/                           # Sidebar, topbar (with notification bell), mobile-nav
│   │   ├── shared/                           # data-table, page-header, empty-state, command-palette,
│   │   │                                     #   keyboard-shortcuts-dialog, cookie-consent, help-button,
│   │   │                                     #   trial-banner, payment-failed-banner, trial-expired-modal,
│   │   │                                     #   email-verification-banner, realtime-refresh,
│   │   │                                     #   dashboard-client-features
│   │   ├── auth/                             # Login/signup/forgot/reset forms
│   │   ├── marketing/                        # Landing page sections (hero, features, pricing, etc.)
│   │   ├── leads/                            # Lead components + import + score badge + duplicate warning
│   │   │                                     #   + lead-metadata-section
│   │   ├── kanban/                           # Board, column, card
│   │   ├── agents/                           # Form, card, list
│   │   ├── assignments/                      # Assignment table
│   │   ├── dashboard/                        # Chart components
│   │   ├── properties/                       # Form, list, detail
│   │   ├── documents/                        # Document list + upload
│   │   ├── commissions/                      # Dashboard + form
│   │   ├── calendar/                         # Calendar view
│   │   ├── messages/                         # Message center
│   │   ├── reports/                          # Reports dashboard
│   │   ├── activity/                         # Activity feed + feed item components
│   │   └── settings/                         # Settings form, billing, org, branding, team,
│   │                                         #   two-factor-settings, invoice-history, account-danger-zone
│   ├── hooks/                                # use-user, use-realtime, use-debounce, use-csrf-token,
│   │                                         #   use-keyboard-shortcuts
│   ├── lib/
│   │   ├── supabase/                         # client, server, admin, middleware
│   │   ├── types/                            # TypeScript interfaces
│   │   ├── validations/                      # 8 Zod schema files
│   │   ├── helpers/                          # api-auth, plan-limits, sanitize, rate-limit,
│   │   │                                     #   with-rate-limit, csrf, mfa-check, lead-scoring,
│   │   │                                     #   duplicate-detection, org, tenant, branding
│   │   ├── razorpay/                         # Razorpay client
│   │   ├── error-reporting.ts                # Structured error reporting (Sentry-ready)
│   │   ├── constants.ts                      # Pipeline stages, sources, property types
│   │   └── utils.ts                          # cn(), formatCurrency(), formatDate()
│   ├── test/                                 # Test infrastructure
│   │   ├── setup.ts                          # Global mocks
│   │   └── fixtures.ts                       # Fake data + mock factories
│   ├── providers/                            # Theme + toaster + organization providers
│   └── middleware.ts                         # Auth guard + tenant resolution + CSRF + MFA enforcement
├── Dockerfile                                # Multi-stage production Docker build
├── docker-compose.yml                        # Docker Compose for local deployment
├── .dockerignore                             # Docker build exclusions
├── sentry.client.config.ts                   # Sentry client-side init
├── sentry.server.config.ts                   # Sentry server-side init
├── playwright.config.ts                      # Playwright E2E test config
├── .env.local.example                        # Environment template
├── vitest.config.ts                          # Unit test configuration
├── package.json
├── tailwind.config.ts
├── tsconfig.json
└── next.config.ts                            # Next.js config (standalone output)
```

---

## 16. Database Schema

### Tables Overview (17 tables)

```
organizations ──── organization_members ──── profiles ─── 1:1 ─── agents
      │                                        │                     │
      ├── subscriptions ── subscription_plans   │                    ├── lead_assignments
      │                                        │                    ├── commissions
      ├── organization_invitations             │                    ├── follow_up_reminders
      │                                        │                    └── messages
      │                                        │
      │                                        ├── leads ──── lead_stage_history
      │                                        │     │
      │                                        │     ├── lead_assignments
      │                                        │     ├── follow_up_reminders
      │                                        │     ├── commissions
      │                                        │     ├── documents
      │                                        │     └── messages
      │                                        │
      │                                        ├── properties ──── documents
      │                                        │
      │                                        ├── documents
      │                                        ├── notification_log
      │                                        └── message_templates
```

### Key Tables

| Table | Purpose | Key Fields |
|-------|---------|-----------|
| `organizations` | Tenant container | name, slug, owner_id, logo_url, is_active |
| `organization_members` | User-org mapping | organization_id, profile_id, role, is_active |
| `organization_invitations` | Team invite links | email, role, token, expires_at |
| `subscription_plans` | Plan definitions | name, slug, price_monthly, max_agents, max_leads, max_storage_mb |
| `subscriptions` | Org subscriptions | plan_id, status, billing_cycle, razorpay_subscription_id |
| `profiles` | User accounts | email, full_name, role, phone, organization_id |
| `agents` | Agent config | profile_id, specializations[], areas_covered[], max_active_leads, is_available |
| `leads` | Lead records | name, phone, email, source, property_type, budget, stage, assigned_agent_id, metadata (JSONB) |
| `properties` | Property listings | title, address, city, property_type, listing_type, price, bedrooms, status |
| `documents` | File attachments | name, file_url, category, lead_id, property_id |
| `commissions` | Deal commissions | lead_id, agent_id, deal_value, commission_rate, commission_amount, status |
| `messages` | Communication log | lead_id, channel, direction, content, status |
| `message_templates` | Message templates | name, channel, content, variables[] |
| `follow_up_reminders` | Scheduled reminders | lead_id, agent_id, reminder_date, reminder_type, is_completed |
| `lead_assignments` | Assignment history | lead_id, agent_id, assignment_type (auto/manual), is_active |
| `lead_stage_history` | Stage change audit | lead_id, from_stage, to_stage, changed_by |
| `notification_log` | Notification log | recipient_id, type, title, message, is_read |

### Lead Pipeline Stages

```
New → Contacted → Site Visit Scheduled → Site Visit Done → Negotiation → Booking → Converted
                                                                                         ↓
                                                                              Lost (from any stage)
```

### Row Level Security (RLS)

All tables have RLS enabled with organization-scoped policies:
- **Super Admin**: Full access across all organizations
- **Owner/Admin**: Full read/write access within their organization
- **Agents**: Can only see/edit their assigned leads and related data within their organization
- **Properties**: Agents can view all in their org, but only edit their own listings
- **Documents**: Agents can view documents for their leads, upload new ones, delete their own

### Key Database Functions

| Function | Purpose |
|----------|---------|
| `handle_new_user()` | Auto-creates a `profiles` row when a user signs up via Supabase Auth |
| `track_lead_stage_change()` | Auto-records stage transitions in `lead_stage_history` |
| `assign_lead_round_robin(lead_id)` | Assigns lead to the agent with the oldest `last_assigned_at` who is under capacity. Uses `FOR UPDATE SKIP LOCKED` for concurrency safety |
| `reassign_lead(lead_id, new_agent_id, assigned_by)` | Manually reassigns a lead with full history tracking |

---

## 17. API Reference

### Authentication

All API routes (except health check and marketing pages) require authentication via Supabase session cookies. The `authenticateAndGetOrg()` helper verifies the user, loads their profile, and resolves their organization membership.

All API routes are protected by rate limiting:
- **GET** endpoints: 60 requests/minute
- **POST/PATCH/DELETE** endpoints: 20 requests/minute
- **Sensitive** endpoints (billing, transfer, impersonate): 10 requests/minute
- **Bulk** endpoints (import, export): 5 requests/minute

All mutating requests (POST/PATCH/PUT/DELETE) require a valid CSRF token via the `x-csrf-token` header matching the `csrf-token` cookie.

### Health Check

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | `/api/health` | None | Returns `{status, timestamp, version, uptime}` |

### Organizations

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | `/api/organizations` | All | List user's organizations |
| POST | `/api/organizations` | All | Create organization (+ membership + free subscription) |
| GET | `/api/organizations/[id]` | Member | Get organization details |
| PATCH | `/api/organizations/[id]` | Owner | Update organization (name, slug, branding) |
| DELETE | `/api/organizations/[id]` | Owner | Delete organization |
| GET | `/api/organizations/[id]/members` | Member | List organization members |
| POST | `/api/organizations/[id]/transfer` | Owner | Transfer ownership |
| GET | `/api/organizations/[id]/usage` | Owner/Admin | Get plan usage stats |
| POST | `/api/organizations/[id]/logo` | Owner/Admin | Upload organization logo |
| GET | `/api/organizations/check-slug` | All | Check slug availability |

### Invitations

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | `/api/invitations` | Member | List pending invitations |
| POST | `/api/invitations` | Owner/Admin | Send team invitation |
| GET | `/api/invitations/[token]` | All | Get invitation details |
| POST | `/api/invitations/[token]` | Authenticated | Accept invitation |

### Billing

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/api/billing/create-subscription` | Owner | Create Razorpay subscription |
| POST | `/api/billing/change-plan` | Owner | Change subscription plan |
| GET | `/api/billing/portal` | All | Get subscription details |
| POST | `/api/billing/portal` | Owner/Admin | Cancel or resume subscription |
| GET | `/api/billing/invoices` | All | Get invoice history from Razorpay |
| POST | `/api/billing/webhook` | Razorpay | Handle payment webhook events |

### Leads

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | `/api/leads` | All | List leads (paginated, filtered by stage/source/type/search) |
| POST | `/api/leads` | All | Create lead (plan limit check + auto round-robin) |
| GET | `/api/leads/[id]` | All | Get lead with stage history and assignments |
| PATCH | `/api/leads/[id]` | All | Update lead (including metadata JSONB field) |
| DELETE | `/api/leads/[id]` | Owner/Admin | Delete lead |
| POST | `/api/leads/assign` | Owner/Admin | Manually reassign a lead |
| POST | `/api/leads/import` | Owner/Admin | Bulk import leads from CSV data |

### Agents

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | `/api/agents` | All | List agents with profiles |
| POST | `/api/agents` | Owner/Admin | Create agent (plan limit check + creates auth user) |
| GET | `/api/agents/[id]` | All | Get agent with recent leads |
| PATCH | `/api/agents/[id]` | Owner/Admin | Update agent |

### Properties

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | `/api/properties` | All | List properties (filtered, paginated, price range) |
| POST | `/api/properties` | All | Create property listing |
| GET | `/api/properties/[id]` | All | Get property details |
| PATCH | `/api/properties/[id]` | All | Update property |
| DELETE | `/api/properties/[id]` | Owner/Admin | Delete property |

### Documents

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | `/api/documents` | All | List documents (filtered by lead_id/property_id) |
| POST | `/api/documents` | All | Upload document (multipart form data) |
| DELETE | `/api/documents/[id]` | Owner/Admin | Delete document |

### Commissions

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | `/api/commissions` | All | List commissions with summary stats |
| POST | `/api/commissions` | Owner/Admin | Create commission record |
| PATCH | `/api/commissions/[id]` | Owner/Admin | Update commission (approve/pay/cancel) |
| DELETE | `/api/commissions/[id]` | Owner/Admin | Delete commission |

### Messages

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | `/api/messages` | All | List messages (filtered by lead_id/channel) |
| POST | `/api/messages` | All | Send/log a message |
| GET | `/api/messages/templates` | All | List active templates |
| POST | `/api/messages/templates` | Owner/Admin | Create message template |

### Reminders

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | `/api/reminders` | All | List reminders (filtered by month/year/status) |
| POST | `/api/reminders` | All | Create reminder |
| PATCH | `/api/reminders/[id]` | All | Update reminder (toggle completion) |
| DELETE | `/api/reminders/[id]` | All | Delete reminder |

### Reports

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | `/api/reports/summary` | Owner/Admin | Get analytics summary (by period) |
| GET | `/api/reports/export` | All | Export leads as CSV (with filters) |

### Dashboard

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | `/api/dashboard/stats` | All | Dashboard statistics |

### Notifications

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/api/notifications` | All | Trigger email notification |
| GET | `/api/notifications/list` | All | List notifications (supports `?unread_only=true`) |
| PATCH | `/api/notifications/read` | All | Mark notifications as read |

### Account (GDPR)

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | `/api/account/export` | Authenticated | Export all personal data as JSON download |
| DELETE | `/api/account/delete` | Authenticated | Soft-delete account with PII anonymization |

### Super Admin

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | `/api/super-admin/stats` | Super Admin | Platform-wide statistics (MRR, plan distribution) |
| GET | `/api/super-admin/organizations` | Super Admin | List all organizations (with filters) |
| PATCH | `/api/super-admin/organizations` | Super Admin | Activate/deactivate org, change plan |
| GET | `/api/super-admin/organizations/[id]` | Super Admin | Get organization details |
| PATCH | `/api/super-admin/organizations/[id]` | Super Admin | Update organization |
| DELETE | `/api/super-admin/organizations/[id]` | Super Admin | Soft-delete organization |
| GET | `/api/super-admin/users` | Super Admin | List all users |
| POST | `/api/super-admin/impersonate` | Super Admin | Impersonate user |
| DELETE | `/api/super-admin/impersonate` | Super Admin | Stop impersonation |

---

## 18. Security

BrokerHub implements multiple layers of security:

### Authentication & Authorization
- **Supabase Auth** with secure session cookies
- **Row Level Security (RLS)** at the database level — all queries are scoped to the user's organization
- **Role-based access control**: Super Admin, Owner, Admin, Agent
- **Two-Factor Authentication (2FA)**: TOTP-based via Supabase MFA API
- **MFA enforcement**: Middleware redirects to `/verify-mfa` if user has 2FA enrolled but hasn't verified this session

### API Security
- **Rate limiting** on all API endpoints (60/20/10/5 requests per minute based on endpoint sensitivity)
- **CSRF protection**: Double-submit cookie pattern on all mutating requests. The middleware generates a `csrf-token` cookie; clients must send the token in the `x-csrf-token` header. Webhook route is exempt (uses HMAC verification)
- **Input validation**: All inputs validated with Zod schemas
- **Input sanitization**: SQL injection and XSS prevention via `sanitizeSearchInput()`

### Data Protection
- **TLS encryption** in transit (Supabase/cloud enforced)
- **AES-256 encryption** at rest (Supabase/AWS)
- **Multi-tenant data isolation**: All queries scoped by `organization_id`
- **GDPR compliance**: Data export and account deletion endpoints
- **Indian IT Act 2000**: Compliance with SPDI rules for sensitive personal data

### Infrastructure
- **Security headers**: CSP, HSTS, X-Frame-Options, X-Content-Type-Options
- **Error boundaries**: Global, dashboard, and auth error pages prevent stack trace exposure
- **Structured error reporting**: Console + optional Sentry integration

---

## 19. Troubleshooting

### Common Issues

**"Failed to fetch" or blank page after login**
- Verify your Supabase URL and anon key in `.env.local`
- Make sure all 20 migration files were run successfully
- Check the browser console for specific error messages

**"Unauthorized" errors**
- Your session may have expired — try logging out and back in
- Verify the `profiles` table has a row for your user with the correct role

**"Invalid CSRF token" (403) on form submissions**
- This means the CSRF cookie was not set or doesn't match the header
- Clear your cookies and reload the page
- Ensure your client code sends the `x-csrf-token` header with mutating requests

**"Too many requests" (429)**
- You've hit the rate limit. Wait for the `Retry-After` period shown in the response header
- Rate limits: GET 60/min, POST/PATCH/DELETE 20/min, sensitive 10/min, bulk 5/min

**Login works but redirects to `/verify-mfa`**
- You have 2FA enabled. Enter the code from your authenticator app
- To disable 2FA: log in, go to Settings > Security, click "Disable 2FA"

**Login works but dashboard shows no data**
- This is normal on a fresh setup — there's no data yet
- Create your first lead via the "Add Lead" button

**Agent can't see any leads**
- Agents only see leads assigned to them (RLS enforced)
- As owner/admin, assign leads to the agent or enable auto round-robin

**Round-robin assignment not working**
- Make sure at least one agent exists with `is_available = true` and `current_lead_count < max_leads`
- Check that migration #9 (functions and triggers) ran successfully

**Document upload fails**
- Make sure you created the `documents` storage bucket (Step 5)
- Verify the storage RLS policies are set up
- Check that storage plan limits haven't been exceeded

**"relation does not exist" database errors**
- Migrations were likely run out of order
- Run them sequentially from 00001 to 00020

**Styles look broken**
- Make sure `npm install` completed without errors
- Try deleting `node_modules` and `.next`, then run `npm install` and `npm run dev` again

**Tests failing**
- Make sure test dependencies are installed: `npm install -D vitest @vitejs/plugin-react`
- Run `npm run test:run` to see detailed error output
- Tests don't need a database or any environment variables — they use mocked Supabase clients

**E2E tests failing**
- Make sure Playwright is installed: `npm install -D playwright @playwright/test && npx playwright install chromium`
- Make sure the dev server is running or let Playwright start it automatically
- Set `TEST_USER_EMAIL` and `TEST_USER_PASSWORD` environment variables

**Plan limit errors when creating leads/agents**
- Check your subscription plan's limits in the Settings page
- Upgrade to a higher plan or contact support

**Docker build fails**
- Make sure all environment variables are set in `.env.local`
- Check that the Node.js version in Dockerfile matches your local version (v18)
- Run `docker-compose up --build` for detailed build output

### Checking Logs

- **Browser Console**: Press F12 > Console tab for frontend errors
- **Server Logs**: Check your terminal where `npm run dev` is running
- **Supabase Logs**: Dashboard > Logs > Edge Functions / Postgres
- **Test Output**: Run `npm run test:run` for full unit test results
- **E2E Report**: Run `npx playwright show-report` after E2E test run
- **Sentry**: Check your Sentry dashboard for error reports (if configured)
- **Docker Logs**: `docker-compose logs -f` for container output

### Resetting the Database

If you need to start fresh:
1. Go to Supabase Dashboard > SQL Editor
2. Run: `DROP SCHEMA public CASCADE; CREATE SCHEMA public;`
3. Re-run all 20 migration files in order
4. Re-create your admin user (Step 7)

> **Warning**: This deletes ALL data permanently.

---

## Quick Start Checklist

- [ ] Node.js v18+ installed
- [ ] `npm install` completed
- [ ] `npm install -D vitest @vitejs/plugin-react` completed
- [ ] `npm install -D playwright @playwright/test` completed (optional)
- [ ] Supabase project created
- [ ] All 20 migrations run in order
- [ ] `documents` storage bucket created with RLS policies
- [ ] `.env.local` configured with Supabase keys + domain config
- [ ] Admin/super_admin user created in Supabase Auth
- [ ] `npm run dev` runs without errors
- [ ] Can log in at http://localhost:3000/login
- [ ] Organization created via onboarding
- [ ] Dashboard loads after login
- [ ] `npm run test:run` — all tests pass
- [ ] `npx tsc --noEmit` — no type errors
- [ ] `npm run lint` — no lint errors
- [ ] Created first agent (optional)
- [ ] Created first lead (optional)
- [ ] Razorpay keys configured (optional, for paid plans)
- [ ] Resend API key configured (optional, for emails)
- [ ] Sentry DSN configured (optional, for error tracking)
- [ ] Docker build works: `docker-compose up --build` (optional)

---

*BrokerHub — Multi-tenant SaaS CRM for Indian property brokers. Built with Next.js 14, Supabase, Shadcn/ui, and Tailwind CSS. Currency: INR (Indian Rupees).*
