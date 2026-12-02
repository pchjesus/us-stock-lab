import {test,expect} from '@playwright/test';
import {simulateStrategy,type StrategyConfig,type BacktestInput} from '../src/backtest2/engine';
import {existingSyntheticInput} from '../src/backtest2/synthetic';
import {dates,runBacktest,symbols} from '../src/backtest';
import type {AssetHistoryInput} from '../src/eod/alignment';
import type {InputBar} from '../src/eod/core';
const ds=['2026-01-31','2026-02-28','2026-03-31','2026-04-30'];
const synthetic=(rows:Record<string,number[]>,days=ds):BacktestInput=>({kind:'synthetic',series:Object.entries(rows).map(([id,p])=>({id,points:p.map((closeCents,i)=>({date:days[i],closeCents}))}))});
const config=(over:Partial<StrategyConfig>={}):StrategyConfig=>({start:ds[0],end:ds.at(-1)!,initialCents:10000,monthlyCents:0,allocations:[{id:'A',bps:10000}],cashBps:0,rebalance:'none',feeCents:0,slippageBps:0,...over});
test('single asset whole shares and month-end contributions without artificial return',()=>{
 const r=simulateStrategy(synthetic({A:[1000,1000,1000,1000]}),config({monthlyCents:1000}));
 expect(r.points.map(p=>p.flowCents)).toEqual([10000,1000,1000,1000]);expect(r.valueCents).toBe(13000);expect(r.contributedCents).toBe(13000);expect(r.returnPct).toBe(0);expect(r.points.at(-1)?.units).toEqual([13]);
});
test('fees and slippage reduce TWR from the initial purchase; no negative cash',()=>{
 const r=simulateStrategy(synthetic({A:[1000,1000,1000,1000]}),config({feeCents:100,slippageBps:100}));
 expect(r.trades).toHaveLength(1);expect(r.trades[0]).toMatchObject({shares:9,markCents:1000,executionCents:1010,feeCents:100,slippageCents:90});
 expect(r.cashCents).toBe(810);expect(r.valueCents).toBe(9810);expect(r.returnPct).toBeCloseTo(-0.019,12);expect(r.mdd).toBeCloseTo(-0.019,12);
});
test('calendar rebalance sells then buys whole shares without hidden deposits',()=>{
 const c=config({initialCents:20000,allocations:[{id:'B',bps:5000},{id:'A',bps:5000}],rebalance:'monthly'});
 const r=simulateStrategy(synthetic({B:[1000,1000,1000,1000],A:[1000,2000,2000,2000]}),c);
 expect(r.ids).toEqual(['A','B']);expect(r.points[1].units).toEqual([7,15]);expect(r.points[1].cashCents).toBe(1000);expect(r.points[1].valueCents).toBe(30000);expect(r.points[1].rebalanced).toBe(true);
 expect(r.trades.filter(t=>t.date===ds[1]).map(t=>[t.id,t.side,t.shares])).toEqual([['A','sell',3],['B','buy',5]]);
 expect(r.contributedCents).toBe(20000);expect(r.returnPct).toBeCloseTo(0.5,12);
 const q=simulateStrategy(synthetic({A:[1000,2000,2000,2000],B:[1000,1000,1000,1000]}),{...c,rebalance:'quarterly'});
 expect(q.points.map(p=>p.rebalanced)).toEqual([false,false,false,true]);
 const y=simulateStrategy(synthetic({A:[1000,2000,2000,2000],B:[1000,1000,1000,1000]}),{...c,rebalance:'annual'});
 expect(y.points.every(p=>!p.rebalanced)).toBe(true);
});
test('cash weight, cash-only, price drawdown and input immutability',()=>{
 const input=synthetic({A:[1000,500,1000,1000]});const c=config({allocations:[{id:'A',bps:5000}],cashBps:5000});const before=JSON.stringify([input,c]);const r=simulateStrategy(input,c);
 expect(r.cashCents).toBe(5000);expect(r.valueCents).toBe(10000);expect(r.mdd).toBeCloseTo(-0.25,12);expect(JSON.stringify([input,c])).toBe(before);
 const cash=simulateStrategy(input,{...c,allocations:[{id:'A',bps:0}],cashBps:10000});expect(cash.trades).toEqual([]);expect(cash.returnPct).toBe(0);
});
test('rejects malformed dates, missing series days, duplicate IDs, unsafe values, mixed or actual source',()=>{
 const good=synthetic({A:[1000,1000,1000,1000]});
 for(const c of [config({start:'2026-02-30'}),config({initialCents:0}),config({cashBps:1}),config({slippageBps:10000}),config({allocations:[{id:'A',bps:5000},{id:'A',bps:5000}]})])expect(()=>simulateStrategy(good,c)).toThrow();
 expect(()=>simulateStrategy(synthetic({A:[1000,0,1000,1000]}),config())).toThrow();
 expect(()=>simulateStrategy(synthetic({A:[1000,1000,1000,1000],B:[1000,1000]}),config({allocations:[{id:'A',bps:5000},{id:'B',bps:5000}]}))).toThrow();
 expect(()=>simulateStrategy({...good,kind:'provider'} as unknown as BacktestInput,config())).toThrow();
 expect(()=>simulateStrategy(synthetic({A:[1,Number.MAX_SAFE_INTEGER,1,1]}),config())).toThrow();
});
test('existing educational adapter matches BT1 no-cost no-rebalance result',()=>{
 const c={start:dates[0],end:dates.at(-1)!,initialCents:1000000,monthlyCents:100000};
 const r=simulateStrategy(existingSyntheticInput(['AAPL']),{...c,allocations:[{id:'AAPL',bps:10000}],cashBps:0,rebalance:'none',feeCents:0,slippageBps:0});
 const old=runBacktest({...c,weights:symbols.map(s=>s==='AAPL'?10000:0).concat(0)});
 expect(r.valueCents).toBe(old.value);expect(r.contributedCents).toBe(old.contributed);expect(r.returnPct).toBeCloseTo(old.returnPct,12);expect(r.mdd).toBeCloseTo(old.mdd,12);
 expect(()=>existingSyntheticInput(['UNKNOWN'])).toThrow();
});
function fixture():AssetHistoryInput{
 const days=['2026-11-02','2026-11-03'],identity={instrumentId:'F',providerId:'fixture',providerSymbol:'F',exchange:'XNAS',currency:'USD' as const,assetType:'equity' as const,mappingVersion:'v1',verified:true};
 const bars:InputBar[]=days.map(d=>({identity,dataKind:'fixture',sessionDateET:d,closeDecimal:'10.00',priceBasis:'raw',adjustmentVersion:'v1',feedScope:'fixture',sourceName:'fixture',sourceUrl:null,observedAtUtc:null,fetchedAtUtc:'2026-11-04T00:00:00Z',licenseRecordId:'fixture',sessionType:'regular',continuity:'verified'}));
 return {request:{start:days[0],end:days[1],nowUtc:'2026-11-04T01:00:00Z',audience:'offline_fixture',identity,basis:'raw',adjustmentVersion:'v1',feedScope:'fixture',calendar:{exchange:'XNAS',version:'v1',days:days.map((d,i)=>({date:d,kind:'session',session:{date:d,closeAtUtc:d+'T21:00:00Z',previousDate:i?days[0]:'2026-10-30',regular:true,early:false}}))},listing:{instrumentId:'F',mappingVersion:'v1',firstSession:'2026-10-30',lastSession:null,version:'v1'},record:null},bars,actions:{instrumentId:'F',mappingVersion:'v1',version:'v1',sourceId:'fixture-actions',dataKind:'fixture',start:days[0],end:days[1],days:days.map(d=>({date:d,coverage:'verified',events:[]}))}};
}
test('fixture input revalidates coverage, rejects actual data and handles whole-share split',()=>{
 const a=fixture(),c=config({start:a.request.start,end:a.request.end,allocations:[{id:'F',bps:10000}]});
 const r=simulateStrategy({kind:'offline-fixture',assets:[a]},c);expect(r.source).toBe('offline-fixture');expect(r.valueCents).toBe(10000);
 expect(()=>simulateStrategy({kind:'offline-fixture',assets:[{...a,bars:a.bars.slice(1)}]},c)).toThrow();
 expect(()=>simulateStrategy({kind:'offline-fixture',assets:[{...a,bars:a.bars.map(b=>({...b,dataKind:'provider'}))}]},c)).toThrow();
 const split:AssetHistoryInput={...a,bars:[a.bars[0],{...a.bars[1],closeDecimal:'5.00',continuity:'affected'}],actions:{...a.actions,days:[a.actions.days[0],{...a.actions.days[1],events:[{id:'split',kind:'split',effectiveDate:a.request.end,knownAtUtc:'2026-11-01T00:00:00Z',newShares:2,oldShares:1}]}]}};
 const sr=simulateStrategy({kind:'offline-fixture',assets:[split]},c);expect(sr.points[1].units).toEqual([20]);expect(sr.valueCents).toBe(10000);expect(sr.returnPct).toBeCloseTo(0,12);
 const reverse:AssetHistoryInput={...split,actions:{...split.actions,days:[split.actions.days[0],{...split.actions.days[1],events:[{id:'reverse',kind:'split',effectiveDate:a.request.end,knownAtUtc:'2026-11-01T00:00:00Z',newShares:1,oldShares:3}]}]}};
 expect(()=>simulateStrategy({kind:'offline-fixture',assets:[reverse]},c)).toThrow('단주');
 const adjusted:AssetHistoryInput={...a,request:{...a.request,basis:'split_dividend_adjusted'},bars:a.bars.map(b=>({...b,priceBasis:'split_dividend_adjusted'}))};expect(()=>simulateStrategy({kind:'offline-fixture',assets:[adjusted]},c)).toThrow();
});

