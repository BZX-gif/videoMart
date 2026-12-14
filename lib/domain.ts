export type LicenceKind='exclusive'|'non_exclusive';
export type PurchaseState='awaiting_manual_payment'|'payment_recorded'|'licence_issued'|'delivery_pending'|'delivered'|'refunded'|'disputed';
export type PurchaseLike={licenceKind:LicenceKind;state:PurchaseState};
const blocksConflict:PurchaseState[]=['payment_recorded','licence_issued','delivery_pending','delivered','disputed'];
/** Mirrors the database's serialized pilot availability rule; the SQL row lock is the concurrency authority. */
export function isLicenceAvailable(requested:LicenceKind,purchases:PurchaseLike[]):boolean{
  return !purchases.some(p=>blocksConflict.includes(p.state)&&(requested==='exclusive'||p.licenceKind==='exclusive'));
}
/** Provisional ledger split in minor currency units. Remainder stays with the marketplace to preserve exact reconciliation. */
export function splitProvisionalEarnings(grossMinor:number,sellerBasisPoints=8500){
  if(!Number.isSafeInteger(grossMinor)||grossMinor<0)throw new RangeError('gross amount must be a non-negative safe integer');
  if(!Number.isInteger(sellerBasisPoints)||sellerBasisPoints<0||sellerBasisPoints>10000)throw new RangeError('basis points must be between 0 and 10000');
  const sellerShare=Math.floor(grossMinor*sellerBasisPoints/10000);
  return {grossMinor,sellerShareMinor:sellerShare,marketplaceFeeMinor:grossMinor-sellerShare};
}
export function canReadOriginal(input:{isAdmin:boolean;isSeller:boolean;isBuyer:boolean;purchaseState?:PurchaseState}){
  return input.isAdmin||input.isSeller||(input.isBuyer&&['licence_issued','delivery_pending','delivered'].includes(input.purchaseState||''));
}
export function canTransitionListing(from:string,to:string,actor:'seller'|'admin'){
  if(actor==='seller')return (from==='draft'||from==='rejected')&&to==='pending';
  return from==='pending'&&['approved','rejected','suspended'].includes(to);
}
export function isEligibleAdmin(actorRole:string,status:string){return actorRole==='admin'&&status==='active';}
