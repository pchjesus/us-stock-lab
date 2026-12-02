/** Fixture-only share-class market capitalization contract; no live catalog/UI connection.
 * Market cap is not ETF AUM, enterprise value, float cap, or synthetic quote x guessed shares.
 */
export interface CapIdentity {instrumentId:string;mappingVersion:string;providerId:string;securityType:'common-stock'|'ETF'|'unknown';verified:boolean}
export interface CapObservation {dataKind:'fixture'|'provider';identity:CapIdentity;currency:'USD';basis:'listed-class-outstanding';asOfDate:string;amountUsd:string;sourceId:string;method:'reported'|'close-times-outstanding';priceDate:string|null;sharesDate:string|null}
export type CapResult={status:'available';amountUsd:string;asOfDate:string;sourceId:string}|{status:'unavailable';reason:string};
const nonempty=(x:unknown):x is string=>typeof x==='string'&&x.trim().length>0;
function date(s:string):boolean{if(typeof s!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(s))return false;const t=Date.parse(s+'T00:00:00Z');return Number.isFinite(t)&&new Date(t).toISOString().slice(0,10)===s}
function cents(s:string):bigint{if(typeof s!=='string'||!/^(?:0|[1-9]\d{0,17})(?:\.\d{1,2})?$/.test(s))throw Error('invalid_cap');const [a,b='']=s.split('.');const n=BigInt(a)*100n+BigInt(b.padEnd(2,'0'));if(n<=0n)throw Error('invalid_cap');return n}
/** Independently trusted fixture mapping and source; actual values always blocked. */
export function validateFixtureCap(identity:CapIdentity,obs:CapObservation|null,referenceDate:string,trustedSource:string,audience:'offline_fixture'|'personal'|'pilot'|'public'):CapResult{
 const no=(reason:string):CapResult=>({status:'unavailable',reason});
 try{
  if(audience!=='offline_fixture'||obs&&obs.dataKind!=='fixture')return no('license_blocked');
  if(!identity||identity.verified!==true||identity.securityType!=='common-stock'||!date(referenceDate)||![identity.instrumentId,identity.mappingVersion,identity.providerId,trustedSource].every(nonempty))return no('unverified_identity_or_type');
  if(!obs)return no('missing');
  const x=obs.identity;
  if(!x||x.verified!==true||x.instrumentId!==identity.instrumentId||x.mappingVersion!==identity.mappingVersion||x.providerId!==identity.providerId||x.securityType!==identity.securityType||obs.currency!=='USD'||obs.basis!=='listed-class-outstanding'||obs.sourceId!==trustedSource)return no('incompatible_observation');
  if(!date(obs.asOfDate)||obs.asOfDate!==referenceDate)return no('incompatible_date');
  // Only reported fictional values are accepted now. No unverified multiplication from disparate dates.
  if(obs.method!=='reported'||obs.priceDate!==null||obs.sharesDate!==null)return no('calculation_not_supported');
  cents(obs.amountUsd);return {status:'available',amountUsd:obs.amountUsd,asOfDate:obs.asOfDate,sourceId:obs.sourceId};
 }catch{return no('invalid_cap')}
}
/** Stable fixture ranking: missing values always last, regardless of direction. */
export function rankFixtureCaps(rows:readonly {identity:CapIdentity;observation:CapObservation|null}[],referenceDate:string,trustedSource:string,direction:'asc'|'desc'){
 if(!['asc','desc'].includes(direction)||!date(referenceDate))throw Error('invalid_ranking_request');
 const ids=new Set<string>();
 const result=rows.map(row=>{const id=row.identity.instrumentId;if(!nonempty(id)||ids.has(id))throw Error('duplicate_identity');ids.add(id);return {id,cap:validateFixtureCap(row.identity,row.observation,referenceDate,trustedSource,'offline_fixture')}});
 return result.sort((a,b)=>{
  if(a.cap.status!==b.cap.status)return a.cap.status==='available'?-1:1;
  if(a.cap.status==='available'&&b.cap.status==='available'){
   const x=cents(a.cap.amountUsd),y=cents(b.cap.amountUsd),cmp=x<y?-1:x>y?1:0;
   if(cmp)return direction==='asc'?cmp:-cmp;
  }
  return a.id<b.id?-1:a.id>b.id?1:0;
 });
}
