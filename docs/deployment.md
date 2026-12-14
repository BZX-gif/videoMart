# Deployment status and plan

## Current

- Supabase project: `klyvora-videomart` (`iwzlsvwzkheohxzmdlgj`), `ap-south-1`, free plan selected. Twelve database migrations are applied: foundation, security hardening, public listing projection, transaction input guard, moderation-state and evidence-review guards, operator bootstrap support, submission null guard, fulfillment integrity, private-locator protection, reconciliation guards and available-licence projection. No credentials are stored in Git.
- Local live preview runs via `npm run dev` on `0.0.0.0:3000` and uses the local ignored `.env.local`. The dev preview is not a production URL.
- The Vercel project remains under its existing infrastructure slug, `klyvora-marketplace` (`prj_8q5IiA8EcldYG0vxwOH4cTxvAwSo`); the product brand environment value is now `VYDEORA`. It is connected to this GitHub repository with the public Supabase URL/publishable key. The existing Vercel-provided alias remains unchanged; no custom domain was purchased or added. Git-triggered deployments are disabled in the Vercel project settings; deployments must be started explicitly. The current preview deployment (`dpl_3xtuFHAec7ZfDps5SjQDppmRtg8b`, application commit `549cd72`) is READY and access-protected/staged. An older production-target deployment is based on `ad2a224`, so it does not contain subsequent work and is not being claimed as a public or current production launch. No paid service is enabled.

## Required before a deployment can be treated as production-ready

1. Create/configure a separate Vercel project and set `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY` (publishable key only), `NEXT_PUBLIC_BRAND_NAME`, and `NEXT_PUBLIC_SITE_URL` for Development/Preview/Production as appropriate.
2. Ensure a successful build from the active branch and keep `NEXT_PUBLIC_SITE_URL`, the Supabase Auth Site URL and the exact email confirmation redirect allow-list aligned. Sign-up confirmation links use the configured canonical site URL rather than a deployment-specific preview origin; avoid broad wildcard allow-lists.
3. Provision a verified active administrator account and test moderation, manual fulfillment, copyright handling and delivery procedures end-to-end.
4. Complete legal, tax, privacy, support response, refund/dispute and manual payment reviews before taking money.
5. Verify deployment logs, security headers, Supabase RLS behavior and a real seller-to-buyer walkthrough without fabricated inventory.

No production URL is listed until those steps produce an actually verified deployment. Vercel/Supabase free tiers have quotas and may pause or change; monitor current provider limits. Costs are expected to be $0 only while remaining inside free-tier limits and without paid domains, storage or email services.
