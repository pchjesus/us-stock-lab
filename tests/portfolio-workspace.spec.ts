import {test,expect} from '@playwright/test';
import {mkdirSync} from 'node:fs';
import {accountKey,marketPrices} from '../src/accountStore';
import {valuation,applyTrade,emptyAccount} from '../src/trading';
const prices=marketPrices();
const doc=JSON.stringify({version:1,generation:'pw-v2-fixture',trades:[
 {id:'p-aapl',symbol:'AAPL',side:'buy',quantity:10,price:prices.AAPL,time:'2026-10-27T14:00:00Z'},
 {id:'p-voo',symbol:'VOO',side:'buy',quantity:5,price:prices.VOO,time:'2026-10-27T14:01:00Z'},
 {id:'p-msft',symbol:'MSFT',side:'buy',quantity:3,price:prices.MSFT,time:'2026-10-27T14:02:00Z'},
 {id:'p-sell',symbol:'AAPL',side:'sell',quantity:2,price:prices.AAPL,time:'2026-10-27T14:03:00Z'}
]});
const base='/?journeyLab=0&portfolioLab=1#portfolio';
function holdings(){
 return (JSON.parse(doc) as {trades:{id:string;symbol:string;side:'buy'|'sell';quantity:number;price:number;time:string}[]}).trades.reduce((a,t)=>applyTrade(a,t),emptyAccount());
}
test('portfolio v2 is opt-in, original approved default and market and detail stay intact',async({page})=>{
 await page.goto('/?journeyLab=0#portfolio');
 await expect(page.locator('.portfolio-workspace-v2')).toHaveCount(0);
 await expect(page.locator('.v1-portfolio-page')).toBeVisible();
 await page.goto('/?ui=v1#portfolio');
 await expect(page.locator('.portfolio-workspace-v2')).toHaveCount(0);
 await page.goto(base);
 await expect(page.locator('.portfolio-workspace-v2')).toBeVisible();
 await page.goto('/?portfolioLab=1#market');
 await expect(page.locator('.market-v3')).toBeVisible();
 await page.goto('/?portfolioLab=1#stock/AAPL');
 await expect(page.locator('.stock-workspace-v3')).toBeVisible();
});
test('asset summary, signed gain, 100% allocation and concentration derive from trading domain',async({page})=>{
 await page.addInitScript(({key,value})=>localStorage.setItem(key,value),{key:accountKey,value:doc});
 await page.goto(base);
 const account=holdings(),v=valuation(account,prices);
 const usd=(n:number)=>new Intl.NumberFormat('en-US',{style:'currency',currency:'USD'}).format(n/100);
 await expect(page.locator('.pw-net-worth')).toContainText(usd(v.total));
 await expect(page.locator('.pw-balance-change')).toContainText(usd(v.profit));
 await expect(page.locator('.pw-assets-grid')).toContainText(usd(account.cash));
 await expect(page.locator('.pw-assets-grid')).toContainText(usd(v.value));
 await expect(page.locator('.pw-allocation svg')).toHaveAttribute('aria-label',/AAPL/);
 await expect(page.locator('.pw-allocation svg')).toHaveAttribute('aria-label',/현금/);
 await expect(page.locator('.pw-mini-row')).toHaveCount(3);
 await expect(page.locator('.pw-holdings-table tbody tr')).toHaveCount(3);
 await expect(page.locator('.pw-history .pw-trade')).toHaveCount(4);
 await expect(page.locator('.pw-unavailable')).toContainText('기간 수익률');
});
test('holdings search, classification, sort and card/list settings are UI-only',async({page})=>{
 const errors:string[]=[];const rpc:string[]=[];
 page.on('pageerror',e=>errors.push(e.message));
 page.on('request',r=>{if(r.url().includes('/rest/v1/rpc/'))rpc.push(r.url());});
 await page.addInitScript(({key,value})=>localStorage.setItem(key,value),{key:accountKey,value:doc});
 await page.goto(base);
 const before=await page.evaluate(key=>localStorage.getItem(key),accountKey);
 await page.getByLabel('보유 종목 검색').fill('aap');
 await expect(page.locator('.pw-holdings-table tbody tr')).toHaveCount(1);
 await expect(page.locator('.pw-holdings-table tbody tr')).toContainText('AAPL');
 await page.getByLabel('보유 종목 검색').fill('');
 await page.getByLabel('보유 종목 분류').selectOption('ETF');
 await expect(page.locator('.pw-holdings-table tbody tr')).toHaveCount(1);
 await expect(page.locator('.pw-holdings-table tbody tr')).toContainText('VOO');
 await page.getByLabel('보유 종목 분류').selectOption('all');
 await page.getByLabel('보유 종목 정렬').selectOption('name');
 await expect(page.locator('.pw-holdings-table tbody tr').first()).toContainText('AAPL');
 const switcher=page.getByRole('group',{name:'보유 종목 보기 방식'});
 await switcher.getByRole('button',{name:'카드'}).click();
 await expect(page.locator('.pw-position-card')).toHaveCount(3);
 await expect(switcher.getByRole('button',{name:'카드'})).toHaveAttribute('aria-pressed','true');
 await page.reload();
 await expect(page.locator('.pw-position-card')).toHaveCount(3);
 await expect(switcher.getByRole('button',{name:'카드'})).toHaveAttribute('aria-pressed','true');
 await switcher.getByRole('button',{name:'목록'}).click();
 await expect(page.locator('.pw-holdings-table tbody tr')).toHaveCount(3);
 expect(await page.evaluate(key=>localStorage.getItem(key),accountKey)).toBe(before);
 expect(rpc).toEqual([]);
 expect(errors).toEqual([]);
});
test('transaction ledger unfolds complete verified fields and filters by side',async({page})=>{
 await page.addInitScript(({key,value})=>localStorage.setItem(key,value),{key:accountKey,value:doc});
 await page.goto(base);
 const history=page.locator('.pw-history');
 await expect(history.locator('.pw-trade')).toHaveCount(4);
 await history.getByLabel('거래 내역 유형 필터').selectOption('sell');
 await expect(history.locator('.pw-trade')).toHaveCount(1);
 await history.locator('.pw-trade summary').first().click();
 await expect(history.locator('.pw-trade dl')).toContainText('체결 후 현금잔고');
 await history.getByLabel('거래 내역 유형 필터').selectOption('buy');
 await expect(history.locator('.pw-trade')).toHaveCount(3);
 await history.getByLabel('거래 내역 유형 필터').selectOption('all');
 await expect(history.locator('.pw-trade')).toHaveCount(4);
});
test('local reset retains explicit destructive confirmation and cancel while preventing unintentional writes',async({page})=>{
 await page.addInitScript(({key,value})=>localStorage.setItem(key,value),{key:accountKey,value:doc});
 await page.goto(base);
 const original=await page.evaluate(key=>localStorage.getItem(key),accountKey);
 const danger=page.locator('.pw-safe-reset');
 await danger.locator('summary').click();
 await danger.getByRole('button',{name:'계좌 전체 초기화'}).click();
 const modal=page.getByRole('dialog',{name:'로컬 계좌 초기화 확인'});
 await expect(modal).toBeVisible();
 await expect(modal.getByRole('button',{name:'초기화 확정'})).toBeDisabled();
 await modal.getByRole('button',{name:'취소'}).click();
 await expect(modal).toHaveCount(0);
 expect(await page.evaluate(key=>localStorage.getItem(key),accountKey)).toBe(original);
});
test('empty account makes no synthetic profit time series and preserves empty states',async({page})=>{
 await page.goto(base);
 await expect(page.locator('.pw-net-worth')).toContainText('$100,000.00');
 await expect(page.locator('.pw-holdings .pw-empty')).toBeVisible();
 await expect(page.locator('.pw-history .pw-empty')).toBeVisible();
 await expect(page.locator('.pw-allocation svg')).toHaveAttribute('aria-label',/현금 100.00%/);
 await expect(page.locator('.pw-unavailable')).toContainText('샤프 비율');
});
test('320px to 1920px responsive equity table is scrollable within container and does not overflow page',async({page})=>{
 test.setTimeout(120000);
 await page.addInitScript(({key,value})=>localStorage.setItem(key,value),{key:accountKey,value:doc});
 const errors:string[]=[];page.on('pageerror',e=>errors.push(e.message));
 for(const width of [320,390,768,1024,1440,1920]){
  await page.setViewportSize({width,height:940});
  await page.goto(base);
  const sw=page.getByRole('group',{name:'보유 종목 보기 방식'});
  await sw.getByRole('button',{name:'목록'}).click();
  await expect(page.locator('.pw-holdings-table')).toBeVisible();
  expect(await page.evaluate(()=>document.documentElement.scrollWidth-innerWidth),'Overflow at '+width).toBeLessThanOrEqual(0);
  await sw.getByRole('button',{name:'카드'}).click();
  await expect(page.locator('.pw-position-card')).toHaveCount(3);
  expect(await page.evaluate(()=>document.documentElement.scrollWidth-innerWidth),'Cards overflow at '+width).toBeLessThanOrEqual(0);
 }
 expect(errors).toEqual([]);
});
test('reduced motion disables optional visual entry and retains keyboard focus',async({page})=>{
 await page.addInitScript(({key,value})=>localStorage.setItem(key,value),{key:accountKey,value:doc});
 await page.emulateMedia({reducedMotion:'reduce'});
 await page.goto(base);
 await page.getByRole('group',{name:'보유 종목 보기 방식'}).getByRole('button',{name:'카드'}).click();
 const cards=page.locator('.pw-cards');
 await expect(cards).toBeVisible();
 expect(await cards.evaluate(el=>getComputedStyle(el).animationName)).toBe('none');
 const search=page.getByLabel('보유 종목 검색');await search.focus();await expect(search).toBeFocused();
});
test('capture cards/list on desktop and mobile for actual visual review',async({page},info)=>{
 mkdirSync('work/portfolio-v2/captures',{recursive:true});
 const w=info.project.name==='mobile'?390:1440;
 await page.setViewportSize({width:w,height:960});
 await page.addInitScript(({key,value})=>localStorage.setItem(key,value),{key:accountKey,value:doc});
 await page.goto(base);
 for(const mode of ['목록','카드'] as const){
  await page.getByRole('group',{name:'보유 종목 보기 방식'}).getByRole('button',{name:mode}).click();
  await page.screenshot({path:'work/portfolio-v2/captures/'+info.project.name+'-'+w+'-'+mode+'.png',fullPage:true,animations:'disabled'});
 }
});
