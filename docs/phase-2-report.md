# VYDEORA phase 2 — implementation and safety report

**Status: partial; not launch-ready.** No migrations were applied, no provider settings changed, no production deployment was made, and no payment was taken. The new order and listing paths require both proposed migrations and cannot be considered operational until tested against an isolated database.

## Pending seller migration review

`20261214150000_seller_applications.sql` creates `seller_applications`, enables RLS and grants authenticated owner/active-admin reads; replaces `protect_privileged_fields`, `apply_to_sell`, `submit_listing`, `review_seller` and `review_listing`; replaces `listings_seller_insert`; and seeds YouTube/Instagram categories and subcategories. It retains existing rows and historical migrations, but is **not behaviorally backward-compatible**: pending sellers cannot create/submit listings, reviews require a completed application, and suspension suppresses approved/pending listings. Existing approved sellers are not retroactively required to apply. Rejected applications are overwritten on resubmission; existing admin audit actions remain, but complete prior application snapshots are not retained.

Possible risks include unexpected schema drift, category slug conflicts, failed migrations/privilege changes, existing clients failing when listing creation becomes stricter, function/trigger interaction errors, and RLS or role escalation mistakes. Parse-only checks do not establish runtime safety. Apply only after explicit approval, backup/recovery planning, and isolated testing with real PostgreSQL and distinct buyer, seller, suspended and admin JWTs.

## Changes in this checkout

- Added a proposed `20261214160000_manual_checkout.sql` migration (dependent on the pending seller migration). It reuses `purchase_requests`, `purchases`, `transactions`, `seller_earnings`, `licence_certificates`, and `admin_actions`; creates `payment_settings`, `manual_payment_orders`, and `buyer_license_submissions` with RLS; and adds RPCs for order creation, manual-payment submission/review, payment configuration, and buyer licence acceptance. It adds `listings.gaming_title` and replaces submission validation. Direct mutation grants on the new tables are revoked; the RPCs enforce their own checks.
- Order creation snapshots terms and price, prevents a second active order for the same buyer/listing, and locks the listing. Submission only marks payment **submitted**; an active admin must review it independently. Verification locks the listing and order, checks availability and unchanged terms, records a unique reference in the existing transaction ledger, changes the purchase to payment-recorded, and audits the decision. The buyer must then submit a destination and accept terms before certificate issuance. This is implemented in source but **not DB-integrated or production-verified**.
- Added buyer order page, free preview/Buy Licence action, downloadable text certificate, buyer order history, admin payment list/configuration and seller review/history pages, buyer channel review, and real query-based overview counts. Existing inquiry, auth, moderation, copyright reports and legacy manual fulfillment code remain. A submitted payment is never presented as verified.
- Listing form now includes a gaming title, shows platform-prefixed child categories, supports an optional private original locator, and requires duration. Proposed submission validation checks the approved seller, category, game, YouTube URL or authorized preview, price, permissions and rights declarations. Official YouTube embeds remain public and are not downloads.
- Existing complaint/takedown reporting and admin review are preserved. Existing source delivery remains manual and private: no controlled self-service original file delivery is implemented.

## Explicit limitations and outstanding work

