# VYDEORA

A creator-to-creator licensing marketplace, beginning with original Free Fire gaming content. VYDEORA is an independent brand and is not affiliated with Garena, Free Fire, YouTube or Google.

## Current status

This repository now contains a responsive Next.js marketplace foundation, a Supabase schema and RLS policies, public discovery/search, authentication screens, seller and buyer workspaces, admin review tools, purchase inquiries, manual transaction/licence records, rights reporting, and contact forms. No sample users, creator inventory, purchases, testimonials or earnings are seeded.

VYDEORA runs against Supabase project `iwzlsvwzkheohxzmdlgj` in `ap-south-1`; the Supabase dashboard project label is now `vydeora-marketplace`. Auth, database, REST and Storage reported healthy on 2026-12-14. The local migration filenames now match all 14 recorded remote migration versions. Two recent live migrations changed new licence-certificate identifiers to a VYDEORA prefix and revoked direct PostgREST mutations of `public.users`; both were verified in the database. Vercel's latest production deployment is READY on main commit `78e79b2`; `NEXT_PUBLIC_BRAND_NAME=VYDEORA` is set for all Vercel environments. The Vercel project label is now `vydeora-marketplace`; its managed host still uses the legacy `klyvora-marketplace.vercel.app` alias. The operator authorized retaining that origin temporarily, so `NEXT_PUBLIC_SITE_URL` and Supabase Auth Site URL remain there until a canonical VYDEORA domain is selected. Auth now permits exact production and localhost `/auth/callback` paths; exact `/login` paths remain temporarily for confirmation links from the currently deployed build. Email confirmation remains required. The operator’s signup and email confirmation are verified in Supabase: 2 Auth users and 2 profiles exist, including one confirmed operator with a matching profile ID, active admin role and bootstrap audit record. Login/logout, password reset, session persistence and the seller/buyer pilot have not yet been walked through. There are still zero approved listings and purchases. Launch readiness is not claimed; see [`docs/launch-readiness-report.md`](docs/launch-readiness-report.md).

## Local development

1. Use Node.js 22+.
2. Copy `.env.example` to `.env.local` and add the project's **publishable** Supabase key. Do not place a service-role/secret key in the browser or repository.
3. `npm ci`
4. `npm run dev`

Commands: `npm run lint`, `npm run typecheck`, `npm test`, `npm run build`.

## Product notes

- Original video binaries remain in seller-controlled storage. Only metadata and private source references are stored in Postgres.
- Pilot delivery is coordinated manually; the platform does not host video files or issue protected/DRM downloads.
- No automatic payment collection or seller payout is enabled. An administrator records a transaction only after independent payment verification.
- The 85/15 seller/marketplace split is provisional and implemented as a ledger estimate, not a commercial promise.
- Public inventory intentionally remains empty until real owners submit and admins approve listings.

See [`docs/architecture.md`](docs/architecture.md), [`docs/pilot-runbook.md`](docs/pilot-runbook.md), [`docs/deployment.md`](docs/deployment.md), and [`docs/security-review.md`](docs/security-review.md).
