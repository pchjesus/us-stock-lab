import {test,expect} from '@playwright/test';
import {prepareAlignedHistory,type AssetHistoryInput,type CorporateAction} from '../src/eod/alignment';
import {FixtureHistoryPipeline,type PipelineOptions,type FixtureReply} from '../src/eod/pipeline';
import {Budget} from '../src/eod/budget';
import type {InputBar} from '../src/eod/core';
const dates=['2026-11-02','2026-11-03'];
function asset(id='fixture-1'):AssetHistoryInput{
 const identity={instrumentId:id,providerId:'fixture',providerSymbol:id,exchange:'XNAS',currency:'USD' as const,assetType:'equity' as const,mappingVersion:'v1',verified:true};
 const bars:InputBar[]=dates.map((d,i)=>({identity,dataKind:'fixture',sessionDateET:d,closeDecimal:String(100+i*10),priceBasis:'raw',adjustmentVersion:'v1',feedScope:'fixture-regular',sourceName:'fixture',sourceUrl:null,observedAtUtc:null,fetchedAtUtc:'2026-11-04T00:00:00Z',licenseRecordId:'fixture',sessionType:'regular',continuity:'verified'}));
 return {request:{start:dates[0],end:dates[1],nowUtc:'2026-11-04T01:00:00Z',audience:'offline_fixture',identity,basis:'raw',adjustmentVersion:'v1',feedScope:'fixture-regular',calendar:{exchange:'XNAS',version:'v1',days:dates.map((d,i)=>({date:d,kind:'session',session:{date:d,closeAtUtc:d+'T21:00:00Z',previousDate:i?dates[0]:'2026-10-30',regular:true,early:false}}))},listing:{instrumentId:id,mappingVersion:'v1',firstSession:'2026-10-30',lastSession:null,version:'v1'},record:null},bars,actions:{instrumentId:id,mappingVersion:'v1',version:'v1',sourceId:'fixture-actions',dataKind:'fixture',start:dates[0],end:dates[1],days:dates.map(d=>({date:d,coverage:'verified',events:[]}))}};
}
const dividend:CorporateAction={id:'d1',kind:'cash_dividend',effectiveDate:dates[1],knownAtUtc:'2026-11-01T12:00:00Z',currency:'USD',amountPerShare:'0.25',payDate:'2026-11-20'};
const split:CorporateAction={id:'s1',kind:'split',effectiveDate:dates[1],knownAtUtc:'2026-11-01T12:00:00Z',newShares:2,oldShares:1};
function event(a:AssetHistoryInput,events:CorporateAction[]):AssetHistoryInput{return {...a,actions:{...a.actions,days:[a.actions.days[0],{...a.actions.days[1],events}]}}}
test('aligns full same-date fixture histories and preserves distinct corporate action provenance',()=>{
 const a=event(asset(),[dividend]),b=event(asset('fixture-2'),[split]);const r=prepareAlignedHistory([a,b],'raw-events');
 expect(r.status).toBe('ready');if(r.status!=='ready')throw Error(r.reason);
 expect(r.dates).toEqual(dates);expect(r.assets[0].actions).toEqual([dividend]);expect(r.assets[1].actions).toEqual([split]);expect(r.assets[0].actionSourceId).toBe('fixture-actions');
});
test('no silent intersection, incomplete manifest, duplicate assets or terminal settlement',()=>{
 const a=asset(),b=asset('fixture-2');
 expect(prepareAlignedHistory([a,{...b,bars:b.bars.slice(1)}],'raw-events').status).toBe('blocked');
 expect(prepareAlignedHistory([a,a],'raw-events').status).toBe('blocked');
 expect(prepareAlignedHistory([{...a,actions:{...a.actions,days:a.actions.days.slice(0,1)}}],'raw-events').status).toBe('blocked');
 expect(prepareAlignedHistory([{...a,request:{...a.request,listing:{...a.request.listing,lastSession:dates[1]}}}],'raw-events')).toEqual({status:'blocked',reason:'terminal_settlement_unsupported'});
});
test('invalid action terms, future knowledge, and ambiguous order block',()=>{
 for(const e of [{...dividend,payDate:dates[0]},{...dividend,amountPerShare:'0'},{...split,newShares:0},{...split,knownAtUtc:'2027-01-01T00:00:00Z'}])expect(prepareAlignedHistory([event(asset(),[e])],'raw-events').status).toBe('blocked');
 expect(prepareAlignedHistory([event(asset(),[split,dividend])],'raw-events').status).toBe('blocked');
});
test('adjusted mode never exposes executable dividend or split events; raw and adjusted cannot mix',()=>{
 const a=event(asset(),[dividend]);const adjusted:AssetHistoryInput={...a,request:{...a.request,basis:'split_dividend_adjusted'},bars:a.bars.map(b=>({...b,priceBasis:'split_dividend_adjusted'}))};
 expect(prepareAlignedHistory([adjusted],'raw-events').status).toBe('blocked');
 const r=prepareAlignedHistory([adjusted],'adjusted-price-only');expect(r.status).toBe('ready');if(r.status==='ready')expect(r.assets[0].actions).toEqual([]);
 expect(prepareAlignedHistory([adjusted,asset('fixture-2')],'adjusted-price-only').status).toBe('blocked');
});
test('unknown action coverage and unexplained continuity cannot be promoted',()=>{
 const a=asset();
 expect(prepareAlignedHistory([{...a,actions:{...a.actions,days:a.actions.days.map(d=>({...d,coverage:'unknown'}))}}],'raw-events').status).toBe('blocked');
 expect(prepareAlignedHistory([{...a,bars:[a.bars[0],{...a.bars[1],continuity:'affected'}]}],'raw-events').status).toBe('blocked');
 expect(prepareAlignedHistory([event({...a,bars:[a.bars[0],{...a.bars[1],continuity:'affected'}]},[split])],'raw-events').status).toBe('ready');
});
function setup(load:PipelineOptions['load'],override:Partial<PipelineOptions>={}){
 let now=1000;const waits:number[]=[];const scope={provider:'fixture',plan:'test',credentialScope:'offline'};
 const o:PipelineOptions={scope,instanceId:'test',budget:new Budget(scope,[{durationMs:60000,anchorMs:0,requests:10,credits:10}]),cost:{requests:1,credits:1},ttlMs:100,maxEntries:2,maxInFlight:2,maxAttempts:3,backoffMs:10,maxDelayMs:100,now:()=>now,sleep:async ms=>{waits.push(ms);now+=ms},load,...override};
 return {p:new FixtureHistoryPipeline(o),waits,setNow:(v:number)=>{now=v}};
}
test('single flight, cache TTL, clone isolation and LRU limit',async()=>{
 const a=asset();let calls=0;
 const {p,setNow}=setup(async r=>{calls++;return {kind:'ok',bars:asset(r.identity.instrumentId).bars}});
 const [x,y]=await Promise.all([p.get(a.request),p.get(a.request)]);
 expect(calls).toBe(1);expect(x.status).toBe('complete');expect(y.status).toBe('complete');
 if(x.status==='complete')x.history.days.length=0;
 const cached=await p.get(a.request);expect(cached.status).toBe('complete');if(cached.status==='complete'){expect(cached.fromCache).toBe(true);expect(cached.history.days.length).toBe(2)}
 setNow(1100);await p.get(a.request);expect(calls).toBe(2);
 await p.get(asset('fixture-2').request);await p.get(asset('fixture-3').request);await p.get(a.request);expect(calls).toBe(5);
});
test('retries reserve each attempt and honor explicit delay; no retry on unavailable',async()=>{
 const a=asset();let calls=0;const {p,waits}=setup(async()=>{calls++;return calls===1?{kind:'throttled',retryAfterMs:30}:{kind:'ok',bars:a.bars}});
 expect((await p.get(a.request)).status).toBe('complete');expect(waits).toEqual([30]);expect(calls).toBe(2);
 const q=setup(async()=>({kind:'unavailable'}));expect(await q.p.get(a.request)).toEqual({status:'error',reason:'unavailable'});expect(q.waits).toEqual([]);
});
test('budget exhaustion, excessive retry-after, and unelapsed wait fail closed',async()=>{
 const a=asset();const scope={provider:'fixture',plan:'test',credentialScope:'offline'};let calls=0;
 const q=setup(async()=>{calls++;return {kind:'transient'}},{budget:new Budget(scope,[{durationMs:60000,anchorMs:0,requests:1}])});
 expect(await q.p.get(a.request)).toEqual({status:'blocked',reason:'requests_limit'});expect(calls).toBe(1);
 const p=setup(async()=>({kind:'throttled',retryAfterMs:101}));expect(await p.p.get(a.request)).toEqual({status:'error',reason:'retry_after_exceeds_policy'});
 const early=setup(async()=>({kind:'transient'}),{sleep:async()=>{}});expect(await early.p.get(a.request)).toEqual({status:'error',reason:'retry_wait_not_elapsed'});
});
test('incomplete never cached; malformed request and real provider data blocked before promotion',async()=>{
 const a=asset();let calls=0;const {p}=setup(async()=>{calls++;return {kind:'ok',bars:a.bars.slice(0,1)}});
 expect((await p.get(a.request)).status).toBe('incomplete');expect((await p.get(a.request)).status).toBe('incomplete');expect(calls).toBe(2);
 expect((await p.get({...a.request,audience:'pilot'})).status).toBe('blocked');expect(calls).toBe(2);
 expect((await p.get({...a.request,calendar:{...a.request.calendar,days:[]}})).status).toBe('blocked');expect(calls).toBe(2);
 const q=setup(async()=>({kind:'ok',bars:a.bars.map(b=>({...b,dataKind:'provider'}))}));expect((await q.p.get(a.request)).status).toBe('blocked');
});
test('separate as-of keys, inflight bound, and clock rollback',async()=>{
 const a=asset();let release:((r:FixtureReply)=>void)|undefined;let calls=0;
 const q=setup(async()=>{calls++;return new Promise<FixtureReply>(resolve=>{release=resolve})},{maxInFlight:1});
 const pending=q.p.get(a.request);await Promise.resolve();
 expect(await q.p.get({...a.request,nowUtc:'2026-11-04T02:00:00Z'})).toEqual({status:'blocked',reason:'inflight_limit'});
 expect(calls).toBe(1);release!({kind:'ok',bars:a.bars});await pending;q.setNow(999);
 expect((await q.p.get(a.request)).status).toBe('error');
});

