import { readFileSync } from 'node:fs';
import { describe,expect,it } from 'vitest';
const sql=readFileSync(new URL('../supabase/migrations/20261214025539_klyvora_foundation.sql',import.meta.url),'utf8');
const hardening=readFileSync(new URL('../supabase/migrations/20261214025746_security_hardening.sql',import.meta.url),'utf8');
const publicView=readFileSync(new URL('../supabase/migrations/20261214025904_marketplace_listing_projection.sql',import.meta.url),'utf8');
const transactionGuard=readFileSync(new URL('../supabase/migrations/20261214030122_transaction_input_guard.sql',import.meta.url),'utf8');
const moderation=readFileSync(new URL('../supabase/migrations/20261214030215_moderation_state_guards.sql',import.meta.url),'utf8');
const locatorSeal=readFileSync(new URL('../supabase/migrations/20261214030853_private_locator_seal_v2.sql',import.meta.url),'utf8');
const reconciliation=readFileSync(new URL('../supabase/migrations/20261214030917_reconciliation_guard.sql',import.meta.url),'utf8');
const availableProjection=readFileSync(new URL('../supabase/migrations/20261214031108_available_licence_listing_projection.sql',import.meta.url),'utf8');
const userWriteProtection=readFileSync(new URL('../supabase/migrations/20261214134016_revoke_public_user_mutations.sql',import.meta.url),'utf8');
const sellerApplicationFix=readFileSync(new URL('../supabase/migrations/20261215090000_fix_seller_application_youtube_url_check.sql',import.meta.url),'utf8');
describe('database security and workflow contract (migration-source checks)',()=>{
  it('enables row-level security across user, listing, purchase, money, copyright and admin data',()=>{
    for(const table of ['users','seller_profiles','listings','listing_assets','listing_licences','ownership_declarations','purchase_requests','purchases','licence_certificates','download_authorizations','transactions','seller_earnings','payout_requests','favourites','copyright_reports','admin_actions','notifications','contact_messages'])
      expect(sql).toContain(`alter table public.${table} enable row level security`);
  });
  it('keeps admin moderation and fulfillment behind database-side admin checks',()=>{
    for(const fn of ['admin_fulfill_purchase','review_listing','review_seller','review_copyright_report','review_payout','set_user_status','admin_record_delivery']){
      const start=sql.indexOf(`function public.${fn}(`);expect(start).toBeGreaterThan(-1);
      const body=sql.slice(start,sql.indexOf('$$;',start));expect(body).toContain('public.is_admin()');
    }
  });
  it('serializes fulfillment and records exclusive type in an exclusive-only unique index',()=>{
    expect(sql).toMatch(/select \* into li from public\.listings where id=req\.listing_id for update/i);
    expect(sql).toMatch(/one_exclusive_purchase_per_listing on public\.purchases\(listing_id\)\s+where licence_kind='exclusive'/i);
    expect(sql).toContain('public.is_listing_license_available(li.id,lic.kind)');
  });
  it('does not expose private originals through public listing asset rows',()=>{
    expect(sql).toContain("kind in ('thumbnail','preview') and public_url ~ '^https://[^[:space:]]+$' and private_locator is null");
    expect(sql).toContain("kind in ('original','evidence') and public_url is null");
    expect(sql).toContain("and kind='original'" );
  });
  it('makes transaction and certificate records immutable and prevents duplicate request fulfillment',()=>{
    expect(sql).toContain('unique references public.purchase_requests(id)');
    expect(sql).toContain('immutable_transactions before update or delete on public.transactions');
    expect(sql).toContain('immutable_certificates before update or delete on public.licence_certificates');
  });
  it('records copyright reports privately and audits their admin resolution path',()=>{
    expect(sql).toContain('create policy reports_submit');
    expect(sql).toContain('public.review_copyright_report');
    expect(sql).toContain("'copyright_'||p_decision");
  });
  it('requires active buyer/seller status and prevents direct payout writes',()=>{
    expect(hardening).toContain("role='seller' and status='active'");
    expect(hardening).toContain("role='buyer' and status='active'");
    expect(hardening).toContain('revoke insert,update on public.payout_requests from authenticated');
    expect(sql).toContain('function public.request_payout');
  });
  it('uses a security-invoker public projection that excludes private locator columns',()=>{
    expect(publicView).toContain('security_invoker=true');
    expect(publicView).toContain('marketplace_listing_cards');
    expect(publicView).not.toContain('private_locator');
    expect(publicView).not.toContain('evidence_locator');
  });
  it('guards transaction notes and payment references against long card-like numbers',()=>{
    expect(transactionGuard).toContain('transaction_reference_safe');
    expect(transactionGuard).toContain('transaction_note_safe');
    expect(transactionGuard).toContain("'([0-9][- ]?){13,19}'");
  });
  it('blocks listing approval for rejected or suspended sellers and suppresses listings on account suspension',()=>{
    expect(moderation).toContain("application_status in ('pending','approved')");
    expect(moderation).toContain("status='suspended'");
    expect(moderation).toContain('account/application is not eligible for approval');
  });
  it('keeps seller-controlled source locators out of buyer RLS even after purchase',()=>{
    expect(locatorSeal).toContain('drop policy if exists listing_assets_authorized_read');
    expect(locatorSeal).not.toContain('public.purchases');
    expect(locatorSeal).toContain('l.seller_id=auth.uid() or public.is_admin()');
  });
  it('serializes payout balance checks and prevents duplicate payment references',()=>{
    expect(reconciliation).toContain('for update');
    expect(reconciliation).toContain('transaction_external_reference_unique');
    expect(reconciliation).toContain('lower(external_reference)');
  });
  it('does not advertise a sold-out licence in the public listing projection',()=>{
    expect(availableProjection).toContain('public.is_listing_license_available(l.id,x.kind)');
    expect(availableProjection).toContain("order by case x.kind when 'non_exclusive' then 0 else 1 end");
  });
  it('allows canonical HTTPS YouTube channel hosts and bounds optional URLs to the database column rule',()=>{
    expect(sellerApplicationFix).toContain("youtube_url like 'https://youtube.com/%'");
    expect(sellerApplicationFix).toContain("youtube_url like 'https://www.youtube.com/%'");
    expect(sellerApplicationFix).toContain("youtube_url like 'https://m.youtube.com/%'");
    expect(sellerApplicationFix).toContain('char_length(youtube_url) <= 500');
    expect(sellerApplicationFix).toContain('drop constraint if exists seller_applications_youtube_url_check');
  });
  it('blocks direct role escalation through public.users',()=>{
    expect(sql).toContain("case when wanted='seller' then 'seller'::public.account_role else 'buyer'::public.account_role end");
    expect(userWriteProtection).toContain('revoke all on table public.users from anon, authenticated, public');
    expect(userWriteProtection).toContain('grant select on table public.users to authenticated');
  });
});
