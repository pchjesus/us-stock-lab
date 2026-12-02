import {ManualWorkspace} from './ManualUI';
import React,{useEffect,useState} from 'react';
import {createRoot} from 'react-dom/client';
import {instruments,quote,asOf,type Instrument} from './data';
import {useWatchlist} from './watchlist';
import {useAccount,Portfolio,type AccountView} from './TradingUI';
const AuthPanel=React.lazy(()=>import('./AuthPanel').then(module=>({default:module.AuthPanel})));
import {Learning} from './Learning';
import {PracticeReturn} from './learningPractice';
import {ExperienceLab} from './ExperienceLab';
import {BacktestLab} from './BacktestLab';
import {UX3Backtest} from './design/ux3/UX3Backtest';
import {UX3DemoBar,UX3DemoPreview} from './design/ux3/UX3DemoPreview';
import type {UX3ScenarioId} from './design/ux3/demoFixtures';
import {PortfolioAnalysis} from './PortfolioAnalysisUI';
import {PortfolioAnalysisWorkspace} from './design/v1/PortfolioAnalysisWorkspace';
import {StockDetail} from './StockDetail';
import {DetailLab} from './design/v1/DetailLab';
import {StockWorkspace} from './design/v1/StockWorkspace';
import {PortfolioWorkspace} from './design/v1/PortfolioWorkspace';
import {CatalogDiscovery} from './CatalogDiscovery';
import {MarketDiscovery} from './MarketDiscovery';
import {MarketLab} from './design/v1/MarketLab';
import {MarketHybrid} from './design/v1/MarketHybrid';
import {MarketDensity} from './design/v1/MarketDensity';
import type {LocalCatalog} from './catalogImport';
import {HomeDashboard} from './HomeDashboard';
import {JourneyHome} from './design/v1/JourneyHome';
import {JourneyAnalysis} from './design/v1/JourneyAnalysis';
import {useMarketInfo,IndicatorCards,MarketToolbar,CalendarPanel,NewsPanel} from './MarketPanels';
import {AccountModeControl,HeaderTools} from './UiPanels';
import {CurrencyProvider,DisplaySettings,useCurrency,displayFxLabel,CurrencyToggle} from './preferences';
import './style.css';
import {V1Navigation,V1PageContext} from './design/v1/Navigation';
import './design/v1/theme.css';
import './design/v1/sections.css';
import './design/v1/polish.css';
import './design/v1/market-lab.css';
import './design/v1/market-hybrid.css';
import './design/v1/market-density.css';
import './design/v1/detail-lab.css';
import './design/v1/stock-workspace.css';
import './design/v1/portfolio-workspace.css';
import './design/v1/portfolio-analysis-workspace.css';
import './design/v1/journey-roles.css';
import './design/ux3/ux3.css';
const manualTradingEnabled=import.meta.env.VITE_ENABLE_MANUAL_TRADING==='true';
// UI v1 is opt-in on this development branch. Financial logic and route contracts remain identical.
// Production defaults to the user-approved UI; historical reference builds are for regression only.
const uiParams=new URLSearchParams(window.location.search);
const approvedUi=uiParams.get('ui')===null&&import.meta.env.VITE_UI_REFERENCE!=='1';
const previewUiV1=approvedUi||uiParams.get('ui')==='v1';
// Approved UX3 R1/R2 is the default after release; ?ux3=0 is the rollback comparison. Demo selections remain memory-only.
const ux3Enabled=previewUiV1&&uiParams.get('ux3')!=='0'&&(approvedUi||uiParams.get('ux3')==='1'||import.meta.env.DEV);
// Design fixtures only exist in the explicit preview build, never on production Pages.
const ux3DemoEnabled=ux3Enabled&&(import.meta.env.DEV||import.meta.env.VITE_UX3_DEMO==='true');
// Approved three-screen journey is the production default; explicit journeyLab=0 keeps comparison routes available.
const journeyLab=previewUiV1&&(uiParams.get('journeyLab')==='1'||(approvedUi&&uiParams.get('journeyLab')!=='0'));
const tabs=[['home','홈','◫'],['market','시장','↗'],['portfolio','포트폴리오','▤'],['learn','학습','◷'],['settings','설정','⚙']] as const;
const money=(v:number)=>new Intl.NumberFormat('en-US',{style:'currency',currency:'USD'}).format(v);
function routeFromLocation(){const hash=location.hash.slice(1);return hash.includes('access_token=')||hash.startsWith('error=')||new URLSearchParams(location.search).has('code')?'settings':hash||'home';}
function App(){const account=useAccount();return <CurrencyProvider uid={account.userId}><Workspace account={account}/></CurrencyProvider>;}
function Workspace({account}:{account:AccountView}){const [manualOwner,setManualOwner]=useState('');const manual=manualTradingEnabled&&!!account.userId&&manualOwner===account.userId;useEffect(()=>{try{setManualOwner(account.userId&&localStorage.getItem('manual.mode.'+account.userId)==='manual'?account.userId:'');}catch{setManualOwner('');}},[account.userId]);const currency=useCurrency();const money=(dollars:number)=>currency.format(Math.round(dollars*100));const info=useMarketInfo();const [search,setSearch]=useState('');const [onlyWatch,setOnlyWatch]=useState(false);const [route,setRoute]=useState(routeFromLocation);const [collapsed,setCollapsed]=useState(()=>{try{return localStorage.getItem('sidebar.collapsed')==='true';}catch{return false;}});const {watch,toggle:toggleWatch,error:watchError}=useWatchlist(account.userId);const [notice,setNotice]=useState('');const [demoScenario,setDemoScenario]=useState<UX3ScenarioId|null>(null);
useEffect(()=>{const update=()=>setRoute(routeFromLocation());window.addEventListener('hashchange',update);return()=>{window.removeEventListener('hashchange',update);};},[]);
useEffect(()=>{if(!location.hash.includes('access_token=')&&!location.hash.startsWith('#error=')&&!new URLSearchParams(location.search).has('code'))return;
 const callbackError=location.hash.startsWith('#error=');
 void import('./auth').then(m=>m.getAuthClient()?.auth.getSession()).then(result=>{if(callbackError||result?.error||!result?.data.session)setNotice('로그인 링크를 확인하지 못했습니다. 새 링크를 요청하세요.');location.hash='settings';}).catch(()=>{setNotice('로그인 링크 처리 중 연결 오류가 발생했습니다.');location.hash='settings';});
},[]);

function toggle(symbol:string){void toggleWatch(symbol);}
const selected=instruments.find(s=>route===`stock/${s.symbol}`);const current=selected||['indices','calendar','news'].includes(route)?'market':route.startsWith('learn/')?'learn':(route==='portfolio/analysis'||route==='backtest')?'portfolio':route;
const [marketMode,setMarketMode]=useState<'supported'|'catalog'>('supported');const [localCatalog,setLocalCatalog]=useState<LocalCatalog|null>(null);useEffect(()=>{setLocalCatalog(null);},[account.userId]);
useEffect(()=>{if(route!=='market')setMarketMode('supported');},[route]);
const accountControls=<AccountModeControl manual={manual} uid={account.userId} enabled={manualTradingEnabled} onChange={mode=>{setManualOwner(mode==='manual'?account.userId??'':'');try{if(account.userId)localStorage.setItem('manual.mode.'+account.userId,mode);}catch{setNotice('계좌 모드 보관 실패');}}}/>;
function rows(list:readonly Instrument[]){return <div className="stocks">{list.map(s=>{const q=quote(s);return <div className="stock" key={s.symbol}><a href={`#stock/${s.symbol}`} className="identity"><span className="avatar">{s.symbol.slice(0,2)}</span><span><strong>{s.name}</strong><small>{s.symbol} · {s.kind}</small></span></a><div className="price"><strong>{money(q.price)}</strong><small className={q.change>=0?'up':'down'}>{q.change>=0?'+':''}{q.change.toFixed(2)}%</small></div><button className="star" aria-label={`${s.symbol} 관심종목`} aria-pressed={watch.includes(s.symbol)} onClick={()=>toggle(s.symbol)}>{watch.includes(s.symbol)?'★':'☆'}</button></div>})}</div>}
return <div className={"app ui-foundation "+(collapsed?"collapsed ":"")+(previewUiV1?"ui-v1":"")+(ux3Enabled?" ux3-enabled":"")}>
{previewUiV1?<V1Navigation route={route} collapsed={collapsed} onToggle={()=>{setCollapsed(!collapsed);if(!demoScenario){try{localStorage.setItem("sidebar.collapsed",String(!collapsed));}catch{setNotice("메뉴 상태 저장 실패");}}}}/>:<aside><button className="collapse-toggle" aria-label="사이드바 접기 펼치기" aria-expanded={!collapsed} onClick={()=>{setCollapsed(!collapsed);try{localStorage.setItem("sidebar.collapsed",String(!collapsed));}catch{setNotice("사이드바 상태 저장 실패");}}}>☰</button><a className="brand" href="#home"><span className="logo">U</span>US Stock Lab</a><p className="eyebrow">나의 투자 연습실</p><nav>{tabs.map(([id,label,icon])=><a key={id} href={`#${id}`} title={label} aria-label={icon+" "+label} aria-current={current===id?'page':undefined}><span>{icon}</span>{label}</a>)}</nav><div className="side-note">작게 배우고<br/>차근차근 투자하기<span>v0.8 · 모의투자</span></div></aside>}<div className="workspace"><header>{ux3Enabled&&demoScenario?<div className="ux3-header-safe" role="status">SIMULATED · DESIGN DEMO / 실제 계좌·시세 아님 · 거래·설정 작업 비활성</div>:<HeaderTools route={route} view={account} uid={account.userId} events={info.data?.events??[]} indicators={info.data?.indicators??[]} marketMode={info.mode} compactUi={previewUiV1}/>}</header><main>{previewUiV1&&<V1PageContext route={route}/>}{ux3DemoEnabled&&<UX3DemoBar scenario={demoScenario} onChange={setDemoScenario}/>}{ux3DemoEnabled&&demoScenario&&!(route==='backtest'&&demoScenario==='S5')?<UX3DemoPreview key={demoScenario+route} scenario={demoScenario} route={route}/>:<React.Fragment><div className="source">가격·지수는 학습용 합성 데이터 · 실제 시세 아님 · 생성 기준 {asOf}</div>{notice&&<p role="alert">{notice}</p>}{watchError&&<p role="alert">{watchError}</p>}{currency.error&&route!=="settings"&&<p role="alert">{currency.error}</p>}{currency.currency==="KRW"&&<div className="currency-note">KRW 표시 · 합성 환율 1 USD = {displayFxLabel()} · 참고용 환산이며 실제 환전·환율손익 아님 · 주문/체결/원장은 USD 기준</div>}
{!demoScenario&&<PracticeReturn key={route} route={route}/>}
{route==='experience'&&<ExperienceLab designV1={previewUiV1}/>}
{route==='backtest'&&(ux3Enabled?<UX3Backtest key={account.modeKey+'-'+(demoScenario??'actual')} view={account} manual={manual} demo={demoScenario==='S5'}/>:<BacktestLab key={account.modeKey} view={account} designV1={previewUiV1} enableImport={journeyLab||(previewUiV1&&uiParams.get('backtestImport')==='1')} manual={manual}/>)}
{route==='home'&&(journeyLab?<JourneyHome account={account} manual={manual} market={info} watchCount={watch.length} watchRows={rows(instruments.filter(s=>watch.includes(s.symbol)))}/>:<HomeDashboard account={account} manual={manual} market={info} watchCount={watch.length} watchRows={rows(instruments.filter(s=>watch.includes(s.symbol)))}/>)}
{route==='market'&&previewUiV1&&(approvedUi||uiParams.get('marketDensity')==='1')?<MarketDensity view={info} watch={watch} toggle={toggle} search={search} setSearch={setSearch} onlyWatch={onlyWatch} setOnlyWatch={setOnlyWatch} marketMode={marketMode} setMarketMode={setMarketMode} localCatalog={localCatalog} setLocalCatalog={setLocalCatalog} accountKey={account.userId??'local'}/>:route==='market'&&previewUiV1&&new URLSearchParams(window.location.search).get('marketHybrid')==='1'?<MarketHybrid view={info} watch={watch} toggle={toggle} search={search} setSearch={setSearch} onlyWatch={onlyWatch} setOnlyWatch={setOnlyWatch} marketMode={marketMode} setMarketMode={setMarketMode} localCatalog={localCatalog} setLocalCatalog={setLocalCatalog} accountKey={account.userId??'local'}/>:route==='market'&&previewUiV1&&new URLSearchParams(window.location.search).get('marketLab')==='1'?<MarketLab view={info} watch={watch} toggle={toggle} search={search} setSearch={setSearch} onlyWatch={onlyWatch} setOnlyWatch={setOnlyWatch} marketMode={marketMode} setMarketMode={setMarketMode} localCatalog={localCatalog} setLocalCatalog={setLocalCatalog} accountKey={account.userId??'local'}/>:['market','indices'].includes(route)&&<><div className="market-currency-header"><h1>{previewUiV1?"기업과 ETF 탐색":"시장"}</h1><CurrencyToggle/></div><p>궁금한 기업과 ETF를 찾아보세요.</p><MarketToolbar view={info}/>{route==='indices'?<IndicatorCards view={info}/>:<><div className="market-discovery-modes" role="group" aria-label="종목 탐색 모드"><button aria-pressed={marketMode==='supported'} onClick={()=>setMarketMode('supported')}>모의투자 지원 종목</button><button aria-pressed={marketMode==='catalog'} onClick={()=>setMarketMode('catalog')}>미국 종목 후보 탐색</button></div>{marketMode==='catalog'?<CatalogDiscovery key={account.userId??'local'} catalog={localCatalog} setCatalog={setLocalCatalog}/>:<MarketDiscovery watch={watch} toggle={toggle} search={search} setSearch={setSearch} onlyWatch={onlyWatch} setOnlyWatch={setOnlyWatch} designV1={previewUiV1}/>}</>}</>}
{selected&&(previewUiV1&&(approvedUi||uiParams.get('stockWorkspace')==='1')?<StockWorkspace key={selected.symbol} stock={selected} account={account} manual={manual} watched={watch.includes(selected.symbol)} toggleWatch={()=>toggle(selected.symbol)}/>:previewUiV1&&new URLSearchParams(window.location.search).get('detailLab')==='1'?<DetailLab key={selected.symbol} stock={selected} account={account} manual={manual} watched={watch.includes(selected.symbol)} toggleWatch={()=>toggle(selected.symbol)}/>:<StockDetail key={selected.symbol} stock={selected} account={account} manual={manual} watched={watch.includes(selected.symbol)} toggleWatch={()=>toggle(selected.symbol)} designV1={previewUiV1}/>)}
{route==='portfolio'&&(journeyLab&&!manual?<PortfolioWorkspace key={account.modeKey} view={account} accountControls={accountControls} manageFirst/>:previewUiV1&&new URLSearchParams(window.location.search).get('portfolioLab')==='1'&&!manual?<PortfolioWorkspace key={account.modeKey} view={account} accountControls={accountControls}/>:<><h1>포트폴리오</h1>{accountControls}{manual?<ManualWorkspace key={account.userId} uid={account.userId!}/>:<Portfolio key={account.modeKey} view={account} designV1={previewUiV1}/>}</>)}
{route==='portfolio/analysis'&&(journeyLab?<JourneyAnalysis key={account.modeKey} view={account} manual={manual}/>:previewUiV1&&uiParams.get('analysisLab')==='1'?<PortfolioAnalysisWorkspace key={account.modeKey} view={account} manual={manual}/>:<PortfolioAnalysis key={account.modeKey} view={account} designV1={previewUiV1}/>)}
{(route==='learn'||route.startsWith('learn/'))&&<Learning key={account.userId??'guest'} route={route} learnerId={account.userId} designV1={previewUiV1}/>}
{route==='calendar'&&<div className={previewUiV1?'v1-support-page v1-calendar-page':undefined}><CalendarPanel view={info}/></div>}
{route==='news'&&<div className={previewUiV1?'v1-support-page v1-news-page':undefined}><NewsPanel view={info}/></div>}
{route==='settings'&&<div className={previewUiV1?'v1-settings-page':undefined}><h1>설정 및 서비스 안내</h1>{accountControls}<DisplaySettings collapsed={collapsed} setCollapsed={value=>{try{localStorage.setItem("sidebar.collapsed",String(value));setCollapsed(value);}catch{setNotice("사이드바 상태 저장 실패");}}}/><React.Suspense fallback={<p role="status">로그인 화면 불러오는 중…</p>}><AuthPanel/></React.Suspense><section className="panel"><h2>데이터 안내</h2><p>종목 가격·캔들·지수·환율은 모두 자체 생성한 합성 데모입니다. 실제 시세나 과거 시장 기록이 아닙니다.</p><p>생성 기준: {asOf} · 차트는 2026년 6~9월 합성 구간</p><h2>안전한 연습 공간</h2><p>실제 증권계좌 연결, 실거래, 자금이동 기능은 제공하지 않습니다. 개인정보와 실제 계좌 정보를 입력하지 마세요.</p><h2>브라우저 저장</h2><p>비로그인 로컬 데모는 이 브라우저에 저장됩니다. 로그인하면 사용자별 서버 계좌와 관심종목을 복원합니다. 사이트 데이터 삭제는 로컬 데모에 영향을 주며 서버 거래 기록은 유지됩니다.</p><h2>차트 라이브러리</h2><p><a href="https://www.tradingview.com/" target="_blank" rel="noreferrer">TradingView 공식 사이트 ↗</a> Lightweight Charts™ · Apache 2.0</p></section></div>}
{!selected&&!tabs.some(t=>t[0]===route)&&!['indices','calendar','news','portfolio/analysis','experience','backtest'].includes(route)&&!route.startsWith('learn/')&&<section className="panel"><h1>화면을 찾을 수 없어요</h1><a href="#home">홈으로 이동</a></section>}
</React.Fragment>}<footer>US Stock Lab · 학습용 데모 · 실제 거래 불가</footer></main></div></div>}
createRoot(document.getElementById('root')!).render(<React.StrictMode><App/></React.StrictMode>);