test('dividend entitlement on ex-date is valued but not spendable until pay date; optional reinvest',()=>{
 const a=fixture(),days=['2026-11-02','2026-11-03','2026-11-04'];
 const x:AssetHistoryInput={...a,request:{...a.request,end:days[2],nowUtc:'2026-11-05T01:00:00Z',calendar:{...a.request.calendar,days:days.map((d,i)=>({date:d,kind:'session',session:{date:d,closeAtUtc:d+'T21:00:00Z',previousDate:i?days[i-1]:'2026-10-30',regular:true,early:false}}))}},bars:days.map((d,i)=>({...a.bars[0],sessionDateET:d,closeDecimal:i?'9.00':'10.00',fetchedAtUtc:'2026-11-05T00:00:00Z',continuity:i===1?'affected':'verified'})),actions:{...a.actions,end:days[2],days:days.map((d,i)=>({date:d,coverage:'verified',events:i===1?[{id:'div',kind:'cash_dividend',effectiveDate:d,payDate:days[2],knownAtUtc:'2026-11-01T00:00:00Z',currency:'USD',amountPerShare:'1.00'}]:[]}))}};
 const c=config({start:days[0],end:days[2],allocations:[{id:'F',bps:10000}]});
 const r=simulateStrategy({kind:'offline-fixture',assets:[x]},c);expect(r.points[1]).toMatchObject({cashCents:0,receivableCents:1000,valueCents:10000,dividendsPaidCents:0});expect(r.points[2]).toMatchObject({cashCents:1000,receivableCents:0,valueCents:10000,dividendsPaidCents:1000});expect(r.returnPct).toBeCloseTo(0,12);
 const reinvest=simulateStrategy({kind:'offline-fixture',assets:[x]},{...c,dividendPolicy:'reinvest'});expect(reinvest.points[2]).toMatchObject({cashCents:100,units:[11],valueCents:10000});expect(reinvest.contributedCents).toBe(10000);
});
