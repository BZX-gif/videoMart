# Deployment status and plan

## Current

- Supabase project: `klyvora-videomart` (`iwzlsvwzkheohxzmdlgj`), `ap-south-1`, free plan selected. Twelve database migrations are applied: foundation, security hardening, public listing projection, transaction input guard, moderation-state and evidence-review guards, operator bootstrap support, submission null guard, fulfillment integrity, private-locator protection, reconciliation guards and available-licence projection. No credentials are stored in Git.
- Local live preview runs via `npm run dev` on `0.0.0.0:3000` and uses the local ignored `.env.local`. The dev preview is not a production URL.
- The Vercel project remains under its existing infrastructure slug, `klyvora-marketplace` (`prj_8q5IiA8EcldYG0vxwOH4cTxvAwSo`). The live Vercel check on 2026-12-14 reported a READY production-target deployment on `main` at rebrand commit `f83020df3b18231d4775777b9e6bedc5491553b6`; the earlier note that production still reflected `19841b6` is stale. The project/alias and Supabase Auth Site URL still use the legacy `klyvora-marketplace` hostname; no custom domain was purchased or added. The READY VYDEORA branch preview is access-protected and available at [this preview URL](https://klyvora-marketplace-79vbh49hd-ac4810199-3638s-projects.vercel.app), not evidence of a verified public launch. No paid service is enabled.

## Live verification snapshot — 2026-12-14

- Supabase reported Auth, database, REST and Storage as `ACTIVE_HEALTHY`; all twelve listed migrations match the current migration set. A read-only database check returned 20 public tables with RLS enabled, zero rows in `public.users` (therefore zero active admins), zero approved listings and zero purchases. This confirms the project is empty, not that its end-to-end policies have been manually tested.
- Auth currently has signups enabled, requires email confirmation, and has no external OAuth providers enabled. Its Site URL is `https://klyvora-marketplace.vercel.app`; the redirect allow-list contains that host, one older Vercel deployment host, and localhost. The settings were observed, but no real signup/confirmation/password-reset/redirect flow has been completed. Review the canonical brand/domain choice and then verify each redirect flow before launch.
- The reported password minimum is six characters. Review and strengthen the password policy and remaining Auth security controls as part of the launch security review.
- Operator/admin access, approved real inventory, legal/policy approval and the manual seller-to-buyer pilot are all still outstanding; the evidence above is not a launch sign-off.

## Required before a deployment can be treated as production-ready

1. Create/configure a separate Vercel project and set `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY` (publishable key only), `NEXT_PUBLIC_BRAND_NAME`, and `NEXT_PUBLIC_SITE_URL` for Development/Preview/Production as appropriate.
2. Ensure a successful build from the active branch and keep `NEXT_PUBLIC_SITE_URL`, the Supabase Auth Site URL and the exact email confirmation redirect allow-list aligned. Sign-up confirmation links use the configured canonical site URL rather than a deployment-specific preview origin; avoid broad wildcard allow-lists.
3. Provision a verified active administrator account and test moderation, manual fulfillment, copyright handling and delivery procedures end-to-end.
4. Complete legal, tax, privacy, support response, refund/dispute and manual payment reviews before taking money.
5. Verify deployment logs, security headers, Supabase RLS behavior and a real seller-to-buyer walkthrough without fabricated inventory.

No production URL is listed until those steps produce an actually verified deployment. Vercel/Supabase free tiers have quotas and may pause or change; monitor current provider limits. Costs are expected to be $0 only while remaining inside free-tier limits and without paid domains, storage or email services.
