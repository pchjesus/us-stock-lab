import {test,expect} from '@playwright/test';
import {mkdirSync} from 'node:fs';
import {accountKey,marketPrices} from '../src/accountStore';
import {applyTrade,emptyAccount,valuation} from '../src/trading';
const prices=marketPrices();
const seed=JSON.stringify({version:1,generation:'journey-v1-roles',trades:[
 {id:'j1',symbol:'AAPL',side:'buy',quantity:12,price:prices.AAPL,time:'2026-11-11T10:00:00Z'},
 {id:'j2',symbol:'VOO',side:'buy',quantity:5,price:prices.VOO,time:'2026-11-11T10:01:00Z'},
 {id:'j3',symbol:'SCHD',side:'buy',quantity:8,price:prices.SCHD,time:'2026-11-11T10:02:00Z'},
 {id:'j4',symbol:'AAPL',side:'sell',quantity:2,price:prices.AAPL,time:'2026-11-12T10:00:00Z'}
]});
const base='/?journeyLab=1';
function acct(){return (JSON.parse(seed) as {trades:Parameters<typeof applyTrade>[1][]}).trades.reduce(applyTrade,emptyAccount());}
function install(page:any){return page.addInitScript(({key,raw}:{key:string;raw:string})=>localStorage.setItem(key,raw),{key:accountKey,raw:seed});}

test('approved journey is the production default while explicit comparison mode remains available',async({page})=>{
 await page.goto('/#home');await expect(page.locator('.journey-home')).toBeVisible();
 await page.goto('/#portfolio');await expect(page.locator('.journey-portfolio')).toBeVisible();
 await page.goto('/#portfolio/analysis');await expect(page.locator('.journey-analysis')).toBeVisible();
 await page.goto(base+'#home');await expect(page.locator('.journey-home')).toBeVisible();
 await page.goto('/?journeyLab=0#home');await expect(page.locator('.home-dashboard')).toBeVisible();
 await page.goto('/?journeyLab=0#portfolio');await expect(page.locator('.journey-portfolio')).toHaveCount(0);
 await page.goto('/?journeyLab=0#portfolio/analysis');await expect(page.locator('.journey-analysis')).toHaveCount(0);
 await page.goto('/?journeyLab=0&portfolioLab=1&analysisLab=1#portfolio/analysis');await expect(page.locator('.portfolio-analysis-v2')).toBeVisible();
 await page.goto('/?journeyLab=1&ui=legacy#portfolio/analysis');await expect(page.locator('.journey-analysis')).toHaveCount(0);
});

