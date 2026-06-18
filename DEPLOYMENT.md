# Deploying EPN Lead Finder

Two pieces: a **Supabase** backend (database + auth) and the **Next.js frontend**
on **Vercel**.

---

## 1. Supabase backend

1. In the [Supabase dashboard](https://supabase.com/dashboard), create a new
   project named **EPN Lead Finder** (region `us-west-1` recommended to match
   your other projects). Save the database password.
2. Apply the schema: open **SQL Editor** and run the full contents of
   [`supabase/schema.sql`](supabase/schema.sql). This creates all tables,
   indexes, triggers, and Row-Level Security policies.
   - _(If you gave the project ref to the assistant, this was applied for you
     automatically via the Supabase tools.)_
3. (Optional) Sign up once in the deployed app, then run
   [`supabase/seed.sql`](supabase/seed.sql) to load sample leads.
4. **Auth → URL Configuration**: set **Site URL** to your Vercel URL and add
   `https://YOUR-APP.vercel.app/auth/callback` to **Redirect URLs**.
   - To skip email confirmation while testing, disable **Confirm email** under
     **Auth → Providers → Email**.
5. Collect these from **Project Settings → API**:
   - Project URL
   - `anon` public key

---

## 2. Vercel frontend

1. Go to [vercel.com/new](https://vercel.com/new) and **import the GitHub repo**
   `mwilson3208-cpu/BusinessIntel`.
2. Framework preset auto-detects **Next.js**. No build overrides needed
   (`next build`).
3. Under **Environment Variables**, add:

   | Name | Value | Notes |
   |------|-------|-------|
   | `NEXT_PUBLIC_SUPABASE_URL` | your Supabase Project URL | Public |
   | `NEXT_PUBLIC_SUPABASE_ANON_KEY` | your Supabase anon key | Public |
   | `NEXT_PUBLIC_SITE_URL` | `https://YOUR-APP.vercel.app` | Public |
   | `SUPABASE_SERVICE_ROLE_KEY` | _(optional)_ service-role key | **Server only** |
   | `GOOGLE_PLACES_API_KEY` | _(optional, later)_ | **Server only** |
   | `YELP_FUSION_API_KEY` | _(optional, later)_ | **Server only** |
   | `PAID_DATA_PROVIDER_API_KEY` | _(optional, later)_ | **Server only** |

4. **Deploy**. After the first deploy, copy the real Vercel URL into both
   `NEXT_PUBLIC_SITE_URL` (Vercel) and the Supabase **Site URL / Redirect URLs**,
   then redeploy so auth callbacks resolve correctly.

> The app runs end-to-end on the built-in **Sample data** source with just the
> three `NEXT_PUBLIC_*` Supabase values. Provider keys can be added later.

---

## 3. Post-deploy smoke test

- [ ] Sign up → lands on the dashboard (profile auto-created by trigger)
- [ ] New Search (Sample data) creates scored leads
- [ ] CSV import previews + imports, skipping duplicates
- [ ] Filters, sort, inline + bulk status updates work
- [ ] Export downloads a CSV
- [ ] A second account cannot see the first account's data (RLS)

---

## Alternative: self-host with Docker

```dockerfile
# Dockerfile
FROM node:20-alpine AS base
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build
EXPOSE 3000
CMD ["npm", "start"]
```

```bash
docker build -t epn-lead-finder .
docker run -p 3000:3000 --env-file .env.local epn-lead-finder
```
