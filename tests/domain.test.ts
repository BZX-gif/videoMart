import { describe,expect,it } from 'vitest';
import { canReadOriginal,canTransitionListing,isEligibleAdmin,isLicenceAvailable,splitProvisionalEarnings,type PurchaseLike } from '../lib/domain';

describe('authentication and authorization rules',()=>{
  it('restricts administrative privileges to active admin accounts',()=>{
    expect(isEligibleAdmin('admin','active')).toBe(true);
    expect(isEligibleAdmin('seller','active')).toBe(false);
    expect(isEligibleAdmin('admin','suspended')).toBe(false);
  });
  it('allows listing edits only as seller drafts/rejections; moderation is admin-only',()=>{
    expect(canTransitionListing('draft','pending','seller')).toBe(true);
    expect(canTransitionListing('rejected','pending','seller')).toBe(true);
    expect(canTransitionListing('approved','pending','seller')).toBe(false);
    expect(canTransitionListing('pending','approved','seller')).toBe(false);
    expect(canTransitionListing('pending','approved','admin')).toBe(true);
    expect(canTransitionListing('draft','approved','admin')).toBe(false);
  });
  it('limits original access to seller, admin, or a licensed buyer',()=>{
    expect(canReadOriginal({isAdmin:false,isSeller:false,isBuyer:false})).toBe(false);
    expect(canReadOriginal({isAdmin:false,isSeller:false,isBuyer:true,purchaseState:'awaiting_manual_payment'})).toBe(false);
    expect(canReadOriginal({isAdmin:false,isSeller:false,isBuyer:true,purchaseState:'licence_issued'})).toBe(true);
    expect(canReadOriginal({isAdmin:false,isSeller:false,isBuyer:true,purchaseState:'delivered'})).toBe(true);
    expect(canReadOriginal({isAdmin:true,isSeller:false,isBuyer:false})).toBe(true);
  });
});
describe('licensing and ledger invariants',()=>{
  it('allows repeated non-exclusive licences but prevents exclusive overlap',()=>{
    const nonExclusive:PurchaseLike[]=[{licenceKind:'non_exclusive',state:'delivered'}];
    expect(isLicenceAvailable('non_exclusive',nonExclusive)).toBe(true);
    expect(isLicenceAvailable('exclusive',nonExclusive)).toBe(false);
    const exclusive:PurchaseLike[]=[{licenceKind:'exclusive',state:'licence_issued'}];
    expect(isLicenceAvailable('non_exclusive',exclusive)).toBe(false);
    expect(isLicenceAvailable('exclusive',exclusive)).toBe(false);
  });
  it('does not treat unpaid inquiry states as completed licence conflicts',()=>{
    expect(isLicenceAvailable('exclusive',[{licenceKind:'non_exclusive',state:'awaiting_manual_payment'}])).toBe(true);
  });
  it('reconciles provisional 85/15 splits in integer minor units',()=>{
    expect(splitProvisionalEarnings(10001)).toEqual({grossMinor:10001,sellerShareMinor:8500,marketplaceFeeMinor:1501});
    expect(splitProvisionalEarnings(1)).toEqual({grossMinor:1,sellerShareMinor:0,marketplaceFeeMinor:1});
    expect(()=>splitProvisionalEarnings(-1)).toThrow(RangeError);
  });
});
