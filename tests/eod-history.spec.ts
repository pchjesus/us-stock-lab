import {test,expect} from '@playwright/test';
import {validateHistory,type HistoryRequest,type CoverageDay} from '../src/eod/history';
import type {InputBar} from '../src/eod/core';
const identity={instrumentId:'fixture-1',providerId:'fixture',providerSymbol:'DEMO',exchange:'XNAS',currency:'USD' as const,assetType:'equity' as const,mappingVersion:'v1',verified:true};
const session=(date:string,previousDate:string|null,closeAtUtc:string,early=false):CoverageDay=>({date,kind:'session',session:{date,previousDate,closeAtUtc,regular:true,early}});
const closed=(date:string):CoverageDay=>({date,kind:'closed'});
const days=[session('2026-10-30','2026-10-29','2026-10-30T20:00:00Z'),closed('2026-10-31'),closed('2026-11-01'),session('2026-11-02','2026-10-30','2026-11-02T21:00:00Z'),session('2026-11-03','2026-11-02','2026-11-03T21:00:00Z')];
const req:HistoryRequest={start:'2026-10-30',end:'2026-11-03',nowUtc:'2026-11-04T01:00:00Z',audience:'offline_fixture',identity,basis:'raw',adjustmentVersion:'v1',feedScope:'fixture-regular',calendar:{exchange:'XNAS',version:'v1',days},listing:{instrumentId:identity.instrumentId,mappingVersion:'v1',firstSession:'2026-10-29',lastSession:null,version:'fixture-v1'},record:null};
const bar=(date:string,price='100'):InputBar=>({identity,dataKind:'fixture',sessionDateET:date,closeDecimal:price,priceBasis:'raw',adjustmentVersion:'v1',feedScope:'fixture-regular',sourceName:'fictional fixture',sourceUrl:null,observedAtUtc:null,fetchedAtUtc:'2026-11-04T00:00:00Z',licenseRecordId:'fixture',sessionType:'regular',continuity:'verified'});
const bars=[bar('2026-10-30','100'),bar('2026-11-02','110'),bar('2026-11-03','121')];
test('complete fixture coverage crosses DST and weekend with exact same-basis daily changes',()=>{
 const r=validateHistory(req,[bars[2],bars[0],bars[1],{...bars[0]}]);
 expect(r.status).toBe('complete');expect(r.expectedSessions).toBe(3);expect(r.availableSessions).toBe(3);
 expect(r.days.map(d=>d.status)).toEqual(['available','closed','closed','available','available']);
 expect(r.days.map(d=>d.observation?.changePctDecimal??null)).toEqual([null,null,null,'10.000000','10.000000']);
});
test('missing session cannot be interpolated or bridged',()=>{
 const r=validateHistory(req,[bars[0],bars[2]]);
 expect(r.status).toBe('incomplete');expect(r.days[3].status).toBe('missing');expect(r.days[4].observation?.changePctDecimal).toBeNull();
});
test('conflicting duplicates, wrong identity, adjusted basis, source and closed-day bar block',()=>{
 for(const input of [[...bars,{...bars[0],closeDecimal:'99'}],[...bars,{...bars[0],identity:{...identity,mappingVersion:'v2'}}],[{...bars[0],priceBasis:'split_adjusted' as const},...bars.slice(1)],[bars[0],{...bars[1],sourceName:'other'},bars[2]],[...bars,bar('2026-10-31')]])expect(validateHistory(req,input).status).toBe('blocked');
});
test('explicit calendar must cover every day in order and follow previous session chain',()=>{
 for(const d of [days.slice(1),[days[0],days[2],days[1],...days.slice(3)],[...days.slice(0,3),session('2026-11-02','2026-10-29','2026-11-02T21:00:00Z'),days[4]],[...days.slice(0,3),session('2026-11-02','2026-10-30','2026-11-03T21:00:00Z'),days[4]]])expect(validateHistory({...req,calendar:{...req.calendar,days:d}},bars).status).toBe('blocked');
});
test('listing range and future sessions are explicit; no hidden clipping',()=>{
 const limited={...req,listing:{...req.listing,firstSession:'2026-11-02',lastSession:'2026-11-02'}};
 const r=validateHistory(limited,[bars[1]]);expect(r.status).toBe('incomplete');expect(r.days[0].status).toBe('not_listed');expect(r.days[4].status).toBe('not_listed');
 expect(validateHistory(limited,bars).status).toBe('blocked');
 const now='2026-11-03T20:00:00Z';
 const earlier=bars.slice(0,2).map(b=>({...b,fetchedAtUtc:'2026-11-03T19:00:00Z'}));
 const future=validateHistory({...req,nowUtc:now},earlier);expect(future.days[4].status).toBe('pending');
 expect(validateHistory({...req,nowUtc:now},bars).status).toBe('blocked');
});
test('malformed bar quarantined and corporate action suppresses rate without fabricating a return',()=>{
 const r=validateHistory(req,[bars[0],{...bars[1],closeDecimal:'0'},bars[2]]);expect(r.days[3].status).toBe('quarantined');expect(r.days[4].observation?.changePctDecimal).toBeNull();
 const action=validateHistory(req,[bars[0],{...bars[1],continuity:'affected'},bars[2]]);expect(action.status).toBe('complete');expect(action.days[3].observation?.changePctDecimal).toBeNull();expect(action.days[4].observation?.changePctDecimal).toBeNull();
});
test('real data and non-offline audiences fail closed even with approved record',()=>{
 for(const audience of ['personal','pilot','public'] as const)expect(validateHistory({...req,audience},bars).status).toBe('blocked');
 expect(validateHistory(req,[{...bars[0],dataKind:'provider'},...bars.slice(1)]).status).toBe('blocked');
});
test('holiday and early close follow explicit schedule, never weekend-only assumptions',()=>{
 const special=[session('2026-11-25','2026-11-24','2026-11-25T21:00:00Z'),closed('2026-11-26'),session('2026-11-27','2026-11-25','2026-11-27T18:00:00Z',true)];
 const result=validateHistory({...req,start:'2026-11-25',end:'2026-11-27',nowUtc:'2026-11-28T01:00:00Z',calendar:{...req.calendar,days:special}},['2026-11-25','2026-11-27'].map(d=>({...bar(d),fetchedAtUtc:'2026-11-28T00:00:00Z'})));
 expect(result.status).toBe('complete');expect(result.days[1].status).toBe('closed');expect(result.days[2].observation?.earlyClose).toBe(true);
});
