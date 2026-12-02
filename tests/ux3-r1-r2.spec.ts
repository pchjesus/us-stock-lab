import {test,expect} from '@playwright/test';
import {mkdirSync} from 'node:fs';
import {accountKey} from '../src/accountStore';

const url='/?ux3=1';
test('UX3 is the approved default while old BT1 remains available via explicit rollback',async({page})=>{
 await page.goto('/#backtest');
 await expect(page.getByRole('region',{name:'UX3 디자인 데모 선택'})).toBeVisible();
 await expect(page.getByRole('region',{name:'백테스팅 전략 입력'})).toBeVisible();
 await page.goto('/?ux3=0#backtest');
 await expect(page.getByRole('region',{name:'UX3 디자인 데모 선택'})).toHaveCount(0);
 await expect(page.getByRole('region',{name:'설정 A'})).toBeVisible();
 await page.goto(url+'#backtest');
 await expect(page.getByRole('heading',{name:'백테스팅',exact:true})).toBeVisible();
 await expect(page.getByRole('region',{name:'설정 A'})).toHaveCount(0);
 await expect(page.getByRole('region',{name:'백테스팅 전략 입력'})).toBeVisible();
 const analysis=page.locator('.v1-desktop-primary a[href="#portfolio/analysis"]');
 const tools=page.locator('.v1-desktop-tools a[href="#backtest"]');
 await expect(analysis).not.toHaveAttribute('aria-current','page');
 await expect(tools).toHaveAttribute('aria-current','page');
});
test('Basic-first calculator preserves valid zero monthly contribution and produces four KPIs and chart',async({page},testInfo)=>{
 await page.goto(url+'#backtest');
 const input=page.getByRole('region',{name:'백테스팅 전략 입력'});
 await expect(input.getByLabel('백테스팅 월 적립금')).toHaveValue('0');
 await expect(input.getByText('비중 합계: 100.00%')).toBeVisible();
 const weight=input.getByLabel('A '+ 'AAPL 비중');
 await weight.fill('0');
 await expect(weight).toBeVisible(); // Editing to zero must not remove the focused input.
 await weight.fill('100');
 await input.getByRole('button',{name:'백테스트 계산',exact:true}).click();
 const result=page.getByRole('region',{name:'백테스팅 계산 결과'});
 for(const metric of ['최종 평가액','누적 납입액','기간 수익률 (TWR)','최대 낙폭 (MDD)'])await expect(result.getByText(metric,{exact:true})).toBeVisible();
 await expect(result.getByRole('img',{name:'합성 전략 누적 수익률 공통 축'})).toBeVisible();
 mkdirSync('work/ux3-r1-r2/captures',{recursive:true});
 await page.screenshot({path:'work/ux3-r1-r2/captures/R2-basic-'+testInfo.project.name+'.png',fullPage:true});
 await input.getByRole('button',{name:/심화 설정/}).click();
 await expect(input.getByText('전략 B와 비교하기')).toBeVisible();
 await input.getByRole('checkbox',{name:'전략 B와 비교하기'}).check();
 await input.getByRole('button',{name:'전략 B 편집'}).click();
 await input.getByRole('button',{name:/백테스트 계산/}).click();
 await expect(result.getByText('전략 B',{exact:true})).toBeVisible();
 await expect(result.getByRole('img',{name:'합성 전략 누적 수익률 공통 축'})).toBeVisible();
 await page.screenshot({path:'work/ux3-r1-r2/captures/R2-advanced-'+testInfo.project.name+'.png',fullPage:true});
});
test('S0-S7 fixtures remain session-only, render safely and never change synthetic account',async({page},testInfo)=>{
 const document=JSON.stringify({version:1,generation:'ux3-protected',trades:[]});
 await page.addInitScript(({key,value})=>{localStorage.setItem(key,value);},{key:accountKey,value:document});
 const errors:string[]=[];const writes:string[]=[];
 page.on('pageerror',e=>errors.push(e.message));
 page.on('request',request=>{if(request.method()!=='GET'&&/\/rest\/v1\//.test(request.url()))writes.push(request.url())});
 await page.goto(url+'#home');
 const selector=page.getByLabel('UX3 시연 시나리오');
 for(const id of ['S0','S1','S2','S3','S4','S5','S6','S7']){
  await selector.selectOption(id);
  await expect(page.getByRole('region',{name:'가상 데이터 시연 화면'})).toBeVisible();
  await expect(page.getByText('SIMULATED · DESIGN DEMO / 실제 시세·계좌 아님',{exact:false}).first()).toBeVisible();
  for(const width of [320,390,768,1024,1440,1600]){
   await page.setViewportSize({width,height:900});
   const over=await page.evaluate(()=>document.documentElement.scrollWidth-innerWidth);
   expect(over,'Horizontal overflow '+id+' @ '+width+'px').toBeLessThanOrEqual(1);
  }
  if(id==='S1'||id==='S6'){
   await page.setViewportSize({width:390,height:844});
   await expect(page.locator('.v1-mobile-nav')).toBeVisible();
   await page.getByLabel('데모 종목 검색').fill('NOTFOUND');
   await expect(page.getByText('검색 결과가 없어요.')).toBeVisible();
   await page.getByLabel('데모 종목 검색').fill('');
  }
  if(id==='S1'||id==='S4'){
   mkdirSync('work/ux3-r1-r2/captures',{recursive:true});
   await page.setViewportSize({width:testInfo.project.name==='desktop'?1440:390,height:testInfo.project.name==='desktop'?1000:844});
   await page.screenshot({path:'work/ux3-r1-r2/captures/'+id+'-'+testInfo.project.name+'.png',fullPage:true});
   await page.setViewportSize({width:390,height:844});
   await page.screenshot({path:'work/ux3-r1-r2/captures/'+id+'-mobile-viewport-'+testInfo.project.name+'.png',fullPage:false});
  }
 }
 await selector.selectOption('S5');
 await page.goto(url+'#backtest');
 await expect(page.getByRole('region',{name:'백테스팅 전략 입력'})).toBeVisible();
 await expect(page.getByText('UX3-20261202-v1',{exact:false}).first()).toBeVisible();
 await expect(page.getByRole('button',{name:'내 포트폴리오 가져오기'})).toBeDisabled();
 await page.getByRole('button',{name:'백테스트 계산',exact:true}).click();
 await expect(page.getByText('최종 평가액')).toBeVisible();
 await page.getByLabel('UX3 시연 시나리오').selectOption('');
 await expect(page.getByRole('region',{name:'가상 데이터 시연 화면'})).toHaveCount(0);
 expect(await page.evaluate(key=>localStorage.getItem(key),accountKey)).toBe(document);
 expect(writes).toEqual([]);expect(errors).toEqual([]);
 await page.reload();
 await expect(page.getByLabel('UX3 시연 시나리오')).toHaveValue('');
 expect(await page.evaluate(key=>localStorage.getItem(key),accountKey)).toBe(document);
});
