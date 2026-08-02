# SubTracker (web)

Web port of the SubTracker iOS app (SwiftUI/SwiftData → React + Supabase). See
`PLAN.md` in the sibling `SubTracker/` repo for the full spec this was built from.

## Stack

Vite + React 18 + TypeScript (strict) · Tailwind CSS v3 · Supabase (Postgres +
Auth + RLS) · TanStack Query · react-router-dom (HashRouter) · Vitest ·
GitHub Actions → GitHub Pages.

## Local setup

```bash
npm install
cp .env.example .env.local   # fill in your Supabase project URL + anon key
npm run dev
```

## Scripts

| Script | Does |
|---|---|
| `npm run dev` | Local dev server |
| `npm run build` | Production build → `dist/` |
| `npm run preview` | Preview the production build locally |
| `npm run typecheck` | `tsc --noEmit` — must pass before deploy |
| `npm run test` | Vitest watch mode |
| `npm run test:run` | Vitest single run — must pass before deploy |

## Things you (the human) need to do — this app can't do these for you

1. **Create a Supabase project** at supabase.com/dashboard, region **Singapore**.
2. Copy the **Project URL** and **anon key** (Settings → API) into `.env.local`.
3. Open the SQL Editor and run `supabase/schema.sql` once, in full.
4. Confirm every table shows "RLS enabled" with **4 policies** (Table Editor).
5. Authentication → URL Configuration → add redirect URLs:
   - `http://localhost:5173/`
   - `https://qf6rrqnymb-dev.github.io/`
6. Authentication → Providers → enable **Email**, and turn **off** "Confirm email"
   so magic links work without a confirmation round-trip.
7. (Recommended) Set up custom SMTP — Supabase's default SMTP has a very low
   rate limit and will block you if you test the login flow often.
8. Create the GitHub repo `qf6rrqnymb-dev.github.io` (public, user page) and
   push this repo to it.
9. Settings → Pages → Source = **GitHub Actions** (not "Deploy from branch").
10. Settings → Secrets and variables → Actions → add `VITE_SUPABASE_URL` and
    `VITE_SUPABASE_ANON_KEY`.
11. Replace the placeholder PWA icons in `public/icons/` with real artwork
    whenever convenient.
12. Test the magic link login end to end with a real inbox, both locally and
    in production.
13. Test Row Level Security with **two separate accounts** — confirm user A
    never sees user B's rows. Do not skip this before relying on the deployed
    app with real data.

## Notes on intentional deviations from the iOS app

- `periodMonthsAgo` (in `src/lib/budgetPeriod.ts`) fixes a real bug in the iOS
  `BudgetPeriod.period(monthsAgo:)` (it subtracted months from an
  already-clamped date, dropping the 29th–31st of some months). See the
  comment in that file for the full explanation and the matching unit tests.
- Budget low-balance warnings (`src/lib/notifications.ts`, phase 2 — not wired
  to a transport yet) use `effectiveCashLimit` instead of the raw
  `cashMonthlyLimit` the iOS code used, so the number matches what the ring
  actually displays.