test('delayed loader purges expired entries before evicting a live LRU entry',async()=>{
 const a=asset(),b=asset('fixture-2'),c=asset('fixture-3');let calls=0;
 let release:((r:FixtureReply)=>void)|undefined;
 const scope={provider:'fixture',plan:'test',credentialScope:'offline'};
 const {p,setNow}=setup(async r=>{calls++;if(r.identity.instrumentId===c.request.identity.instrumentId)return new Promise<FixtureReply>(resolve=>{release=resolve});return {kind:'ok',bars:asset(r.identity.instrumentId).bars}},{budget:new Budget(scope,[{durationMs:60000,anchorMs:0,requests:3}])});
 expect((await p.get(a.request)).status).toBe('complete');
 setNow(1050);expect((await p.get(b.request)).status).toBe('complete');
 setNow(1090);await p.get(a.request);
 const pending=p.get(c.request);await Promise.resolve();
 expect(calls).toBe(3);setNow(1110);release!({kind:'ok',bars:c.bars});
 expect((await pending).status).toBe('complete');
 const live=await p.get(b.request);expect(live.status).toBe('complete');if(live.status==='complete')expect(live.fromCache).toBe(true);
 expect(await p.get(a.request)).toEqual({status:'blocked',reason:'requests_limit'});expect(calls).toBe(3);
});
