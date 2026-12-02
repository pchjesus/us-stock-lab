/** Offline history coverage contract. Never import into execution or account valuation. */
import {normalizeEod,type Audience,type Calendar,type EodObservation,type InputBar,type InstrumentIdentity,type LicenseRecord,type Session} from './core';

export type CoverageDay={date:string;kind:'closed'}|{date:string;kind:'session';session:Session};
export interface HistoryCalendar {exchange:string;version:string;days:readonly CoverageDay[]}
export interface ListingWindow {instrumentId:string;mappingVersion:string;firstSession:string;lastSession:string|null;version:string}
export interface HistoryRequest {
 start:string;end:string;nowUtc:string;audience:Audience;identity:InstrumentIdentity;
 basis:InputBar['priceBasis'];adjustmentVersion:string;feedScope:string;
 calendar:HistoryCalendar;listing:ListingWindow;record:LicenseRecord|null;
}
export type HistoryDay={date:string;status:'closed'|'not_listed'|'missing'|'pending'|'quarantined';reason:string;observation:null}|{date:string;status:'available';reason:string;observation:EodObservation};
export interface HistoryResult {
 status:'complete'|'incomplete'|'blocked';reason:string;days:HistoryDay[];
 expectedSessions:number;availableSessions:number;priceBasis:InputBar['priceBasis'];
 // This is price coverage only, not an assertion that returns, dividends or trading can be calculated.
 dataKind:'fixture';
}
const MAX_DAYS=20000;
const DAY=86400000;
function dayNumber(s:string):number {
 if(typeof s!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(s))throw Error('invalid_date');
 const n=Date.parse(s+'T00:00:00Z');
 if(!Number.isFinite(n)||new Date(n).toISOString().slice(0,10)!==s)throw Error('invalid_date');
 return n;
}
function utc(s:string):number {
 if(typeof s!=='string'||!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d{1,3})?Z$/.test(s))throw Error('invalid_instant');
 const n=Date.parse(s);
 if(!Number.isFinite(n)||new Date(n).toISOString()!==s.replace(/(?:\.(\d{1,3}))?Z$/,(_,f:string|undefined)=>'.'+(f??'').padEnd(3,'0')+'Z'))throw Error('invalid_instant');
 return n;
}
const nonempty=(v:unknown):v is string=>typeof v==='string'&&v.trim().length>0;
const sameIdentity=(a:InstrumentIdentity,b:InstrumentIdentity)=>a.instrumentId===b.instrumentId&&a.providerId===b.providerId&&a.providerSymbol===b.providerSymbol&&a.exchange===b.exchange&&a.currency===b.currency&&a.assetType===b.assetType&&a.mappingVersion===b.mappingVersion&&a.verified===true&&b.verified===true;
function blank(date:string,status:Exclude<HistoryDay['status'],'available'>,reason:string):HistoryDay{return {date,status,reason,observation:null}}
/** The calendar and listing are independently trusted inputs; never derive them from received bars.
 * One explicit calendar row per civil ET date. No inferred weekdays, filling or clipping.
 * Exact duplicate rows collapse; conflicting duplicates block the whole request.
 */
