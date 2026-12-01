import {test,expect} from '@playwright/test';
import {changePercent,decideLicense,normalizeEod,uniqueBars,type Calendar,type InputBar,type LicenseRecord} from '../src/eod/core';
const identity={instrumentId:'fixture-1',providerId:'fixture',providerSymbol:'DEMO',exchange:'XNAS',currency:'USD' as const,assetType:'equity' as const,mappingVersion:'v1',verified:true};
const calendar:Calendar={exchange:'XNAS',version:'fixture-v1',getSession:d=>({'2026-10-30':{date:'2026-10-30',closeAtUtc:'2026-10-30T20:00:00Z',previousDate:null,regular:true,early:false},'2026-11-02':{date:'2026-11-02',closeAtUtc:'2026-11-02T21:00:00Z',previousDate:'2026-10-30',regular:true,early:false},'2026-11-27':{date:'2026-11-27',closeAtUtc:'2026-11-27T18:00:00Z',previousDate:'2026-11-25',regular:true,early:true}} as Record<string,any>)[d]??null};
const bar=(date:string,price:string):InputBar=>({identity,dataKind:'fixture',sessionDateET:date,closeDecimal:price,priceBasis:'raw',adjustmentVersion:'v1',feedScope:'fixture-regular',sourceName:'offline fixture',sourceUrl:null,observedAtUtc:null,fetchedAtUtc:'2026-11-03T02:00:00Z',licenseRecordId:'fixture',sessionType:'regular',continuity:'verified'});
const now='2026-11-03T03:00:00Z';
test('exact decimal arithmetic and half-even rounding',()=>{expect(changePercent('100','99')).toBe('1.010101');expect(changePercent('25','100')).toBe('-75.000000');expect(changePercent('1','1')).toBe('0.000000');expect(changePercent('1.000000005','1')).toBe('0.000000');expect(changePercent('1.000000015','1')).toBe('0.000002');expect(changePercent('0.000000000001','999999999999.999999999999')).toBe('-100.000000');for(const bad of ['0','-1','NaN','Infinity','1e2','01','1.1234567890123'])expect(()=>changePercent(bad,'1')).toThrow();});
test('session mapping, corporate actions and comparison identities fail closed',()=>{const a=bar('2026-11-02','100'),b=bar('2026-10-30','99');let r=normalizeEod(a,b,calendar,null,'offline_fixture',now,'2026-11-02',identity);expect(r.status).toBe('available');expect(r.observation?.changePctDecimal).toBe('1.010101');expect(r.observation?.observedAtUtc).toBeNull();r=normalizeEod({...a,continuity:'affected',closeDecimal:'25'}, {...b,closeDecimal:'100'},calendar,null,'offline_fixture',now,'2026-11-02',identity);expect(r.observation?.changePctDecimal).toBeNull();for(const patch of [{priceBasis:'split_adjusted'},{identity:{...identity,exchange:'XNYS'}},{identity:{...identity,mappingVersion:'v2'}},{sessionDateET:'2026-11-01'},{sessionDateET:'2026-02-30'},{fetchedAtUtc:'2027-01-01T00:00:00Z'}])expect(normalizeEod(a,{...b,...patch} as InputBar,calendar,null,'offline_fixture',now,'2026-11-02',identity).status).toBe('quarantined');expect(normalizeEod(b,null,calendar,null,'offline_fixture',now,'2026-11-02',identity).status).toBe('stale');});
test('license scopes cannot promote fixtures or real data',()=>{const rec:LicenseRecord={id:'x',providerId:'fixture',state:'approved',validFromUtc:'2026-01-01T00:00:00Z',validUntilUtc:'2027-01-01T00:00:00Z',audiences:['personal','pilot','public'],query:true,display:true,storage:true};for(const audience of ['personal','pilot','public'] as const){expect(decideLicense(rec,'fixture','fixture',audience,'display',now).allowed).toBe(false);expect(decideLicense(rec,'fixture','provider',audience,'display',now).allowed).toBe(false);}for(const state of ['unreviewed','denied','expired','revoked'] as const)expect(decideLicense({...rec,state},'fixture','provider','personal','query',now).allowed).toBe(false);expect(normalizeEod(bar('2026-11-02','100'),null,calendar,rec,'public',now,'2026-11-02',identity)).toMatchObject({status:'license_blocked',observation:null,lastKnown:null});});
test('duplicate observations are deduplicated and conflicts held',()=>{const a=bar('2026-11-02','100');expect(uniqueBars([a,structuredClone(a)])).toHaveLength(1);expect(()=>uniqueBars([a,{...a,closeDecimal:'101'}])).toThrow('conflicting_observation');});

