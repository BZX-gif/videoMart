/** UI guidance only. Database RPCs independently enforce every transition. */
export function nextOrderAction(status:string,hasCertificate:boolean):'payment'|'review'|'licence'|'certificate'|'none'{
 if(status==='pending'||status==='rejected')return 'payment';
 if(status==='submitted')return 'review';
 if(status==='verified')return hasCertificate?'certificate':'licence';
 return 'none';
}
