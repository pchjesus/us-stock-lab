import {test,expect} from '@playwright/test';
import {simulateStrategy,type StrategyConfig} from '../src/backtest2/engine';
import {strategyMetrics} from '../src/backtest2/metrics';
const days=['2026-01-02','2026-01-05','2026-01-06','2026-01-07'];
const points=[1000,1100,990,1089].map((closeCents,i)=>({date:days[i],closeCents}));
const c:StrategyConfig={start:days[0],end:days[3],initialCents:10000,monthlyCents:0,allocations:[{id:'A',bps:10000}],cashBps:0,rebalance:'none',feeCents:0,slippageBps:0};
test('AN2 identical benchmark beta and correlation 1, alpha 0, tracking 0; missing rates and dates explicit',()=>{
 const r=simulateStrategy({kind:'synthetic',series:[{id:'A',points}]},c),m=strategyMetrics(r,{id:'B',points},0,252);
 expect(m.metrics.Beta.value).toBeCloseTo(1,10);expect(m.metrics.Correlation.value).toBeCloseTo(1,10);expect(m.metrics.Alpha.value).toBeCloseTo(0,10);expect(m.metrics['Tracking Error'].value).toBeCloseTo(0,10);
 expect(m.metrics.TWR.value).toBeCloseTo(.089,10);expect(m.metrics.MDD.value).toBeCloseTo(-.1,10);expect(m.metrics.Volatility.value).not.toBeNull();expect(m.metrics.Sharpe.value).not.toBeNull();expect(m.metrics.Sortino.value).not.toBeNull();
 const absent=strategyMetrics(r,{id:'B',points:points.slice(1)},null,null);expect(absent.metrics.Beta.value).toBeNull();expect(absent.metrics.Sharpe.value).toBeNull();expect(absent.benchmarkIndex).toBeNull();
});
test('zero variance and short history do not invent risk metrics; initial costs affect XIRR/TWR',()=>{
 const flat=points.map(p=>({...p,closeCents:1000}));const r=simulateStrategy({kind:'synthetic',series:[{id:'A',points:flat}]},{...c,feeCents:100});
 const m=strategyMetrics(r,{id:'B',points:flat},0,252);expect(m.metrics.TWR.value).toBeCloseTo(-.01,10);expect(m.metrics.XIRR.value).not.toBeNull();expect(m.metrics.Sharpe.value).toBeNull();expect(m.metrics.Beta.value).toBeNull();
 const short=simulateStrategy({kind:'synthetic',series:[{id:'A',points:flat.slice(0,2)}]},{...c,end:days[1]});expect(strategyMetrics(short,null,0,252).metrics.Volatility.value).toBeNull();
});
test('advanced workspace calculates, clones, compares and exports without touching existing account',async({page})=>{
 await page.goto('/?ux3=0#backtest');await page.getByRole('button',{name:'심화 전략 실험실 열기'}).click();
 await expect(page.getByRole('heading',{name:'전략 실험실',exact:true})).toBeVisible();
 const before=await page.evaluate(()=>localStorage.getItem('us-stock-lab.account.v1'));
 await page.getByRole('button',{name:'심화 전략 A 계산'}).click();
 await expect(page.getByRole('alert')).toHaveCount(0);
 await expect(page.getByRole('region',{name:'전문 성과 분석'})).toContainText('Sharpe');
 await page.getByRole('button',{name:'다른 전략으로 복제'}).click();await page.getByRole('button',{name:'전략 B',exact:true}).click();
 await page.getByText('심화 조건 · 비용 및 벤치마크',{exact:true}).click();await page.getByLabel('리밸런싱').selectOption('monthly');await page.getByRole('button',{name:'심화 전략 B 계산'}).click();
 await expect(page.getByRole('img',{name:'합성 전략 누적 수익률 공통 축'})).toBeVisible();
 await expect(page.getByRole('region',{name:'전문 성과 분석'})).toContainText('전략 B');
 const download=page.waitForEvent('download');await page.getByRole('button',{name:'날짜별 결과 CSV 내보내기'}).click();expect((await download).suggestedFilename()).toBe('synthetic-backtest-B.csv');
 for(const width of [320,390,768,1440]){await page.setViewportSize({width,height:900});expect(await page.evaluate(()=>document.documentElement.scrollWidth-innerWidth)).toBeLessThanOrEqual(0)}
 expect(await page.evaluate(()=>localStorage.getItem('us-stock-lab.account.v1'))).toBe(before);
 await page.getByRole('button',{name:'기존 백테스트로 돌아가기'}).click();await expect(page.getByRole('heading',{name:'합성 포트폴리오 백테스트'})).toBeVisible();
});
