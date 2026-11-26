# CodeAssess — Frontend

Next.js frontend for **CodeAssess**, a developer assessment platform (B7A7, idea #4). Companies build timed assessments from a problem bank (MCQ, written, coding), pay with Stripe to publish them, invite candidates, grade the answers and release results. Candidates take the timed exam, which saves answers as they type. Admins moderate assessments and manage users and payments.

```text
Project Name            : CodeAssess — Developer Assessment & Coding Platform
Backend Repo            : https://github.com/TahsanX/Assignment6
Frontend Repo           : https://github.com/TahsanX/Assignment7
Live Backend URL        : https://codeassess-backend.vercel.app
Live Frontend URL       : https://codeassess-frontend.vercel.app
API Documentation       : https://github.com/TahsanX/Assignment6#api-reference (Postman: postman/collection.json)
Demo Video              : <fill>
Demo Admin Email        : admin@codeassess.dev
Demo Admin Password     : Admin#CodeAssess2026
```

## Demo accounts

The login page has a one-click demo button for each role. The credentials stay on the server and are sent from a server action.

| Role | Email | Password |
|---|---|---|
| Admin | admin@codeassess.dev | Admin#CodeAssess2026 |
| Company | hiring@northwind-labs.dev | CodeAssess#2026 |
| Candidate | nusrat.jahan@example.com | CodeAssess#2026 |

Stripe test card: `4242 4242 4242 4242`, any future expiry date, any CVC.

## Tech stack

Next.js 16 (App Router, Turbopack, Cache Components) · React 19 · TypeScript (strict, no `any`) · Tailwind CSS v4 · shadcn/ui (Base UI) · TanStack Query 5 · Zustand · React Hook Form + Zod · Recharts · Sonner · next-themes.

## Features

**Public pages:** home (live platform stats), about, features, pricing (with a cost calculator), FAQ, contact, login, register, a custom 404 page and error pages.

**Admin:** overview with charts, user management (change role, suspend or reactivate), assessment moderation, all payments, and the audit log.

**Company:**
- overview dashboard
- problem bank (create, edit, filter, search)
- a **4-step wizard** to create an assessment (details → rules → problems → review)
- assessment detail page: publish, pay with Stripe, close, archive, invitations, submissions
- grading screen, report with leaderboard and CSV export
- billing
- profile with **logo upload** (progress bar and preview)

**Candidate:**
- overview
- invitations (accept by token)
- the **timed exam**: server-side deadline, answers save automatically as you type, tab switches and copy/paste are logged, auto-submits at zero
- attempt history, results with a per-question breakdown
- profile with **resume upload**

**Shared:** notifications (mark as read updates instantly), light and dark mode, mobile layout with a slide-out menu.

## Assignment requirements: where to find them

| Requirement | Where |
|---|---|
| App Router: layout, loading, error, not-found | `src/app/**/layout.tsx`, `loading.tsx` on every dashboard route, `(dashboard)/error.tsx`, `global-error.tsx`, `not-found.tsx` |
| Server vs Client components | Marketing pages are Server Components; home stats are fetched with `"use cache"` (`lib/public-data.ts`); the dashboard layout reads the session on the server inside Suspense; interactive screens are Client Components using TanStack Query |
| Route protection and role-based UI | `src/proxy.ts` (Next 16's name for middleware) protects pages by role and redirects wrong roles with `?denied=1`; the sidebar menu differs per role (`components/layout/nav-config.ts`); the backend also checks the role on every request |
| Auth | httpOnly cookies set by server actions (`app/actions/auth.ts`); `app/api/proxy/[...path]` adds the Bearer token, so the token never reaches browser JavaScript |
| State management | TanStack Query for server data (`hooks/queries.ts`, with instant updates on mark-as-read and user changes); Zustand for UI and session state (`store/session.ts`) |
| Forms | React Hook Form + Zod (`lib/schemas.ts`): login, register, problem, wizard (each step validated), invite, grading, profile, contact |
| Filters, sort, search and page number in the URL | `hooks/use-url-state.ts`, used by every list |
| Loading, empty and error states | Skeletons (`components/shared/skeletons.tsx`), `EmptyState`, error boundaries, toasts |
| Stripe | Start → Stripe Checkout → `/payment/success` (checked on the server) and `/payment/cancel` |
| File upload | `components/shared/file-upload.tsx`: upload with progress bar, preview, type and size checks |
| Images and SEO | `next/image`, per-page `metadata`, Open Graph tags, a title template |
| Charts | Recharts, loaded only when needed, each with a screen-reader table |

## Project structure

```
src/
  app/
    (public)/        marketing pages
    (auth)/          login, register
    (dashboard)/     admin/, company/, candidate/, notifications, invitations/accept, payment/{success,cancel}
    actions/         server actions (auth)
    api/proxy/       route handler that forwards requests to the backend API
  components/        ui (shadcn), shared, layout, charts, admin, company, candidate, payment, marketing
  hooks/             queries, use-url-state, use-debounce, use-countdown, use-start-attempt
  lib/               api client, session, types, schemas, format
  store/             Zustand
  proxy.ts           route protection
```

## Run locally

```bash
npm install
cp .env.example .env.local   # set BACKEND_URL
npm run dev                  # http://localhost:3000
```

| Variable | Purpose |
|---|---|
| `BACKEND_URL` | CodeAssess API base, e.g. `https://codeassess-backend.vercel.app` (read on the server only) |
| `NEXT_PUBLIC_SITE_URL` | Public URL of this frontend, used for metadata |

For Stripe to return to this app, the backend's `CLIENT_URL` must be set to this frontend's URL.

Scripts: `npm run dev` · `npm run build` · `npm run start` · `npm run lint`.

## Testing

Before submission I ran 151 automated checks against the API and this frontend. They cover:
- page loads, logins and role-based access
- invalid and out-of-range input
- security probes (script and SQL injection, forged cookies, rate limits)
- the full company → candidate workflow

All checks pass except one performance target: the problem list is slower than the 1.5 s goal when run locally. The live deployment passed a login → dashboard → API check for all three roles. Not yet tested: clicking through in a real browser, a full Stripe card payment, and testing on phones and tablets.
