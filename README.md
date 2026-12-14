# VYDEORA

A creator-to-creator licensing marketplace, beginning with original Free Fire gaming content. VYDEORA is an independent brand and is not affiliated with Garena, Free Fire, YouTube or Google.

## Current status

This repository now contains a responsive Next.js marketplace foundation, a Supabase schema and RLS policies, public discovery/search, authentication screens, seller and buyer workspaces, admin review tools, purchase inquiries, manual transaction/licence records, rights reporting, and contact forms. No sample users, creator inventory, purchases, testimonials or earnings are seeded.

The dedicated Supabase project is `iwzlsvwzkheohxzmdlgj` in `ap-south-1`; its Auth, database, REST and Storage services were reported healthy on 2026-12-14, and all twelve repository migrations are applied. The Vercel production target is READY on main commit `f83020d` (the VYDEORA rebrand commit), while the Vercel project and configured Auth site URL still use the legacy `klyvora-marketplace` hostname. The current Auth allow-list includes that hostname, an old deployment URL and localhost; signup is enabled and email confirmation is required, but a real sign-up/confirmation/redirect flow has not been walked through. A READY, access-protected branch preview is available at [this preview URL](https://klyvora-marketplace-79vbh49hd-ac4810199-3638s-projects.vercel.app); it is not evidence of a verified public launch. At the time of the live check, the app's `public.users` table had zero records, including zero active admins; there were also zero approved listings and purchases. Public launch still requires an operator/admin account, verified auth redirects, policy/legal review and a real manual pilot walkthrough. No launch-ready claim is made here.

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
