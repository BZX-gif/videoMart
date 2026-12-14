# VYDEORA launch-readiness report

**Assessment date:** 2026-12-14
**Checkout:** `arena/30c37dfd-videomart` (based on `78e79b2`)
**Verdict: NOT LAUNCH-READY.** This report separates repository checks from live provider checks and real-user workflows. No user data, listings, sales, emails, refunds, or pilot outcomes were fabricated.

## Completed in this mission

- Updated the Supabase dashboard project label to `vydeora-marketplace` without changing its project ref or API URL. Verified Vercel already has `NEXT_PUBLIC_BRAND_NAME=VYDEORA` for Production, Preview and Development. Updated the visible home-art index to `V / 001`.
- Matched all 14 local migration filenames to the remote applied version/name history. Applied two additive live migrations: new licence certificates default to a `VYDEORA-` identifier (existing certificate rows were not rewritten; zero existed at migration time), and anon/authenticated direct table DML on `public.users` was revoked while authenticated SELECT remains. Read-back confirmed the certificate default and grants.
- Updated Supabase Auth redirect allow-list from broad wildcard origins to exact callback/login paths on the current hosted origin and localhost. Email signup remains enabled, email confirmation remains required, and signup/security protections were not disabled. Exact `/login` entries are temporary compatibility for confirmation links from the currently deployed main build.
- Added a PKCE callback route, safe same-origin `next` handling, sign-up confirmation target, password-reset request/update screens, visible sign-out, expired-link messaging, and redirect safety tests. These changes are in this checkout only and are not deployed.
- Added this evidence report and refreshed deployment/security notes.

## Evidence and phase status

| Phase | Status | Evidence / gap |
|---|---|---|
| 1. Brand migration | **Partial** | Supabase dashboard label and app certificate default now say VYDEORA; Vercel brand env is correct across all targets. The Vercel project label is now `vydeora-marketplace`; the managed origin and `NEXT_PUBLIC_SITE_URL` still use `klyvora-marketplace.vercel.app` under the operator's explicit temporary exception until a canonical controlled VYDEORA domain is selected. The already-applied foundation migration retains its historical filename/comment and old certificate default in source; rewriting applied history would be unsafe. The new migration overrides the live default. |
| 2. Auth | **Code/config prepared; real flow not verified** | Signup confirmation remains required; allowed paths are exact. Current Supabase config reports email enabled and auto-confirm off. The `auth.users` trigger inserts the corresponding profile and maps metadata to buyer/seller only. Live counts were zero for both `auth.users` and `public.users`. No operator-controlled test inbox was supplied, custom SMTP fields were unset, and no real registration, confirmation, login/logout, reset, persistence, redirect, or failure scenario was run. |
| 3. Admin/database | **Schema checks pass; operational test blocked** | Supabase reports Auth/DB/REST/Storage healthy. All 20 public tables have RLS enabled. `public.is_admin()` requires an active admin profile; `handle_new_user()` cannot assign admin from metadata. Before this mission, table grants allowed direct DML in principle; the new migration revoked anon/authenticated DML on `public.users`. The resulting grants query shows authenticated SELECT only (service role retains privileged access). There are zero active admins. No separate JWT-role integration tests or real moderation approve/reject tests were possible. |
| 4. Marketplace pilot | **Not run** | Zero Auth users, profiles, approved listings, purchases and licence certificates. The application has no payment-provider integration or payment sandbox. Manual ledger recording is not a sandbox checkout. No test money was taken. Failure/refund scenarios remain unimplemented/unverified as provider flows. |
| 5. Legal/operations | **Drafts exist; review outstanding** | Privacy and Terms pages explicitly state they are drafts. No approved refund/cancellation policy, processor/provider compliance review, finalized seller/buyer responsibility terms, tax/dispute procedure, support/takedown SLA, retention/deletion schedule, or counsel sign-off is on record. No legal-compliance claim is made. |
| 6. Deployment | **No deployment of this branch** | Vercel reported the current production target READY on main commit `78e79b2`; the current checkout changes are not deployed. Existing preview protection and legacy hostname remain. Vercel project settings report Node `26.x`, while `package.json` declares Node `22.x`; resolve that mismatch before release. |

## Failed, blocked, and unexecuted tasks

- No end-to-end task is marked passed. The live user table is empty, no operator-controlled test inbox was supplied and custom SMTP remains unset, no first-admin identity is designated, no controlled seller/buyer test accounts exist, and the app has no payment sandbox integration. These are unexecuted/blocking items, not test failures and not successful results.
- Complete domain and Vercel migration remains blocked until the operator selects a VYDEORA domain they control. Auth `Site URL` and `NEXT_PUBLIC_SITE_URL` still point to the existing managed host by design; exact `/login` callbacks are kept during transition to preserve the currently deployed main build.
- Real registration/confirmation/reset/login/logout/session tests, role-specific RLS integration attempts, listing approve/reject, sandbox purchase, failure/refund flow, and legal review are not performed.

## Checks run on this checkout

- `npm run typecheck` — passed.
- `npm run lint` — passed after correcting a React effect lint issue.
- `npm test` — passed: 23 tests (redirect safety, migration-source contracts, and domain rules). These are not end-to-end auth tests.
- `npm run build` — passed on the final code diff.
- `npm ci` — completed; audit reported zero vulnerabilities in the installed dependency tree.

## Security findings and limitations

- **Fixed:** ordinary anon/authenticated roles previously held table-level INSERT/UPDATE/DELETE and related grants on `public.users`. RLS had no mutation policy, but defense-in-depth is now stronger: those table grants are revoked; only authenticated SELECT remains. The trusted signup trigger and admin RPCs are `SECURITY DEFINER` paths.
- **Still weak for launch:** Supabase's server-side minimum password length is 6 while the app UI requires 8; password breach checking and CAPTCHA are disabled. No custom SMTP host/sender was configured in the returned settings, so delivery quality, sender-domain authentication, and quota are unverified. Review these without disabling email confirmation.
- **Not assessed by tests:** Postgres behavior under separate anon/buyer/seller/admin JWTs, cross-account reads, concurrent fulfillment, email link reuse/expiry, CSRF/session edge cases, and live failure/refund reconciliation.
- A publishable Supabase key in Vercel is expected to be public. Never place service-role secrets in browser code or repository files.

## Required operator inputs to continue safely

1. The canonical VYDEORA domain controlled by the operator. The current managed origin is explicitly approved only as a temporary exception. Once the canonical domain is chosen, update the Vercel project domain and all `NEXT_PUBLIC_SITE_URL` targets, then change the Supabase Site URL/allow-list without removing old-link compatibility until deployed and tested.
2. Operator-controlled email inboxes for a verified first admin and separate seller/buyer pilot identities. Do not send passwords or authentication tokens in chat. The operator must own and confirm the admin account before it is promoted through the documented trusted procedure.
3. A chosen payment provider's sandbox and a supported integration plan. Secrets must be entered through the provider/Vercel secure configuration, not chat. The current app has no provider integration.
4. Qualified counsel/operations approval for privacy, terms, refunds/cancellations, creator/buyer responsibilities, payment-provider/tax compliance, data protection/retention and support/dispute handling.

Until the above and the complete controlled seller-to-buyer journey are actually completed, VYDEORA must remain a pilot/pre-launch system and must not accept customer money or be described as launch-ready.
