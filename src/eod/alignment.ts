/** Fixture-only corporate action and multi-asset input gate. No trade/return engine. */
import {validateHistory,type HistoryRequest,type HistoryResult} from './history';
import type {InputBar,EodObservation} from './core';

type EventBase={id:string;effectiveDate:string;knownAtUtc:string};
export type CorporateAction=(EventBase&{kind:'split';newShares:number;oldShares:number})|(EventBase&{kind:'cash_dividend';currency:'USD';amountPerShare:string;payDate:string});
export interface ActionManifest {
 instrumentId:string;mappingVersion:string;version:string;sourceId:string;
 dataKind:'fixture';start:string;end:string;
 days:readonly {date:string;coverage:'verified'|'unknown';events:readonly CorporateAction[]}[];
}
export interface AssetHistoryInput {request:HistoryRequest;bars:readonly InputBar[];actions:ActionManifest}
export type AlignmentMode='raw-events'|'adjusted-price-only';
export type AlignedAsset={instrumentId:string;providerId:string;mappingVersion:string;prices:EodObservation[];actions:CorporateAction[];actionSourceId:string;actionVersion:string};
export type AlignedHistory={status:'ready';mode:AlignmentMode;dates:string[];assets:AlignedAsset[];currency:'USD';dataKind:'fixture'}|{status:'blocked';reason:string};
const nonempty=(v:unknown):v is string=>typeof v==='string'&&v.trim().length>0;
const integer=(v:number)=>Number.isSafeInteger(v)&&v>0;
function date(s:string):number{
 if(typeof s!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(s))throw Error('invalid_event_date');
 const n=Date.parse(s+'T00:00:00Z');if(!Number.isFinite(n)||new Date(n).toISOString().slice(0,10)!==s)throw Error('invalid_event_date');return n;
}
function utc(s:string):number{
 if(typeof s!=='string'||!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d{1,3})?Z$/.test(s))throw Error('invalid_event_instant');
 const n=Date.parse(s);if(!Number.isFinite(n)||new Date(n).toISOString()!==s.replace(/(?:\.(\d{1,3}))?Z$/,(_,f:string|undefined)=>'.'+(f??'').padEnd(3,'0')+'Z'))throw Error('invalid_event_instant');return n;
}
function positiveDecimal(v:unknown):boolean{return typeof v==='string'&&/^(?:0|[1-9]\d{0,11})(?:\.\d{1,12})?$/.test(v)&&/[1-9]/.test(v)}
function actionList(input:AssetHistoryInput,history:HistoryResult):CorporateAction[]{
 const a=input.actions,r=input.request;
 if(!a||a.dataKind!=='fixture'||a.instrumentId!==r.identity.instrumentId||a.mappingVersion!==r.identity.mappingVersion||a.start!==r.start||a.end!==r.end||!nonempty(a.version)||!nonempty(a.sourceId)||!Array.isArray(a.days))throw Error('untrusted_action_manifest');
 const dates=history.days.filter(d=>d.status==='available').map(d=>d.date);
 if(a.days.length!==dates.length)throw Error('action_coverage_gap');
 const ids=new Set<string>(),events:CorporateAction[]=[];
 for(let i=0;i<dates.length;i++){
  const d=a.days[i];
  if(!d||d.date!==dates[i]||d.coverage!=='verified'||!Array.isArray(d.events))throw Error('action_coverage_gap');
  // Until explicit intraday event ordering is supported, reject ambiguous same-session actions.
  if(d.events.length>1)throw Error('ambiguous_action_order');
  for(const e of d.events){
   if(!e||!nonempty(e.id)||ids.has(e.id)||e.effectiveDate!==d.date||utc(e.knownAtUtc)>utc(r.nowUtc))throw Error('invalid_action_identity_or_time');
   if(e.kind==='split'){
    if(!integer(e.newShares)||!integer(e.oldShares)||e.newShares===e.oldShares)throw Error('invalid_split_ratio');
   }else if(e.kind==='cash_dividend'){
    if(e.currency!=='USD'||!positiveDecimal(e.amountPerShare)||date(e.payDate)<date(e.effectiveDate))throw Error('invalid_cash_dividend');
   }else throw Error('unsupported_action');
   ids.add(e.id);events.push(structuredClone(e));
  }
 }
 return events;
}
/** Strict intersection is intentionally NOT used: every asset must cover the same requested sessions.
 * 'ready' means validated inputs only. No cash settlement, reinvestment, share change or return is computed.
 * Adjusted-price-only mode exposes no executable events, avoiding double application.
 */
export function prepareAlignedHistory(inputs:readonly AssetHistoryInput[],mode:AlignmentMode):AlignedHistory{
 const blocked=(reason:string):AlignedHistory=>({status:'blocked',reason});
 try{
  if(!Array.isArray(inputs)||inputs.length<1||inputs.length>100||!['raw-events','adjusted-price-only'].includes(mode))return blocked('invalid_alignment_request');
  const first=inputs[0].request;
  const basis=first.basis;
  if(mode==='raw-events'?basis!=='raw':basis!=='split_dividend_adjusted')return blocked('incompatible_price_basis');
  const ids=new Set<string>(),assets:AlignedAsset[]=[];
  let dates:string[]=[],sessionKey:string|null=null;
  for(const input of inputs){
   const r=input.request;
   if(r.audience!=='offline_fixture'||r.start!==first.start||r.end!==first.end||r.nowUtc!==first.nowUtc||r.basis!==basis||r.identity.currency!=='USD'||ids.has(r.identity.instrumentId))return blocked('mixed_or_duplicate_asset');
   // Terminal settlements are not yet modeled. Never silently liquidate delisted holdings.
   if(r.listing.lastSession!==null&&r.listing.lastSession<=r.end)return blocked('terminal_settlement_unsupported');
   const h=validateHistory(r,input.bars);
   if(h.status!=='complete')return blocked('history_'+(h.reason||h.status));
   const prices=h.days.flatMap(d=>d.status==='available'?[d.observation]:[]);
   if(prices.length<2)return blocked('insufficient_sessions');
   const key=JSON.stringify(prices.map(p=>[p.sessionDateET,p.scheduledSessionCloseAtUtc,p.earlyClose]));
   if(sessionKey!==null&&sessionKey!==key)return blocked('unaligned_sessions');
   if(sessionKey===null){sessionKey=key;dates=prices.map(p=>p.sessionDateET)}
   const events=actionList(input,h),eventDates=new Set(events.map(e=>e.effectiveDate));
   for(const b of input.bars){
    if(b.continuity==='unverified')return blocked('unverified_continuity');
    if(b.continuity==='affected'&&(mode==='adjusted-price-only'||!eventDates.has(b.sessionDateET)))return blocked('unresolved_action_continuity');
   }
   ids.add(r.identity.instrumentId);
   assets.push({instrumentId:r.identity.instrumentId,providerId:r.identity.providerId,mappingVersion:r.identity.mappingVersion,prices:structuredClone(prices),actions:mode==='raw-events'?events:[],actionSourceId:input.actions.sourceId,actionVersion:input.actions.version});
  }
  return {status:'ready',mode,dates,assets,currency:'USD',dataKind:'fixture'};
 }catch(e){return blocked(e instanceof Error?e.message:'invalid_alignment')}
}
