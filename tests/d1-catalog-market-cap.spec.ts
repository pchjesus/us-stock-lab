import {test,expect} from '@playwright/test';
import {catalogPage} from '../src/catalogImport';
import {normalizeSec} from '../src/catalog';
import {validateFixtureCap,rankFixtureCaps,type CapIdentity,type CapObservation} from '../src/eod/marketCap';
import {discoveryFixture} from './discovery-fixture';
const identity=(id:string):CapIdentity=>({instrumentId:id,mappingVersion:'v1',providerId:'fictional',securityType:'common-stock',verified:true});
const obs=(id:string,amountUsd:string):CapObservation=>({dataKind:'fixture',identity:identity(id),currency:'USD',basis:'listed-class-outstanding',asOfDate:'2026-11-03',amountUsd,sourceId:'fixture-cap',method:'reported',priceDate:null,sharesDate:null});
const d='2026-11-03',source='fixture-cap';
test('candidate filter and stable global sort precede pagination with 50,000 fixture rows',()=>{
 const data=Array.from({length:50000},(_,i)=>[i+1,'Fixture '+i,'F'+String(i).padStart(5,'0'),i%2?'NYSE':'Nasdaq']);
 const list=normalizeSec({fields:['cik','name','ticker','exchange'],data},'2026-11-03T00:00:00Z',null).entries;
 const options={sort:'symbol-desc' as const,exchange:'NYSE',browseAll:true};
 const a=catalogPage(list,'',0,200,options),b=catalogPage(list,'',1,200,options);
 expect(a.total).toBe(25000);expect(a.entries[0].symbol).toBe('F49999');expect(a.entries.at(-1)?.symbol).toBe('F49601');expect(b.entries[0].symbol).toBe('F49599');
 expect(new Set([...a.entries,...b.entries].map(e=>e.id)).size).toBe(400);
 expect(catalogPage([...list].reverse(),'',0,200,options)).toEqual(a);
 expect(catalogPage(list,'',0).total).toBe(0);
 expect(catalogPage(list,'',Number.MAX_SAFE_INTEGER,200,options).entries).toEqual([]);
 expect(a.entries.every(e=>e.tradeEligible===false)).toBe(true);
});
test('symbol relevance, exchange filtering and nonsearchable rows',async()=>{
 const f=await discoveryFixture();const e=f.payload.entries;
 expect(catalogPage(e,'aapl',0).entries.map(x=>x.symbol)).toEqual(['AAPL','AAPL','AAPLX','ZZZ']);
 expect(catalogPage(e,'aapl',0,50,{exchange:'Nasdaq'}).entries).toHaveLength(1);
 expect(catalogPage(e.map(x=>({...x,searchable:false})),'aapl',0).total).toBe(0);
});
test('market cap exact ranking, unknown last and stable ties',()=>{
 const rows=[{identity:identity('b'),observation:obs('b','9007199254740993.01')},{identity:identity('a'),observation:obs('a','9007199254740993.00')},{identity:identity('c'),observation:obs('c','9007199254740993.00')},{identity:identity('z'),observation:null}];
 expect(rankFixtureCaps(rows,d,source,'desc').map(r=>r.id)).toEqual(['b','a','c','z']);expect(rankFixtureCaps(rows,d,source,'asc').map(r=>r.id)).toEqual(['a','c','b','z']);
 expect(()=>rankFixtureCaps([rows[0],rows[0]],d,source,'asc')).toThrow();
});
test('actual data, ETF AUM, old dates, wrong identity and unverifiable derived cap blocked',()=>{
 const a=identity('a'),v=obs('a','123.45');
 expect(validateFixtureCap(a,v,d,source,'offline_fixture').status).toBe('available');
 for(const x of [{...v,dataKind:'provider' as const},{...v,asOfDate:'2026-11-02'},{...v,sourceId:'other'},{...v,identity:identity('b')},{...v,amountUsd:'0'},{...v,amountUsd:'1e20'},{...v,method:'close-times-outstanding' as const}])expect(validateFixtureCap(a,x,d,source,'offline_fixture').status).toBe('unavailable');
 expect(validateFixtureCap({...a,securityType:'ETF'},v,d,source,'offline_fixture').status).toBe('unavailable');
 expect(validateFixtureCap(a,v,d,source,'pilot').status).toBe('unavailable');
});
test('candidate UI browse, filter, sort, reset and unavailable market cap remain read-only',async({page})=>{
 await page.goto('/#market');
 await page.getByRole('button',{name:'미국 종목 후보 탐색',exact:true}).click();
 await page.getByLabel('카탈로그 파일 가져오기').setInputFiles({name:'fixture.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(await discoveryFixture(260)))});
 const root=page.locator('.catalog-discovery');await expect(root).toContainText('전체 후보 260개');
 await page.getByRole('button',{name:'전체 후보 둘러보기'}).click();await expect(page.locator('.candidate-row')).toHaveCount(50);
 await page.getByLabel('후보 거래소 필터').selectOption('NYSE');await expect(page.locator('.candidate-row')).toHaveCount(5);
 await page.getByLabel('후보 정렬').selectOption('symbol-desc');await expect(page.locator('.candidate-row').first()).toContainText('ZZZ');
 for(const value of ['cap-desc','cap-asc']){const option=page.getByLabel('후보 정렬').locator('option[value="'+value+'"]');await expect(option).toHaveAttribute('disabled','');expect(await option.evaluate((el:HTMLOptionElement)=>el.disabled)).toBe(true);}
 await page.locator('.candidate-row').first().click();const detail=page.getByRole('region',{name:'읽기 전용 후보 상세'});await expect(detail).toContainText('시가총액');await expect(detail).toContainText('미제공');await expect(detail.locator('button,[href^="#stock"]')).toHaveCount(0);
 await page.getByRole('button',{name:'후보 필터 초기화'}).click();await expect(page.locator('.candidate-row')).toHaveCount(0);await expect(page.getByLabel('후보 거래소 필터')).toHaveValue('');await expect(detail).toHaveCount(0);
 for(const width of [320,390,768,1440]){await page.setViewportSize({width,height:900});expect(await page.evaluate(()=>document.documentElement.scrollWidth-innerWidth)).toBeLessThanOrEqual(0);}
});
