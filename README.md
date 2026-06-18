# EPN Lead Finder

Find better business leads without guesswork. **EPN Lead Finder** helps you
discover, organize, score, and export **publicly available U.S. business leads**
— ethically and legally. Built for entrepreneurs, coaches, consultants, authors,
agency owners, real-estate pros, event organizers, and business-development
teams.

> ⚖️ **Compliance-first by design.** This app does **not** scrape sites against
> their terms, harvest private data, or automate spam. It uses approved APIs,
> user-uploaded CSV data, permitted public directories, and manual enrichment —
> with source attribution and opt-out tracking throughout.

---

## ✨ What was built

A production-ready, fully-typed **Next.js 14 (App Router) + TypeScript +
Tailwind + Supabase** SaaS app.

**Pages**
- Landing page (`/`) with the EPN headline/subheadline/CTA
- Login & signup (`/login`, `/signup`) — Supabase email/password auth
- Dashboard (`/dashboard`) — totals, saved, new-this-week, high-quality,
  status breakdown, recent searches, recently imported, quick actions
- New Search (`/search/new`) — target type, keywords, location, source, min score
- Leads table (`/leads`) — search, filters, sort, bulk select/status/tag/archive/export
- Lead detail (`/leads/[id]`) — profile, contact, source attribution, **score
  explanation**, notes, tags, status history, **outreach generator**, compliance reminder
- Add lead (`/leads/new`) — manual entry
- Saved lists (`/lists`) — create lists, add leads in bulk, export a list
- Import CSV (`/import`) — validate, preview, dedupe, import
- Export center (`/export`) — filtered CSV download
- Settings (`/settings`) — company, default audience/state, export prefs, outreach signature
- Compliance (`/compliance`) — ethical-use guidance (public)

**Core systems**
- **Transparent lead scoring (0–100)** — every point is attributable and shown
  to the user (`src/lib/scoring.ts`)
- **Pluggable data-provider abstraction** — Mock (works with zero keys),
  Google Places, Yelp Fusion, and a future paid-API provider, all returning
  normalized leads (`src/lib/providers/*`)
- **CSV import** with field validation, preview, and duplicate prevention by
  website / email / business-name + city/state (`src/lib/csv.ts`)
- **Outreach note generator** — drafts only; nothing is ever sent automatically
  (`src/lib/outreach.ts`)
- **Activity log** for status history
- **Row-Level Security** so users can only ever access their own data
- Loading / empty / error states, responsive layout, server-side Zod validation,
  sanitized notes

---

## 🧱 Tech stack

| Area        | Choice |
|-------------|--------|
| Framework   | Next.js 14 (App Router, Server Actions, Route Handlers) |
| Language    | TypeScript (strict) |
| Styling     | Tailwind CSS + lightweight shadcn-style UI primitives |
| Auth/DB/Storage | Supabase (PostgreSQL + Auth + RLS) |
| Validation  | Zod (server + client) |
| Forms       | React Hook Form–friendly + native Server-Action forms |
| CSV         | PapaParse |
| Icons       | lucide-react |

---

## 🚀 Setup

