# KLYVORA

A creator-to-creator licensing marketplace, beginning with original Free Fire gaming content. KLYVORA is a provisional, swappable brand; the product is independent and is not affiliated with Garena, Free Fire, YouTube or Google.

## Current status

This repository now contains a responsive Next.js marketplace foundation, a Supabase schema and RLS policies, public discovery/search, authentication screens, seller and buyer workspaces, admin review tools, purchase inquiries, manual transaction/licence records, rights reporting, and contact forms. No sample users, creator inventory, purchases, testimonials or earnings are seeded.

The dedicated Supabase project is `iwzlsvwzkheohxzmdlgj` in `ap-south-1`. Twelve database migrations are applied: foundation, security hardening, public listing projection, transaction input guard, moderation-state and evidence-review guards, operator bootstrap support, submission null guard, fulfillment integrity, private-locator protection, reconciliation guards and available-licence projection. The separate Vercel project has a READY, access-protected preview for commit `3e84251`; it includes the current source, but is not a public production launch. A previous production-target deployment is based on older commit `ad2a224` and must not be treated as current. Public launch still requires an operator/admin account, confirmed auth redirect behavior, policy/legal review and a verified manual pilot walkthrough. No production URL is claimed here.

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