- The existing legacy `admin_fulfill_purchase` path is preserved for old inquiries and issues a certificate immediately on admin-recorded payment, before the new channel form. It must not be used as the new checkout workflow; review/deprecate/migrate it before accepting payments. Existing historical certificate/purchase behavior is unchanged.
- No payment proof upload, refund flow, gateway/webhook, automatic reconciliation or automatic source delivery. Payment submission is disabled until an administrator provides both an official QR image URL and instructions; no QR or personal payment details have been invented. The settings use a public HTTPS URL, so do not use a URL containing private tokens. Verification is an admin attestation, not provider confirmation. The provisional existing 85/15 ledger split remains and needs commercial review.
- Shorts Pass remains informational: **no subscription orders, payment verification, destination form, activation, renewal, cancellation, expiry enforcement, rights-cleared collection or protected library**. No subscription purchases or access are offered. Subscription stats are not fabricated.
- Seller application history shows admin audit actions, but not immutable snapshots of prior submissions. Existing approved sellers have not been re-verified; application approval is not legal proof of ownership. Confirmation dialogs are present on payment decisions/settings, not every seller/listing moderation action. Server action error presentation and seller review UX require further work.
- Admin category management is not implemented. Categories rely on existing seeded child rows; existing listings are not automatically reclassified. Legacy drafts being resubmitted must now provide a gaming title, current platform subcategory, valid preview and complete paid licence terms. No automatic YouTube title lookup, attributed credit text, or automatic validation of third-party permissions is provided. Seller-provided previews and external QR URLs require operational review.
- Text certificates are downloadable rather than PDF. They include account IDs and submitted channel details, not verified legal names. Commercial use and monetisation are represented by the same existing commercial-use flag. Attribution is a required/not-required flag rather than full attribution instructions. Legal licence wording, term snapshots, exclusivity, tax, refund, retention and takedown policies need qualified review. Buyer URLs cannot guarantee copyright immunity.
- The UI and schema depend on the new migration; deploying this branch without applying and verifying its migrations can cause parts of listing, order and admin pages to fail. Database schema/function compatibility, existing client behavior and concurrency must be validated before deployment. No claims of live seller-to-buyer functionality are made.

## Tests actually executed

- `npm ci`: completed.
- `npm run typecheck`: passed.
- `npm run lint`: passed.
- `npm test`: 32 passed (5 files). New tests cover UI action mapping and SQL **source contracts** only; they do not execute database functions, simulate real payments, or prove RLS/security behavior.
- `npm run build`: passed.
- `pglast` parsed the outer SQL for both pending migrations and parsed all seven new PL/pgSQL functions in the new migration. Its PL/pgSQL parser could not parse the existing pending `review_listing` function because it reported `record variable cannot be part of multiple-item INTO list`; this tool lacks the target DB type catalog, so the cause is unconfirmed. This is a blocker requiring actual PostgreSQL execution, not a passing integration test.
- No live Postgres/RLS, separate-role authorization, concurrency, seller approval/rejection/suspension, listing moderation, verified payment, certificate, subscription, expiry, renewal or browser end-to-end tests were performed. The connected production services were not modified.

## Files

Created: `app/admin/payments/page.tsx`, `app/admin/sellers/page.tsx`, `app/orders/[id]/page.tsx`, `app/orders/[id]/certificate/route.ts`, `components/order-controls.tsx`, `lib/checkout.ts`, `tests/checkout.test.ts`, `supabase/migrations/20261214160000_manual_checkout.sql`, and this report.

Modified: `app/admin/listing/[id]/page.tsx`, `app/admin/page.tsx`, `app/buyer/page.tsx`, `app/listing/[slug]/page.tsx`, `app/payment/page.tsx`, `app/seller/edit/[id]/page.tsx`, `app/seller/new/page.tsx`, `app/seller/page.tsx`, `components/listing-actions.tsx`, and `components/listing-form.tsx`.

## Before any deployment or money

1. Review both migrations and get explicit application approval; run them first on an isolated free-tier/local test database with representative existing data.
2. Test seller application, review and resubmission; all listing/category rights paths; buyer/seller/admin/suspended and cross-account RLS; competing orders, exclusivity, duplicate references, payment rejection, certificate issuance, failure/rollback and legacy-path compatibility. Address failures before touching production.
3. Implement and test the missing Shorts, refunds, proof upload, controlled delivery, legacy checkout transition and remaining admin features. Complete legal/operational and payment-provider reviews.
4. Only after approval, configure a VYDEORA-controlled official QR and instructions, then test the full flow with authorized content and independently verified payment. Do not call the marketplace launch-ready before that.
