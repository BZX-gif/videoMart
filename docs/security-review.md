# Security review notes

## Implemented controls

- Live catalog inspection on 2026-12-14 found RLS enabled on all 20 public application tables. Public reads are limited to approved listing/profile data and a security-invoker public projection.
- Auth signup metadata can request only buyer or seller; the live `handle_new_user` trigger maps all other role metadata to buyer. The `public.users` table has no RLS insert/update policy, and migration `revoke_public_user_mutations` removes direct anon/authenticated DML grants while retaining authenticated SELECT. Role/status fields are trigger-protected; admin functions check an active role in Postgres.
- Seller listing submission is a database function that requires an active seller, a private source locator, licence record and all affirmative ownership/asset declarations. Sellers may edit only drafts/rejected listings; approved licence terms/assets cannot be silently changed.
- Private source/evidence references have HTTPS constraints and RLS scopes. Public listing rows contain no private source or seller email. Buyers see only purchase/licence records they are entitled to see; no raw source link is returned by the buyer dashboard.
- Exclusive availability is rechecked in a row-locked transaction, backed by a unique partial index. Duplicate fulfillment is prevented by unique `purchase_requests` and transaction/purchase constraints.
- Transactions and licence certificates cannot be updated or deleted via triggers. Admin moderation, transaction, payout review, contact and delivery events write `admin_actions`.
- No service-role key, card information, video binary storage, public permanent download link, or automatic payment/payout flow is present in the application.
- Security headers include frame denial, MIME sniffing protection, referrer policy, permissions policy and a Content Security Policy.

## Known gaps / required hardening before commercial launch

- Automated tests are unit and migration-source contract tests only. They do not replace Postgres integration tests under separate anon/buyer/seller/admin JWTs or true concurrent transaction tests. No fake marketplace accounts were created. The verified operator account/profile and its admin bootstrap audit entry are real live records.
- The future webhook module is not implemented; webhook idempotency/refund/reconciliation tests are therefore deferred, not passed.
- Supabase requires email confirmation and refresh-token rotation is reported enabled, but the server-side password minimum is six characters while the UI enforces eight; HIBP checks and CAPTCHA are disabled. Custom SMTP settings are unset. Configure authenticated email delivery, strengthen password and abuse controls, and verify rate limits before public onboarding. Exact redirect paths have been narrowed. The operator's signup/email confirmation was verified against live Auth/profile records; login/logout/reset and other redirect/error paths remain untested.
- Seller-declared ownership is not proof by itself. Human evidence review, repeat-infringer procedures, counter-notice/dispute handling and a response SLA still need operational/legal design.
- Manual external file delivery is not DRM. Do not send permanent/unrestricted links; use seller-controlled access, least privilege and revoke it when practical. The app currently records a delivery event but does not provide file bytes.
- Admin account bootstrap is a manual verified-operator action; no default admin credentials or public admin signup exist.
- Legal drafts are explicitly non-final. Jurisdiction-specific privacy, consumer, licensing, tax, payment and refund policies require counsel review.
