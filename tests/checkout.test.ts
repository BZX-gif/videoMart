import { describe,it,expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { nextOrderAction } from '../lib/checkout';
const sql=readFileSync(new URL('../supabase/migrations/20261214160000_manual_checkout.sql',import.meta.url),'utf8');
const fn=(name:string)=>{const start=sql.indexOf(`function public.${name}(`);expect(start).toBeGreaterThan(-1);return sql.slice(start,sql.indexOf('end $$;',start)+7)};
describe('manual checkout UI guidance',()=>{
 it('does not present licence completion before verification',()=>{expect(nextOrderAction('pending',false)).toBe('payment');expect(nextOrderAction('submitted',false)).toBe('review');expect(nextOrderAction('rejected',false)).toBe('payment')});
 it('requires verified status for licence or certificate',()=>{expect(nextOrderAction('verified',false)).toBe('licence');expect(nextOrderAction('verified',true)).toBe('certificate');expect(nextOrderAction('refunded',true)).toBe('none')});
});
describe('proposed SQL source contract, not live RLS tests',()=>{
 it('restricts application access and privileged order operations',()=>{expect(sql).toContain('buyer_id=auth.uid() or public.is_admin()');expect(fn('review_manual_payment')).toContain('public.is_admin()');expect(fn('configure_manual_payment')).toContain('public.is_admin()');expect(sql).toContain('revoke all on public.manual_payment_orders from anon,authenticated')});
 it('submits without verifying or issuing a certificate',()=>{const body=fn('submit_manual_payment');expect(body).toContain("status='submitted'");expect(body).not.toContain("status='verified'");expect(body).not.toContain('licence_certificates')});
 it('serializes order creation and verification, preventing duplicate verified references',()=>{expect(fn('create_manual_order')).toContain('for update');expect(fn('review_manual_payment')).toContain('for update');expect(sql).toContain('manual_verified_payment_reference');expect(fn('review_manual_payment')).toContain("o.status<>'submitted'")});
 it('issues a certificate only after verification and acceptance',()=>{const body=fn('complete_buyer_licence');expect(body).toContain("o.status<>'verified'");expect(body).toContain('p_accept is not true');expect(body).toContain('insert into public.buyer_license_submissions');expect(body).toContain('insert into public.licence_certificates')});
 it('requires an approved seller, platform category and rights to submit a listing',()=>{const body=fn('submit_listing');expect(body).toContain("s.application_status='approved'");expect(body).toContain("parent.slug in ('youtube','instagram')");expect(body).toContain('third_party_footage_authorized');expect(body).toContain('music_cleared')});
});