test('three pages visibly fulfill distinct tasks instead of repeating first-fold cards',async({page})=>{
 await install(page);
 await page.goto(base+'#home');
 const home=page.locator('.journey-home');
 await expect(home.getByRole('heading',{name:'오늘의 투자 허브'})).toBeVisible();
 await expect(home.getByRole('heading',{name:'시장부터 확인하기'})).toBeVisible();
 await expect(home.getByRole('heading',{name:'어디서 이어갈까?'})).toBeVisible();
 await expect(home.locator('.home-index')).toHaveCount(3);
 await expect(home.getByRole('region',{name:'홈 계좌 요약'})).toBeVisible();
 await expect(home.locator('.pw-holdings-table')).toHaveCount(0);
 await expect(home.locator('.aw-risk-stats')).toHaveCount(0);
 await home.getByRole('link',{name:/내 보유 종목 관리/}).click();
 await expect(page).toHaveURL(/#portfolio$/);
 const portfolio=page.locator('.journey-portfolio');
 await expect(portfolio.getByRole('heading',{name:'내 포트폴리오'})).toBeVisible();
 await expect(portfolio.getByRole('region',{name:'보유 종목',exact:true})).toBeVisible();
 await portfolio.getByRole('group',{name:'보유 종목 보기 방식'}).getByRole('button',{name:'목록'}).click();
 await expect(portfolio.locator('.pw-holdings-table tbody tr')).toHaveCount(3);
 await expect(portfolio.locator('.pw-history .pw-trade')).toHaveCount(4);
 await expect(portfolio.locator('.pw-net-worth')).toHaveCount(0);
 await expect(portfolio.locator('.pw-allocation')).toHaveCount(0);
 await expect(portfolio.locator('.pw-concentration')).toHaveCount(0);
 await portfolio.getByRole('link',{name:'비중·위험 분석 ↗'}).click();
 await expect(page).toHaveURL(/#portfolio\/analysis$/);
 const analysis=page.locator('.journey-analysis');
 await expect(analysis.getByRole('heading',{name:'내 투자를 분석하고 실험하기'})).toBeVisible();
 await expect(analysis.getByRole('tab',{name:/구성·집중도/})).toHaveAttribute('aria-selected','true');
 await expect(analysis.getByRole('region',{name:'자산 구성 분석'})).toBeVisible();
 await expect(analysis.getByRole('region',{name:'포트폴리오 집중도'})).toBeVisible();
 await expect(analysis.locator('.pw-holdings-table')).toHaveCount(0);
 await expect(analysis.locator('.pw-net-worth')).toHaveCount(0);
 await expect(analysis.locator('.aw-hero')).toHaveCount(0);
});

test('shared account labels and values stay identical between pages and leave ledger unchanged',async({page})=>{
 await install(page);
 const amount=valuation(acct(),prices).total;
 const dollar=new Intl.NumberFormat('en-US',{style:'currency',currency:'USD'}).format(amount/100);
 const before=seed;
 for(const [route,label] of [['home','홈 계좌 요약'],['portfolio','관리 대상 계좌'],['portfolio/analysis','분석 대상 계좌']] as const){
  await page.goto(base+'#'+route);
  const region=page.getByRole('region',{name:label});
  await expect(region).toContainText(dollar);
  await expect(region).toContainText('합성 계좌');
  expect(await page.evaluate(key=>localStorage.getItem(key),accountKey)).toBe(before);
 }
 await page.goto(base+'#portfolio');await page.getByRole('group',{name:'보유 종목 보기 방식'}).getByRole('button',{name:'카드'}).click();
 await expect(page.locator('.pw-position-card')).toHaveCount(3);
 await page.getByLabel('보유 종목 검색').fill('VOO');
 await expect(page.locator('.pw-position-card')).toHaveCount(1);
 expect(await page.evaluate(key=>localStorage.getItem(key),accountKey)).toBe(before);
});

test('analysis switch works, supports arrow keys, and never rewrites account for what-if',async({page})=>{
 await install(page);await page.goto(base+'#portfolio/analysis');
 const tabs=page.getByRole('tablist',{name:'분석 도구 선택'});
 await tabs.getByRole('tab',{name:/비중 변경 실험/}).click();
 await expect(page.getByRole('region',{name:'비중 변경 시뮬레이션'})).toBeVisible();
 await expect(page.getByRole('region',{name:'보유 종목'})).toHaveCount(0);
 const sandbox=page.getByRole('region',{name:'비중 변경 시뮬레이션'});
 await sandbox.getByRole('button',{name:'보유 종목 균등 비중'}).click();
 await sandbox.getByRole('button',{name:'변경 전후 비교'}).click();
 await expect(sandbox.locator('.aw-comparison')).toBeVisible();
 expect(await page.evaluate(key=>localStorage.getItem(key),accountKey)).toBe(seed);
 const second=tabs.getByRole('tab',{name:/비중 변경 실험/});await second.focus();await page.keyboard.press('ArrowRight');
 await expect(tabs.getByRole('tab',{name:/성과 데이터 검증/})).toHaveAttribute('aria-selected','true');
 await expect(page.getByLabel('과거 평가액 CSV')).toBeVisible();
 await page.keyboard.press('Home');
 await expect(tabs.getByRole('tab',{name:/구성·집중도/})).toHaveAttribute('aria-selected','true');
 await expect(page.getByRole('region',{name:'자산 구성 분석'})).toBeVisible();
});

test('cash-only route shows relevant next step, never imaginary portfolio risk',async({page})=>{
 await page.goto(base+'#home');await expect(page.getByRole('region',{name:'홈 계좌 요약'})).toContainText('$100,000.00');
 await page.goto(base+'#portfolio');await expect(page.locator('.pw-holdings .pw-empty')).toBeVisible();
 await page.goto(base+'#portfolio/analysis');await expect(page.getByRole('heading',{name:/분석할 보유 종목이 없어/})).toBeVisible();
 await expect(page.locator('.aw-risk-stats')).toHaveCount(0);
 await page.getByRole('tab',{name:/성과 데이터 검증/}).click();await expect(page.getByLabel('과거 평가액 CSV')).toBeVisible();
 await page.goto(base+'#backtest');await expect(page.getByRole('button',{name:'내 포트폴리오 가져오기'}).first()).toBeVisible();
});

test('portfolio shows a compact ring and top-holdings bars while deep analysis retains all controls',async({page})=>{
 await install(page);
 const a=acct(),v=valuation(a,prices);
 const expectedCashPct=(a.cash/v.total*100).toFixed(2)+'%';
 const expectedInvested=((v.total-a.cash)/v.total*100).toFixed(2)+'%';
 for(const width of [320,390,768,1440]){
  await page.setViewportSize({width,height:940});
  await page.goto('/#portfolio');
  const snapshot=page.getByRole('region',{name:'내 자산 비중 한눈에'});
  await expect(snapshot).toBeVisible();
  await expect(snapshot.getByRole('heading',{name:'내 자산 비중 한눈에'})).toBeVisible();
  const donut=snapshot.getByRole('img',{name:/종목과 현금 구성/});
  await expect(donut).toHaveAttribute('aria-label',new RegExp('현금 '+expectedCashPct.replace('.','\\.')));
  await expect(snapshot.locator('.pw-ring-center-number')).toContainText(expectedInvested);
  await expect(snapshot.locator('.journey-quick-legend')).toContainText('AAPL');
  await expect(snapshot.locator('.journey-quick-legend')).toContainText('VOO');
  await expect(snapshot.locator('.journey-quick-leaders .pw-mini-row')).toHaveCount(3);
  await expect(snapshot).toContainText('ETF 내부 종목');
  await expect(page.locator('.journey-portfolio .pw-concentration')).toHaveCount(0);
  await expect(page.locator('.journey-portfolio .pw-dashboard-row')).toHaveCount(0);
  const box=await snapshot.boundingBox();
  expect(box?.width).toBeGreaterThan(160);
  expect(await page.evaluate(()=>document.documentElement.scrollWidth-innerWidth),'portfolio overflow at '+width).toBeLessThanOrEqual(0);
  expect(await page.evaluate(key=>localStorage.getItem(key),accountKey)).toBe(seed);
 }
 await page.getByRole('region',{name:'내 자산 비중 한눈에'}).getByRole('link',{name:'자세한 구성 분석 ↗'}).click();
 await expect(page).toHaveURL(/#portfolio\/analysis$/);
 await expect(page.getByRole('tab',{name:/비중 변경 실험/})).toBeVisible();
 await expect(page.getByRole('region',{name:'자산 구성 분석'})).toBeVisible();
});
test('100% cash portfolio still has an accurate visible allocation ring and no fictitious holdings',async({page})=>{
 await page.goto('/#portfolio');
 const snapshot=page.getByRole('region',{name:'내 자산 비중 한눈에'});
 await expect(snapshot.getByRole('img',{name:/현금 100\.00%/})).toBeVisible();
 await expect(snapshot.locator('.pw-ring-center-number')).toContainText('0.00%');
 await expect(snapshot).toContainText('현재는 현금만 보유');
 await expect(snapshot.locator('.pw-mini-row')).toHaveCount(0);
});

test('currency switch applies same values and actual status disclosure across all screens',async({page})=>{
 await install(page);await page.goto(base+'#portfolio');await page.getByRole('group',{name:'표시 통화 전환'}).getByRole('button',{name:/원화/}).click();
 const converted=await page.getByRole('region',{name:'관리 대상 계좌'}).textContent();
 expect(converted).toContain('₩');
 await page.goto(base+'#home');await expect(page.getByRole('region',{name:'홈 계좌 요약'})).toContainText('₩');
 await page.goto(base+'#portfolio/analysis');await expect(page.getByRole('region',{name:'분석 대상 계좌'})).toContainText('₩');
 expect(await page.evaluate(key=>localStorage.getItem(key),accountKey)).toBe(seed);
});

test('breakpoints 320 to 1600 remain usable with tab, holdings list and market data',async({page})=>{
 test.setTimeout(120000);await install(page);
 const errors:string[]=[];page.on('pageerror',e=>errors.push(e.message));
 for(const width of [320,390,768,1024,1440,1600]){
  await page.setViewportSize({width,height:900});
  for(const route of ['home','portfolio','portfolio/analysis']){
   await page.goto(base+'#'+route);
   const root=route==='home'?'.journey-home':route==='portfolio'?'.journey-portfolio':'.journey-analysis';
   await expect(page.locator(root)).toBeVisible();
   expect(await page.evaluate(()=>document.documentElement.scrollWidth-innerWidth),'Overflow '+width+' '+route).toBeLessThanOrEqual(0);
  }
  await page.getByRole('tab',{name:/비중 변경 실험/}).click();
  expect(await page.evaluate(()=>document.documentElement.scrollWidth-innerWidth),'Scenario overflow '+width).toBeLessThanOrEqual(0);
 }
 expect(errors).toEqual([]);
});

test('reduced motion and visible focus states',async({page})=>{
 await page.emulateMedia({reducedMotion:'reduce'});await install(page);await page.goto(base+'#portfolio/analysis');
 await page.getByRole('tab',{name:/비중 변경 실험/}).click();
 const el=page.locator('.journey-analysis-panel');
 await expect(el).toBeVisible();
 expect(await el.evaluate(node=>getComputedStyle(node).animationName)).toBe('none');
 const link=page.getByRole('link',{name:/백테스팅 열기/});await link.focus();await expect(link).toBeFocused();
});


test('main content panels are never mistaken for global fixed sidebar, and charts retain 200px constraints',async({page})=>{
 await install(page);
 for(const width of [390,1440]){
  await page.setViewportSize({width,height:960});
  await page.goto(base+'#home');
  const market=page.locator('.journey-home-market'),next=page.locator('.journey-home-next');
  await expect(market).toBeVisible();await expect(next).toBeVisible();
  expect(await next.evaluate(e=>e.tagName)).toBe('SECTION');
  expect(await next.evaluate(e=>getComputedStyle(e).position)).not.toBe('fixed');
  const m=await market.boundingBox(),n=await next.boundingBox();
  expect(m&&n).toBeTruthy();
  if(width>1000)expect(n!.x).toBeGreaterThan(m!.x+m!.width-2);
  else expect(n!.y).toBeGreaterThan(m!.y+m!.height-2);
  await page.goto(base+'#portfolio');
  const history=page.locator('.pw-history'),assist=page.locator('.journey-portfolio-assist');
  await expect(history).toBeVisible();await expect(assist).toBeVisible();
  expect(await assist.evaluate(e=>e.tagName)).toBe('SECTION');
  expect(await assist.evaluate(e=>getComputedStyle(e).position)).not.toBe('fixed');
  const h=await history.boundingBox(),a=await assist.boundingBox();
  if(width>1000)expect(a!.x).toBeGreaterThan(h!.x+h!.width-2);
  else expect(a!.y).toBeGreaterThan(h!.y+h!.height-2);
  await page.goto(base+'#portfolio/analysis');
  const svg=page.locator('.journey-analysis .aw-donut');
  await expect(svg).toBeVisible();
  const svgBox=await svg.boundingBox();
  expect(svgBox!.width).toBeLessThanOrEqual(210);
  expect(svgBox!.width).toBeGreaterThan(110);
  expect(await page.locator('.journey-analysis .aw-dist-body').evaluate(e=>getComputedStyle(e).display)).toBe('grid');
  expect(await page.locator('.journey-analysis .aw-risk-stats').evaluate(e=>getComputedStyle(e).display)).toBe('grid');
  expect(await page.evaluate(()=>document.documentElement.scrollWidth-innerWidth)).toBeLessThanOrEqual(0);
 }
});


test('market prices are horizontal and holdings default to cards on small screens without overriding saved list choice',async({page})=>{
 await install(page);
 await page.setViewportSize({width:390,height:900});
 await page.goto(base+'#home');
 const market=page.locator('.journey-home-market');
 await expect(market.locator('.home-index')).toHaveCount(3);
 for(const price of await market.locator('.home-index-value').all()){
  const state=await price.evaluate(e=>({whiteSpace:getComputedStyle(e).whiteSpace,height:e.getBoundingClientRect().height,width:e.getBoundingClientRect().width}));
  expect(state.whiteSpace).toBe('nowrap');
  expect(state.height).toBeLessThan(60);
  expect(state.width).toBeGreaterThan(55);
 }
 await page.goto(base+'#portfolio');
 await expect(page.locator('.pw-position-card')).toHaveCount(3);
 await page.getByRole('group',{name:'보유 종목 보기 방식'}).getByRole('button',{name:'목록'}).click();
 await expect(page.locator('.pw-holdings-table tbody tr')).toHaveCount(3);
 await page.reload();
 await expect(page.locator('.pw-holdings-table tbody tr')).toHaveCount(3);
 expect(await page.evaluate(key=>localStorage.getItem(key),accountKey)).toBe(seed);
});

test('capture three distinct screens and analysis modes on desktop and mobile',async({page},info)=>{
 test.setTimeout(120000);
 mkdirSync('work/journey-v1/captures',{recursive:true});
 await install(page);
 const width=info.project.name==='mobile'?390:1440;
 await page.setViewportSize({width,height:970});
 for(const [route,name] of [['home','home'],['portfolio','holdings'],['portfolio/analysis','analysis-allocation']] as const){
  await page.goto(base+'#'+route);
  await page.screenshot({path:'work/journey-v1/captures/'+info.project.name+'-'+width+'-'+name+'.png',fullPage:true,animations:'disabled'});
 }
 for(const [tab,name] of [['비중 변경 실험','analysis-scenario'],['성과 데이터 검증','analysis-csv']] as const){
  await page.getByRole('tab',{name:new RegExp(tab)}).click();
  await page.screenshot({path:'work/journey-v1/captures/'+info.project.name+'-'+width+'-'+name+'.png',fullPage:true,animations:'disabled'});
 }
});
