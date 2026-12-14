# Architecture and implementation decisions

## Product boundary

VYDEORA is a separate product identity and deployment. BlazeZoneX's project, Vercel deployment and Supabase project were not modified. Brand text is supplied through `NEXT_PUBLIC_BRAND_NAME`; logo/wordmark components are isolated for replacement. Initial seeded categories are Free Fire gaming categories; category rows are not hard-coded into listing records, leaving room for later verticals.

## Runtime

- Next.js 16 App Router, React 19, TypeScript; responsive CSS; local Manrope/DM Mono fonts from npm (no remote font dependency).
- Supabase Auth and Postgres in region `ap-south-1`; public marketplace projection `marketplace_listing_cards` is a security-invoker view and excludes private source references.
- Server-rendered pages use the publishable key with cookie-aware Supabase SSR. Browser operations use the publishable key and row-level security. No service-role key is used by this application.
- Admin server actions re-check the authenticated profile role and call SECURITY DEFINER Postgres functions that independently require an active admin. UI visibility is not the authorization boundary.
- Search and category filtering execute against the public listing projection; the database remains the source of truth for approval state.

## Data model

Migration files are in `supabase/migrations/` and were applied to project `iwzlsvwzkheohxzmdlgj`:

- Core entities: `users`, `seller_profiles`, `buyer_profiles`, `categories`, `listings`, `listing_assets`, `listing_licences`, `ownership_declarations`.
- Pilot commerce: `purchase_requests`, `purchases`, `licence_certificates`, `download_authorizations`, `transactions`, `seller_earnings`, `payout_requests`, `favourites`.
- Trust and operations: `copyright_reports`, `admin_actions`, `notifications`, `contact_messages`.
- `marketplace_listing_cards` provides a limited public read model (listing/category/creator/thumbnail/one currently available licence); it contains no private source URL, evidence or seller email.

Money is stored in integer minor units (`INR` by default). Transaction notes/references reject long card-like digit sequences. The transaction and certificate tables reject updates/deletes. The fulfillment RPC locks the purchase request and listing rows, checks current licence availability and price, creates purchase/transaction/earnings/certificate records in one transaction, and writes an admin action.

## Exclusive licensing

Each purchase stores a snapshot of its licence kind. A partial unique index permits at most one completed exclusive purchase per listing. The transaction RPC serializes on the listing row and calls `is_listing_license_available`: any existing completed purchase prevents a later exclusive sale; an existing exclusive sale prevents later non-exclusive sale. Database rules—not UI state—are authoritative. Non-exclusive sales can be repeated. Unpaid inquiries do not reserve a licence.

## Storage adapter boundary

`listing_assets` holds metadata, a public thumbnail/preview URL, and a private source locator. Original files remain with the seller. RLS exposes original locators only to the owner and administrators; buyers do not receive the stored source locator. Delivery is currently an admin-recorded event, coordinated outside the app. Manually shared Drive links can be forwarded and have no DRM guarantees. The private locator column can later be replaced behind a storage adapter without changing listing identity/metadata; no paid storage integration is enabled.

## Payment boundary

No payment provider, card data, automatic settlement or payout is implemented. The administrator records a verified manual transaction. A unique request/purchase relationship prevents duplicate fulfillment. `seller_earnings` records the provisional 8,500 basis-point seller share; no payout is sent or promised. A future payment module needs signed webhook verification, idempotency keys, refund state handling, reconciliation and payment-provider/legal review before implementation.