### 1. Prerequisites
- Node.js 18.18+ (Node 20/22 recommended)
- A free [Supabase](https://supabase.com) project

### 2. Install
```bash
npm install
```

### 3. Configure environment
```bash
cp .env.example .env.local
```
Fill in your Supabase values (see **Environment variables** below).

### 4. Create the database
In the Supabase dashboard → **SQL Editor**, run the contents of:
```
supabase/schema.sql
```
This creates all tables, indexes, triggers (auto-profile on signup,
`updated_at`), and **Row-Level Security** policies.

> Using the Supabase CLI instead? `supabase db push` after linking your project,
> or paste the file into `supabase db query`.

### 5. (Optional) Seed sample data
1. Start the app and **sign up** once (creates your auth user + profile).
2. In SQL Editor, run `supabase/seed.sql` (it seeds the most recently created
   user with a few clearly-labeled **sample** leads).

### 6. Run
```bash
npm run dev
# http://localhost:3000
```

Useful scripts:
```bash
npm run build      # production build
npm run typecheck  # tsc --noEmit
npm run lint       # next lint
```

---

## 🔐 Environment variables

| Variable | Required | Exposed to browser? | Purpose |
|----------|----------|---------------------|---------|
| `NEXT_PUBLIC_SUPABASE_URL` | ✅ | Yes | Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | ✅ | Yes | Public anon key (RLS-protected) |
| `SUPABASE_SERVICE_ROLE_KEY` | optional | **No — server only** | Trusted server ops (not required for the core app) |
| `NEXT_PUBLIC_SITE_URL` | ✅ | Yes | Base URL for auth redirects |
| `GOOGLE_PLACES_API_KEY` | optional | **No — server only** | Enables the Google Places provider |
| `YELP_FUSION_API_KEY` | optional | **No — server only** | Enables the Yelp Fusion provider |
| `PAID_DATA_PROVIDER_API_KEY` | optional | **No — server only** | Enables a future paid B2B data provider |

> 🔑 **Security:** only `NEXT_PUBLIC_*` values reach the client. Provider/secret
> keys are read server-side only. Never expose them in client components.

If you enabled email confirmations in Supabase, set the **Site URL** and add
`${NEXT_PUBLIC_SITE_URL}/auth/callback` to **Auth → URL Configuration →
Redirect URLs**. To skip confirmation in development, disable “Confirm email”
in Supabase Auth settings.

---

## 📊 Lead scoring (transparent)

Score = sum of earned signals, capped 0–100:

| Signal | Points |
|--------|-------:|
| Has website | +15 |
| Has owner/founder name | +20 |
| Has email | +20 |
| Has phone | +10 |
| Has a social profile | +10 |
| Matches target keyword | +15 |
| Located in target area | +10 |

Badges: **80–100 High Match · 60–79 Good Match · 40–59 Review · 0–39 Low Match**.
The lead detail page shows a line-by-line breakdown of which signals were earned.

---

## 📥 CSV import format

Header (only `business_name` is required):
```
business_name,owner_name,title,website,email,phone,city,state,zip,industry,source_name,source_url,linkedin_url,facebook_url,instagram_url
```
The importer validates fields, previews every row, flags errors, and **skips
duplicates** (by website, email, or business name + city/state) — both within
the file and against leads already in your account. Re-validation happens on the
**server** before anything is written.

---

## 🔌 Data providers & what APIs can be added later

The app ships with a **Mock provider** so the entire workflow runs with **zero
external keys**. Real providers are wired as placeholders behind a common
interface (`src/lib/providers/types.ts`) — add a key and implement the `search()`
method:

| Provider | File | To enable |
|----------|------|-----------|
| Sample data (demo) | `providers/mock.ts` | Works out of the box |
| CSV import | `lib/csv.ts` + `/import` | Works out of the box |
| Manual entry | `/leads/new` | Works out of the box |
| **Google Places** | `providers/google-places.ts` | Set `GOOGLE_PLACES_API_KEY`, implement Text Search + Place Details mapping |
| **Yelp Fusion** | `providers/yelp.ts` | Set `YELP_FUSION_API_KEY`, implement Business Search mapping |
| **Paid B2B API** | `providers/paid-api.ts` | Set `PAID_DATA_PROVIDER_API_KEY` for a compliant vendor (e.g. People Data Labs, Apollo) |

Each placeholder contains a `TODO(real-api)` block describing exactly what to
implement. Only use sources whose terms permit your use case, and always store
`source_name` + `source_url` for attribution.

---

## 🗄️ Database schema

Tables (all owner-scoped via RLS): `profiles`, `lead_searches`, `leads`,
`lead_lists`, `lead_list_items`, `activity_log`. Full DDL + policies live in
[`supabase/schema.sql`](supabase/schema.sql). Lead statuses: New, Saved,
Contacted, Replied, Interested, Not Interested, Customer, Archived, Opted Out.

The typed client uses `src/lib/supabase/database.types.ts`. After applying the
schema you can regenerate it:
```bash
supabase gen types typescript --project-id <ref> --schema public \
  > src/lib/supabase/database.types.ts
```

---

## 🛡️ Security

- **RLS on every table** — `auth.uid()` checks; `lead_list_items` ownership is
  derived from the parent list. Users can only access their own data.
- **Server-side validation** with Zod on every mutation.
- **No secret keys on the client** — only `NEXT_PUBLIC_*` is bundled.
- **Sanitized** user-generated notes/outreach (control chars + angle brackets
  stripped; rendered as text).
- **Opt-out**: marking a lead “Opted Out” sets a permanent flag and excludes it
  from exports by default.

---

## ✅ Manual E2E checklist

Run through these after setup (all pass in a configured environment):

- [ ] Signup creates a user + profile and lands on the dashboard
- [ ] Login works; protected routes redirect when logged out (middleware)
- [ ] Dashboard loads with stats, status breakdown, recent panels
- [ ] New Search (Sample data source) creates scored, de-duplicated leads
- [ ] Mock leads save and appear in the Leads table
- [ ] CSV import validates, previews, blocks duplicates, and imports
- [ ] Lead scoring matches the breakdown on the detail page
- [ ] Filters (search/status/state/industry/score) + sort work
- [ ] Inline + bulk status updates persist
- [ ] Outreach generator drafts a note; copy works; nothing sends
- [ ] Export downloads a CSV (opt-outs excluded by default)
- [ ] A second user cannot see the first user’s data (RLS)
- [ ] Mobile layout (sidebar drawer, responsive tables) works
- [ ] `npm run typecheck` and `npm run build` pass with no errors

---

## 📌 TODO — adding real data APIs

1. Implement `search()` in `providers/google-places.ts` (Places Text Search +
   Details) and `providers/yelp.ts` (Fusion Business Search).
2. Add a compliant paid provider in `providers/paid-api.ts`.
3. Add provider-specific rate-limiting + caching.
4. Optionally add a suppression-list table to centralize opt-outs across imports.
5. Regenerate `database.types.ts` whenever the schema changes.

---

## ⚠️ Legal note

This software is a tool. **You** are responsible for how you collect and use
data. Follow CAN-SPAM, TCPA, GDPR/CCPA, and any laws that apply to you and your
contacts. The Compliance page is guidance, not legal advice.