test('untrusted identity cannot approve itself',()=>{const forged={...identity,instrumentId:'forged'};expect(normalizeEod({...bar('2026-11-02','100'),identity:forged},null,calendar,null,'offline_fixture',now,'2026-11-02',identity)).toMatchObject({status:'quarantined',observation:null,lastKnown:null});});

test('injected calendar handles DST start, holiday, and early close without guessing',()=>{
 const sessions:Calendar={exchange:'XNAS',version:'fixture-v1',getSession:d=>({'2026-03-06':{date:'2026-03-06',closeAtUtc:'2026-03-06T21:00:00Z',previousDate:null,regular:true,early:false},'2026-03-09':{date:'2026-03-09',closeAtUtc:'2026-03-09T20:00:00Z',previousDate:'2026-03-06',regular:true,early:false},'2026-11-25':{date:'2026-11-25',closeAtUtc:'2026-11-25T21:00:00Z',previousDate:null,regular:true,early:false},'2026-11-27':{date:'2026-11-27',closeAtUtc:'2026-11-27T18:00:00Z',previousDate:'2026-11-25',regular:true,early:true}} as Record<string,any>)[d]??null};
 const current={...bar('2026-03-09','100'),fetchedAtUtc:'2026-03-09T21:00:00Z'};
 const previous={...bar('2026-03-06','100'),fetchedAtUtc:'2026-03-06T22:00:00Z'};
 expect(normalizeEod(current,previous,sessions,null,'offline_fixture','2026-03-09T22:00:00Z','2026-03-09',identity).status).toBe('available');
 const early={...bar('2026-11-27','100'),fetchedAtUtc:'2026-11-27T18:01:00Z'};
 expect(normalizeEod(early,null,sessions,null,'offline_fixture','2026-11-27T19:00:00Z','2026-11-27',identity).status).toBe('available');
 expect(normalizeEod({...early,sessionDateET:'2026-11-26'},null,sessions,null,'offline_fixture','2026-11-27T19:00:00Z','2026-11-27',identity).status).toBe('quarantined');
});

test('trusted identity comparison is field based and license record matches',()=>{
 const a=bar('2026-11-02','100');
 const reordered={verified:true,mappingVersion:'v1',assetType:'equity' as const,currency:'USD' as const,exchange:'XNAS',providerSymbol:'DEMO',providerId:'fixture',instrumentId:'fixture-1'};
 expect(normalizeEod(a,null,calendar,null,'offline_fixture',now,'2026-11-02',reordered).status).toBe('available');
 for(const patch of [{instrumentId:'other'},{providerId:'other'},{providerSymbol:'other'},{exchange:'XNYS'},{currency:'EUR'},{mappingVersion:'v2'}]) expect(normalizeEod(a,null,calendar,null,'offline_fixture',now,'2026-11-02',{...identity,...patch} as typeof identity).status).toBe('quarantined');
 const rec:LicenseRecord={id:'other',providerId:'fixture',state:'approved',validFromUtc:'2026-01-01T00:00:00Z',validUntilUtc:'2027-01-01T00:00:00Z',audiences:['personal'],query:true,display:true,storage:true};
 expect(normalizeEod(a,null,calendar,rec,'offline_fixture',now,'2026-11-02',identity).reason).toBe('license_record_mismatch');
 expect(normalizeEod({...a,dataKind:'provider'},null,calendar,rec,'personal',now,'2026-11-02',identity).status).toBe('license_blocked');
});

// D1-A: fractional ISO UTC seconds are valid; malformed instants remain blocked.
test('UTC timestamps accept canonical fractional precision without relaxing strict validation',()=>{
 const a=bar('2026-11-02','100');
 for(const suffix of ['.1Z','.12Z','.123Z','.000Z','Z']){
  const result=normalizeEod({...a,fetchedAtUtc:'2026-11-03T02:00:00'+suffix},null,calendar,null,'offline_fixture',now,'2026-11-02',identity);
  expect(result.status).toBe('available');
 }
 for(const fetchedAtUtc of ['2026-11-03T02:00:00.1234Z','2026-11-03T02:00:00+00:00','2026-11-03T24:00:00Z','2026-02-30T02:00:00Z']){
  expect(normalizeEod({...a,fetchedAtUtc},null,calendar,null,'offline_fixture',now,'2026-11-02',identity).status).toBe('quarantined');
 }
 const forged={...identity,verified:'true' as unknown as boolean};
 expect(normalizeEod({...a,identity:forged},null,calendar,null,'offline_fixture',now,'2026-11-02',forged).status).toBe('quarantined');
});