export function validateHistory(request:HistoryRequest,bars:readonly InputBar[]):HistoryResult {
 const {identity,calendar,listing,basis,adjustmentVersion,feedScope}=request;
 const blocked=(reason:string):HistoryResult=>({status:'blocked',reason,days:[],expectedSessions:0,availableSessions:0,priceBasis:basis,dataKind:'fixture'});
 if(request.audience!=='offline_fixture')return blocked('license_blocked');
 try {
  if(!Array.isArray(bars)||!identity||identity.verified!==true||identity.currency!=='USD'||!['equity','etf'].includes(identity.assetType)||![identity.instrumentId,identity.providerId,identity.providerSymbol,identity.exchange,identity.mappingVersion,adjustmentVersion,feedScope].every(nonempty)||!['raw','split_adjusted','split_dividend_adjusted'].includes(basis))return blocked('invalid_contract');
  if(!calendar||calendar.exchange!==identity.exchange||!nonempty(calendar.version)||!Array.isArray(calendar.days)||!listing||listing.instrumentId!==identity.instrumentId||listing.mappingVersion!==identity.mappingVersion||!nonempty(listing.version))return blocked('untrusted_calendar_or_listing');
  const start=dayNumber(request.start),end=dayNumber(request.end),now=utc(request.nowUtc),first=dayNumber(listing.firstSession),last=listing.lastSession===null?null:dayNumber(listing.lastSession);
  const count=(end-start)/DAY+1;
  if(count<1||count>MAX_DAYS||last!==null&&last<first||calendar.days.length!==count||bars.length>MAX_DAYS*2)return blocked('invalid_coverage_range');
  const sessions=new Map<string,Session>();let previous:string|null=null;
  for(let i=0;i<count;i++){
   const d=calendar.days[i],date=new Date(start+i*DAY).toISOString().slice(0,10);
   if(!d||d.date!==date||!['closed','session'].includes(d.kind))return blocked('calendar_gap_or_order');
   if(d.kind==='session'){
    const s=d.session;
    if(!s||s.date!==date||s.regular!==true||typeof s.early!=='boolean'||(s.previousDate!==null&&dayNumber(s.previousDate)>=dayNumber(date))||(previous!==null&&s.previousDate!==previous))return blocked('calendar_chain');
    const close=utc(s.closeAtUtc);
    // A UTC close must map to the stated civil date in New York, including DST.
    const parts=new Intl.DateTimeFormat('en-US',{timeZone:'America/New_York',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(close);
    const et=Object.fromEntries(parts.map(p=>[p.type,p.value]));
    if(et.year+'-'+et.month+'-'+et.day!==date)return blocked('calendar_timezone');
    sessions.set(date,s);previous=date;
   }
  }
  for(const boundary of [listing.firstSession,listing.lastSession]){
   if(boundary!==null&&boundary>=request.start&&boundary<=request.end&&!sessions.has(boundary))return blocked('invalid_listing_boundary');
  }
  const map=new Map<string,InputBar>();
  for(const b of bars){
   if(!b||b.dataKind!=='fixture')return blocked('license_blocked');
   if(!b.identity||!sameIdentity(b.identity,identity)||b.priceBasis!==basis||b.adjustmentVersion!==adjustmentVersion||b.feedScope!==feedScope)return blocked('mixed_history_contract');
   const d=dayNumber(b.sessionDateET);
   if(d<start||d>end||d<first||last!==null&&d>last||!sessions.has(b.sessionDateET))return blocked('bar_outside_eligible_session');
   const prior=map.get(b.sessionDateET);
   if(prior&&JSON.stringify(prior)!==JSON.stringify(b))return blocked('conflicting_observation');
   map.set(b.sessionDateET,b);
  }
  const calendarAdapter:Calendar={exchange:calendar.exchange,version:calendar.version,getSession:d=>sessions.get(d)??null};
  const days:HistoryDay[]=[];let expectedSessions=0,availableSessions=0;
  let prevBar:InputBar|null=null,sourceKey:string|null=null;
  for(const d of calendar.days){
   if(d.kind==='closed'){days.push(blank(d.date,'closed','calendar_closed'));continue}
   if(d.date<listing.firstSession||listing.lastSession!==null&&d.date>listing.lastSession){days.push(blank(d.date,'not_listed','outside_listing_window'));prevBar=null;continue}
   expectedSessions++;
   const b=map.get(d.date);
   if(utc(d.session.closeAtUtc)>now){
    if(b)return blocked('future_session_observation');
    days.push(blank(d.date,'pending','session_not_closed'));prevBar=null;continue;
   }
   if(!b){days.push(blank(d.date,'missing','no_observation'));prevBar=null;continue}
   const key=JSON.stringify([b.sourceName,b.sourceUrl,b.licenseRecordId]);
   if(sourceKey!==null&&sourceKey!==key)return blocked('mixed_source_or_license');
   sourceKey=key;
   const previousBar:InputBar|null=prevBar&&prevBar.sessionDateET===d.session.previousDate?prevBar:null;
   const normalized=normalizeEod(b,previousBar,calendarAdapter,request.record,'offline_fixture',request.nowUtc,d.date,identity);
   if(normalized.status!=='available'||!normalized.observation){days.push(blank(d.date,'quarantined',normalized.reason));prevBar=null;continue}
   days.push({date:d.date,status:'available',reason:normalized.observation.changeReason??'',observation:normalized.observation});
   availableSessions++;prevBar=b;
  }
  const complete=expectedSessions>0&&availableSessions===expectedSessions&&!days.some(d=>d.status==='not_listed');
  return {status:complete?'complete':'incomplete',reason:complete?'':expectedSessions===0?'no_eligible_sessions':'coverage_incomplete',days,expectedSessions,availableSessions,priceBasis:basis,dataKind:'fixture'};
 }catch(e){return blocked(e instanceof Error?e.message:'invalid_history')}
}
