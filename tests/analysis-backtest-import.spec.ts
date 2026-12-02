import {test,expect} from '@playwright/test';
import {mkdirSync} from 'node:fs';
import {marketPrices,accountKey} from '../src/accountStore';
import {applyTrade,emptyAccount,valuation} from '../src/trading';
import {importPortfolioPreset,copyAccountWeights,symbols,dates} from '../src/backtest';
import type {AccountView} from '../src/TradingUI';
const prices=marketPrices();
const fixture=JSON.stringify({version:1,generation:'analysis-ui-v2',trades:[
 {id:'aapl-v2',symbol:'AAPL',side:'buy',quantity:8,price:prices.AAPL,time:'2026-11-01T01:00:00Z'},
 {id:'voo-v2',symbol:'VOO',side:'buy',quantity:5,price:prices.VOO,time:'2026-11-01T02:00:00Z'},
 {id:'schd-v2',symbol:'SCHD',side:'buy',quantity:12,price:prices.SCHD,time:'2026-11-01T03:00:00Z'}
]});
const base='/?ux3=0&journeyLab=0&portfolioLab=1&analysisLab=1&backtestImport=1';
function accountFromFixture(){return (JSON.parse(fixture) as {trades:Parameters<typeof applyTrade>[1][]}).trades.reduce(applyTrade,emptyAccount());}
function seed(page:any){return page.addInitScript(({key,raw}:{key:string;raw:string})=>localStorage.setItem(key,raw),{key:accountKey,raw:fixture});}
test('pure portfolio preset imports exact current weights and total but never reproduces trades',()=>{
 const account=accountFromFixture();
 const view={loaded:{account,token:fixture},prices,error:'',userId:null} as unknown as AccountView;
 const preset=importPortfolioPreset(view);
 expect(preset.initialCents).toBe(valuation(account,prices).total);
 expect(preset.weights).toEqual(copyAccountWeights(view));
 expect(preset.weights.reduce((a,b)=>a+b,0)).toBe(10000);
 expect(preset.securities).toBe(3);
 expect(preset.importedSymbols).toEqual(['AAPL','VOO','SCHD']);
 expect(preset.source).toBe('synthetic-current-account');
 expect(account.trades).toHaveLength(3);
 expect(()=>importPortfolioPreset(view,{manual:true})).toThrow('수기 계좌');
 expect(()=>importPortfolioPreset({...view,loaded:null})).toThrow('불러온');
 expect(()=>importPortfolioPreset({...view,error:'RLS'})).toThrow('불러온');
 expect(()=>importPortfolioPreset({...view,userId:undefined})).toThrow('인증');
 expect(()=>importPortfolioPreset({...view,loaded:{account:emptyAccount(),token:null}})).toThrow('현금만 보유');
});
test('new analysis route is opt-in, previous analysis and approved portfolio remain unchanged',async({page})=>{
 await page.goto('/?journeyLab=0#portfolio/analysis');await expect(page.locator('.portfolio-analysis-v2')).toHaveCount(0);
 await expect(page.getByRole('heading',{name:'포트폴리오 분석실'})).toBeVisible();
 await page.goto(base+'#portfolio/analysis');await expect(page.locator('.portfolio-analysis-v2')).toBeVisible();
 await expect(page.getByRole('region',{name:'분석 가능한 보유 종목 없음'})).toBeVisible();
 await expect(page.getByRole('region',{name:'비중 변경 시뮬레이션'})).toHaveCount(0);
 await page.goto(base+'#portfolio');await expect(page.locator('.portfolio-workspace-v2')).toBeVisible();
 await page.goto('/#market');await expect(page.locator('.market-v3')).toBeVisible();
});
test('current allocation and HHI correctly derive from actual local synthetic account without writing it',async({page})=>{
 await seed(page);
 await page.goto(base+'#portfolio/analysis');
 const v=valuation(accountFromFixture(),prices);const usd=(c:number)=>new Intl.NumberFormat('en-US',{style:'currency',currency:'USD'}).format(c/100);
 await expect(page.getByRole('region',{name:'분석 대상 계좌'})).toContainText(usd(v.total));
 await expect(page.getByRole('region',{name:'분석 대상 계좌'})).toContainText('3개');
 await expect(page.getByRole('region',{name:'분석 대상 계좌'})).toContainText(usd(accountFromFixture().cash));
 const allocation=page.getByRole('region',{name:'자산 구성 분석'});
 await expect(allocation.getByRole('img',{name:/자산 구성/})).toHaveAttribute('aria-label',/현금/);
 await expect(allocation.locator('.aw-bar-item')).toHaveCount(4);
 await allocation.getByRole('group',{name:'자산 구성 분류'}).getByRole('button',{name:'주식·ETF·현금'}).click();
 await expect(allocation.locator('.aw-bar-item')).toHaveCount(3);
 await allocation.getByRole('group',{name:'자산 구성 분류'}).getByRole('button',{name:'표시 업종'}).click();
 await expect(allocation).toContainText('ETF 내부 섹터 미확인');
 await expect(page.getByRole('region',{name:'포트폴리오 집중도'})).toContainText('집중도 HHI');
 await expect(page.getByRole('region',{name:'포트폴리오 집중도'})).toContainText('상위 3종목');
 expect(await page.evaluate(key=>localStorage.getItem(key),accountKey)).toBe(fixture);
});
test('allocation scenario has 100% validation, equal-weight preset, no account mutation and resets on refresh',async({page})=>{
 await seed(page);await page.goto(base+'#portfolio/analysis');
 const region=page.getByRole('region',{name:'비중 변경 시뮬레이션'});
 await region.getByLabel('애플 (AAPL) 목표 비중 (%)').fill('20');
 await region.getByLabel('Vanguard S&P 500 ETF (VOO) 목표 비중 (%)').fill('30');
 await region.getByLabel('Schwab US Dividend Equity ETF (SCHD) 목표 비중 (%)').fill('10');
 await region.getByLabel('현금 목표 비중 (%)').fill('40');
 await expect(region.getByRole('button',{name:'변경 전후 비교'})).toBeEnabled();
 await region.getByRole('button',{name:'변경 전후 비교'}).click();
 await expect(region.locator('.aw-comparison')).toBeVisible();
 await expect(region.locator('.aw-composition-strip')).toHaveCount(2);
 await expect(region).toContainText('실제');
 await region.getByLabel('현금 목표 비중 (%)').fill('39');
 await expect(region.getByRole('button',{name:'변경 전후 비교'})).toBeDisabled();
 await expect(region.getByRole('status')).toContainText('100%');
 await region.getByRole('button',{name:'보유 종목 균등 비중'}).click();
 await expect(region.getByRole('button',{name:'변경 전후 비교'})).toBeEnabled();
 await region.getByRole('button',{name:'현재 비중'}).click();
 await expect(region.locator('.aw-comparison')).toHaveCount(0);
 expect(await page.evaluate(key=>localStorage.getItem(key),accountKey)).toBe(fixture);
 await page.reload();await expect(region.locator('.aw-comparison')).toHaveCount(0);
});
test('my portfolio importer populates A/B weights, initial capital and retains read-only account',async({page})=>{
 const errors:string[]=[],rpc:string[]=[];
 page.on('pageerror',e=>errors.push(e.message));page.on('request',r=>{if(r.url().includes('/rest/v1/rpc/'))rpc.push(r.url())});
 await seed(page);await page.goto(base+'#portfolio/analysis');
 await page.getByRole('link',{name:/백테스팅에서 내 포트폴리오 가져오기/}).click();
 await expect(page).toHaveURL(/#backtest$/);
 const a=page.getByRole('region',{name:'설정 A'});
 const b=page.getByRole('region',{name:'설정 B'});
 await expect(a.getByRole('button',{name:'내 포트폴리오 가져오기'})).toBeVisible();
 await a.getByRole('button',{name:'내 포트폴리오 가져오기'}).click();
 const v=valuation(accountFromFixture(),prices),dollar=(v.total/100).toFixed(2);
 await expect(a.getByLabel('초기 투자금 (USD)')).toHaveValue(dollar);
 await expect(a.getByLabel('A AAPL 비중')).not.toHaveValue('100');
 await expect(a.getByLabel('A VOO 비중')).not.toHaveValue('0');
 await expect(a.getByLabel('A 현금 비중')).not.toHaveValue('0');
 await expect(a.getByRole('status')).toContainText('과거 보유량');
 await expect(b.getByLabel('B AAPL 비중')).toHaveValue('100');
 await b.getByRole('button',{name:'내 포트폴리오 가져오기'}).click();
 await expect(b.getByLabel('초기 투자금 (USD)')).toHaveValue(dollar);
 await a.getByRole('button',{name:'설정 A 계산'}).click();
 await expect(a.getByRole('heading',{name:'설정 A 결과'})).toBeVisible();
 await expect(a).toContainText('합성 이력');
 expect(await page.evaluate(key=>localStorage.getItem(key),accountKey)).toBe(fixture);
 expect(rpc).toEqual([]);
 expect(errors).toEqual([]);
});
test('cash-only portfolio importer refuses without changing default settings',async({page})=>{
 await page.goto(base+'#backtest');
 const a=page.getByRole('region',{name:'설정 A'});
 await a.getByRole('button',{name:'내 포트폴리오 가져오기'}).click();
 await expect(a.getByRole('alert')).toContainText('현금만 보유');
 await expect(a.getByLabel('A AAPL 비중')).toHaveValue('100');
 await expect(a.getByLabel('초기 투자금 (USD)')).toHaveValue('10000');
});
test('analysis CSV studies external histories separately and leaves simulated account unchanged',async({page})=>{
 await seed(page);await page.goto(base+'#portfolio/analysis');
 const panel=page.locator('.performance-panel');
 await expect(panel).toBeVisible();
 await page.getByLabel('과거 평가액 CSV').setInputFiles({name:'study.csv',mimeType:'text/csv',buffer:Buffer.from('date,currency,source,value,flow,benchmark_return,risk_free_return\n2023-01-01,USD,synthetic,1000,0,,\n2024-01-01,USD,synthetic,1100,0,0.08,0.03\n2024-12-31,USD,synthetic,1045,0,-0.02,0.03')});
 await expect(panel).toContainText('4.50%');
 await expect(page.getByRole('region',{name:'분석 대상 계좌'})).toBeVisible();
 expect(await page.evaluate(key=>localStorage.getItem(key),accountKey)).toBe(fixture);
});

test('analysis title uses a content div and is never restyled as the app market header at any breakpoint',async({page})=>{
 for(const width of [320,390,768,1024,1440]){
  await page.setViewportSize({width,height:950});
  await page.goto(base+'#portfolio/analysis');
  const heading=page.locator('.portfolio-analysis-v2>.aw-header');
  await expect(heading).toBeVisible();
  await expect(heading.getByRole('heading',{name:'숫자로 읽는 내 포트폴리오'})).toBeVisible();
  expect(await heading.evaluate(el=>el.tagName)).toBe('DIV');
  const style=await heading.evaluate(el=>{
   const s=getComputedStyle(el);
   return {display:s.display,position:s.position,background:s.backgroundColor,border:s.borderBottomWidth,grid:s.gridTemplateColumns};
  });
  expect(style.display).toBe('flex');
  expect(style.position).not.toBe('fixed');
  expect(style.background).toBe('rgba(0, 0, 0, 0)');
  expect(style.border).toBe('0px');
  expect(await page.evaluate(()=>document.documentElement.scrollWidth-innerWidth),'header overflow at '+width).toBeLessThanOrEqual(0);
 }
});
test('cash-only account removes meaningless allocation controls and prioritizes a helpful next action',async({page})=>{
 await page.goto(base+'#portfolio/analysis');
 await expect(page.getByRole('region',{name:'분석 대상 계좌'})).toContainText('$100,000.00');
 const empty=page.getByRole('region',{name:'분석 가능한 보유 종목 없음'});
 await expect(empty.getByRole('heading',{name:/보유 종목이 생기면/})).toBeVisible();
 await expect(empty.getByRole('link',{name:/가상 종목 둘러보기/})).toHaveAttribute('href','#market');
 await expect(empty.getByRole('link',{name:/직접 비중을 정해 백테스팅/})).toHaveAttribute('href','#backtest');
 await expect(page.locator('.aw-risk-stats')).toHaveCount(0);
 await expect(page.locator('.aw-weights')).toHaveCount(0);
 await expect(page.getByLabel('과거 평가액 CSV')).toBeVisible();
});

test('viewport and keyboard at 320–1440px; capture analysis, scenario and backtest import screens',async({page},info)=>{
 test.setTimeout(120000);
 mkdirSync('work/analysis-v2/captures',{recursive:true});
 const w=info.project.name==='mobile'?390:1440;
 await seed(page);
 for(const width of [320,390,768,1024,1440]){
  await page.setViewportSize({width,height:940});await page.goto(base+'#portfolio/analysis');
  await expect(page.getByRole('region',{name:'비중 변경 시뮬레이션'})).toBeVisible();
  expect(await page.evaluate(()=>document.documentElement.scrollWidth-innerWidth),'analysis overflow at '+width).toBeLessThanOrEqual(0);
  await page.goto(base+'#backtest');
  await expect(page.getByRole('region',{name:'설정 A'})).toBeVisible();
  expect(await page.evaluate(()=>document.documentElement.scrollWidth-innerWidth),'backtest overflow at '+width).toBeLessThanOrEqual(0);
 }
 await page.setViewportSize({width:w,height:940});
 await page.goto(base+'#portfolio/analysis');
 await page.screenshot({path:'work/analysis-v2/captures/'+info.project.name+'-'+w+'-analysis.png',fullPage:true,animations:'disabled'});
 await page.getByRole('region',{name:'비중 변경 시뮬레이션'}).getByRole('button',{name:'보유 종목 균등 비중'}).click();
 await page.getByRole('region',{name:'비중 변경 시뮬레이션'}).getByRole('button',{name:'변경 전후 비교'}).click();
 await page.screenshot({path:'work/analysis-v2/captures/'+info.project.name+'-'+w+'-scenario.png',fullPage:true,animations:'disabled'});
 await page.goto(base+'#backtest');await page.getByRole('region',{name:'설정 A'}).getByRole('button',{name:'내 포트폴리오 가져오기'}).click();
 await page.screenshot({path:'work/analysis-v2/captures/'+info.project.name+'-'+w+'-backtest-import.png',fullPage:true,animations:'disabled'});
});
