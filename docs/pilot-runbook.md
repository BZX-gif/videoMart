# Manual pilot runbook (draft)

Do not conduct paid orders until the unresolved policy, tax, payment and operational reviews below are completed.

## One-time operator setup

1. Confirm the dedicated marketplace Supabase project is active and the current migrations are applied.
2. Create an account using the normal signup flow with an operator-controlled email and confirm it through Supabase Auth.
3. In the dedicated marketplace project's SQL editor only, promote that known account after verifying its identity. Replace the quoted value with the operator's actual verified email; do not promote a public or seller account:

   ```sql
   update public.users
      set role = 'admin'
    where email = 'REPLACE_WITH_VERIFIED_OPERATOR_EMAIL'
      and status = 'active';
   ```

4. Configure the exact site origin plus local development origin in Supabase Auth URL Configuration. Do not change the BlazeZoneX Auth settings.
5. Review final terms, privacy notice, takedown policy, customer response process, taxes and payment procedure with qualified counsel/operations before accepting real money.

## Seller intake and listing moderation

1. Seller creates a seller account, confirms the email, and submits a listing with metadata, licence terms, thumbnail, private seller-owned source locator, and all ownership/third-party declarations.
2. The seller retains the original file. Never request a public share link for private evidence or represent it as protected hosting.
3. Admin opens the admin-only listing review route. Check each declaration, assess submitted evidence and source access, verify the creator's authority and applicable publisher/game policies, and follow up if anything is unclear.
4. Approve only after sufficient human review; otherwise reject with a useful reason or suspend. Approval makes the listing publicly discoverable and records an audit action.
5. Do not assume an old platform upload proves commercial licensing authority.

## Buyer inquiry to manual licence

1. Buyer reviews the listing's exact terms and sends an inquiry. An inquiry is not a purchase or licence.
2. Admin communicates the payment instructions through an approved channel and independently verifies settlement using provider/bank records. A screenshot, browser redirect or user message is never payment proof.
3. Admin records the verified transaction in the admin console. The database creates purchase, transaction ledger, estimated 85/15 earnings and an immutable licence certificate atomically.
4. Admin coordinates delivery privately with the seller and buyer, ensures the buyer receives only the authorized material, then records the manual delivery event. Do not put permanent public Drive links in listings or buyer-facing pages. Manually shared links may be forwarded and are not DRM-protected.
5. Handle refunds, disputes and takedowns outside the software only after a reviewed procedure exists; do not silently modify ledger entries.

## Payouts

Payout requests are recorded for administrative review. No automatic payout, payment credentials or seller bank details are collected by the current UI. Do not mark a request as paid without reviewed tax, payment-provider and reconciliation procedures.
