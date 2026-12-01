import {useMemo,useRef,useState,type ReactNode} from 'react';
import {instruments} from '../../data';
import {buildAnalysis} from '../../portfolioAnalysis';
import {amount,averageText,INITIAL_CASH,valuation,type Account,type Trade} from '../../trading';
import {resetAccount} from '../../accountStore';
import {displayCents,useCurrency,CurrencyToggle} from '../../preferences';
import type {AccountView} from '../../TradingUI';
import {JourneyAccountContext} from './JourneyContext';

const palette=['#3564B3','#7094D2','#A7BDE0','#557E9D','#8C80B7','#82B8B2','#CEA16D','#7393C1','#D1DCE9'];
type Sort='value'|'name'|'gain'|'weight'|'quantity';
type Display='table'|'cards';
type Row={symbol:string;name:string;kind:string;sector:string;quantity:number;cost:number;price:number;value:number;gain:number;weight:number;avgCents:number};
const fmtPct=(n:number)=>n.toFixed(2)+'%';
const numbers=(n:number)=>n.toLocaleString('ko-KR');
const date=(v:string)=>new Date(v).toLocaleString('ko-KR',{year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit'});
function readDisplay(manageFirst=false):Display{try{const stored=localStorage.getItem('us-stock-lab.portfolio-view.v2');if(stored==='cards'||stored==='table')return stored;return manageFirst&&window.innerWidth<=650?'cards':'table';}catch{return manageFirst&&window.innerWidth<=650?'cards':'table'}}
function saveDisplay(v:Display){try{localStorage.setItem('us-stock-lab.portfolio-view.v2',v);}catch{/* Display preferences are optional. */}}
function Positive({amount,children}:{amount:number;children:ReactNode}){return <span className={'pw-delta '+(amount>0?'positive':amount<0?'negative':'neutral')}>{children}</span>}
function AssetRing({items,total}:{items:{symbol:string;value:number;weight:number;color:string}[];total:number}){
 const r=67,circ=2*Math.PI*r;let start=0;
 return <div className="pw-ring-wrap">
  <svg className="pw-ring" viewBox="0 0 180 180" role="img" aria-label={total>0?'종목과 현금 구성: '+items.map(x=>(x.symbol==='cash'?'현금':x.symbol)+' '+fmtPct(x.weight)).join(', '):'총자산이 0이라 비중을 계산할 수 없음'}>
   <circle cx="90" cy="90" r={r} stroke="#E8EDF5" strokeWidth="17" fill="none"/>
   {total>0&&items.filter(x=>x.value>0).map(x=>{
     const length=x.value/total*circ,offset=start;start+=length;
     return <circle key={x.symbol} cx="90" cy="90" r={r} stroke={x.color} strokeWidth="17" fill="none"
      strokeDasharray={String(length)+' '+String(circ-length)} strokeDashoffset={-offset}
      transform="rotate(-90 90 90)" strokeLinecap="butt"/>;
   })}
   <text x="90" y="87" textAnchor="middle" className="pw-ring-center-label">보유 비중</text>
   <text x="90" y="107" textAnchor="middle" className="pw-ring-center-number">{total?fmtPct(items.filter(x=>x.symbol!=='cash').reduce((s,x)=>s+x.weight,0)):'—'}</text>
  </svg>
 </div>;
}
function MiniBars({rows,max}:{rows:Row[];max:number}){
 return <div className="pw-mini-bars" role="list" aria-label="종목별 평가액 비교">
  {rows.map((r,i)=><div role="listitem" className="pw-mini-row" key={r.symbol}>
   <span><a href={'#stock/'+r.symbol}>{r.symbol}</a><small>{r.name}</small></span>
   <div className="pw-mini-track" role="img" aria-label={r.symbol+' 평가액은 보유 종목 중 최댓값의 '+fmtPct(max?r.value/max*100:0)}>
    <span style={{width:(max?Math.max(1,r.value/max*100):0)+'%',background:palette[i%palette.length]}}/>
   </div>
   <strong>{fmtPct(r.weight)}</strong>
  </div>)}
 </div>;
}
function LocalReset({view}:{view:AccountView}){
 const [open,setOpen]=useState(false),[phrase,setPhrase]=useState(''),[busy,setBusy]=useState(false),[error,setError]=useState(''),[success,setSuccess]=useState('');
 const guard=useRef(false),token=useRef<string|null>(null);
 async function confirm(){
  if(phrase!=='초기화'||guard.current)return;guard.current=true;setBusy(true);setError('');
  try{view.accept(await resetAccount(token.current));setOpen(false);setPhrase('');setSuccess('로컬 가상계좌를 초기 상태로 되돌렸습니다.');}
  catch(e){setError(e instanceof Error?e.message:'초기화에 실패했습니다.');}
  finally{setBusy(false);guard.current=false;}
 }
 if(view.userId!==null)return null;
 return <details className="pw-safe-reset"><summary>로컬 데모 계좌 초기화</summary>
  <p>브라우저 로컬 계좌의 모든 가상 거래와 보유 종목을 지우고 초기 가상자금 $100,000으로 복원해. 관심종목은 유지돼.</p>
  <button className="pw-danger-button" type="button" disabled={open} onClick={()=>{token.current=view.raw;setOpen(true);setError('');setSuccess('')}}>계좌 전체 초기화</button>
  {open&&<div role="dialog" aria-label="로컬 계좌 초기화 확인" className="pw-reset-confirm"><strong>가상 거래를 모두 삭제할까?</strong><p>이 동작은 되돌릴 수 없어. 계속하려면 ‘초기화’를 입력해.</p>
   <input aria-label="초기화 확인 문구" value={phrase} disabled={busy} onChange={e=>setPhrase(e.target.value)}/>
   <div><button className="pw-danger-button" type="button" disabled={phrase!=='초기화'||busy} onClick={()=>void confirm()}>{busy?'처리 중…':'초기화 확정'}</button>
    <button disabled={busy} type="button" onClick={()=>{setOpen(false);setPhrase('')}}>취소</button></div></div>}
  {error&&<p role="alert">{error}</p>}{success&&<p role="status">{success}</p>}
 </details>;
}
function History({account,format}:{account:Account;format:(c:number)=>string}){
 const [limit,setLimit]=useState(8),[side,setSide]=useState<'all'|'buy'|'sell'>('all');
 const rows=useMemo(()=>[...account.trades].reverse().filter(t=>side==='all'||t.side===side),[account.trades,side]);
 return <section className="pw-section pw-history" aria-label="가상 거래 내역">
  <div className="pw-section-heading"><div><span className="pw-kicker">ACTIVITY</span><h2>거래 내역</h2><p>원장에 기록된 가상 거래만 표시해. 실제 거래가 아니야.</p></div>
   <label>거래 유형<select aria-label="거래 내역 유형 필터" value={side} onChange={e=>{setSide(e.target.value as typeof side);setLimit(8)}}>
    <option value="all">전체</option><option value="buy">매수</option><option value="sell">매도</option>
   </select></label></div>
  {!rows.length?<div className="pw-empty">해당하는 거래 내역이 없어. <a href="#market">시장에서 종목 찾아보기 →</a></div>:
   <div className="pw-history-list">{rows.slice(0,limit).map((t:Trade)=>{
    const l=account.ledger.find(x=>x.tradeId===t.id);
    return <details className="pw-trade" key={t.id}>
     <summary><span className={'pw-trade-icon '+(t.side==='buy'?'buy':'sell')}>{t.side==='buy'?'매수':'매도'}</span>
     <span className="pw-trade-main"><strong>{t.symbol} · {numbers(t.quantity)}주</strong><small>{date(t.time)}</small></span>
     <span className="pw-trade-delta">{l?format(l.delta):'원장 미제공'}<small>현금 변동</small></span></summary>
     <dl><div><dt>1주 체결 단가</dt><dd>{format(t.price)}</dd></div><div><dt>체결 수량</dt><dd>{numbers(t.quantity)}주</dd></div><div><dt>체결 후 현금잔고</dt><dd>{l?format(l.balance):'미제공'}</dd></div></dl>
    </details>
   })}</div>}
  {rows.length>limit&&<button className="pw-more" onClick={()=>setLimit(n=>n+20)}>거래 내역 더 보기 ({rows.length-limit}건 남음)</button>}
  <p className="pw-caption">최초 가상입금 $100,000 · 합성 계좌 수수료·세금 0 · 배당/환율손익 미반영</p>
 </section>;
}
export function PortfolioWorkspace({view,accountControls,manageFirst=false}:{view:AccountView;accountControls?:ReactNode;manageFirst?:boolean}){
 const {format}=useCurrency();
 const [sort,setSort]=useState<Sort>('value'),[search,setSearch]=useState(''),[kind,setKind]=useState<'all'|'주식'|'ETF'>('all');
 const [display,setDisplay]=useState<Display>(()=>readDisplay(manageFirst));
 const [limit,setLimit]=useState(12);
 const a=view.loaded?.account;
 let data:ReturnType<typeof buildAnalysis>|null=null,problem='';
 if(a&&!view.error){try{data=buildAnalysis(a,view.prices)}catch(e){problem=e instanceof Error?e.message:'데이터를 검증할 수 없어 표시하지 않았어.'}}
 const rows=useMemo<Row[]>(()=>{
  if(!a||!data)return [];
  return Object.entries(a.holdings).map(([symbol,h])=>{
   const instrument=instruments.find(x=>x.symbol===symbol);
   if(!instrument)throw Error('분류되지 않은 종목');
   const price=view.prices[symbol],value=amount(price,h.quantity);
   return {symbol,name:instrument.name,kind:instrument.kind,sector:instrument.sector,quantity:h.quantity,cost:h.cost,price,value,gain:value-h.cost,weight:data!.summary.total?value/data!.summary.total*100:0,avgCents:displayCents(averageText(h))};
  });
 },[a,data,view.prices]);
 const filtered=useMemo(()=>rows.filter(r=>(kind==='all'||r.kind===kind)&&(r.symbol.toLowerCase().includes(search.trim().toLowerCase())||r.name.toLowerCase().includes(search.trim().toLowerCase()))).sort((a,b)=>{
  const by=sort==='name'?a.symbol.localeCompare(b.symbol):sort==='gain'?b.gain-a.gain:sort==='quantity'?b.quantity-a.quantity:sort==='weight'?b.weight-a.weight:b.value-a.value;
  return by||a.symbol.localeCompare(b.symbol);
 }),[rows,kind,search,sort]);
 const total=data?.summary.total??0,mainMetrics=data?.metrics;
 const shares=[...rows].sort((x,y)=>y.value-x.value),cash=a?.cash??0;
 const pieces=[...shares.map((r,i)=>({symbol:r.symbol,value:r.value,weight:r.weight,color:palette[i%palette.length]})),{symbol:'cash',value:cash,weight:total?cash/total*100:0,color:'#D4DDE9'}];
 // Compact portfolio overview: top four holdings, cash and a precisely aggregated remainder.
 // Analysis remains the only place with category drill-down, HHI and allocation experiments.
 const topForOverview=shares.slice(0,4),rest=shares.slice(4),restValue=rest.reduce((s,r)=>s+r.value,0);
 const overviewPieces=[
  ...topForOverview.map((r,i)=>({symbol:r.symbol,value:r.value,weight:total?r.value/total*100:0,color:palette[i%palette.length]})),
  ...(restValue>0?[{symbol:'기타 '+rest.length+'종목',value:restValue,weight:total?restValue/total*100:0,color:'#9CACC5'}]:[]),
  {symbol:'cash',value:cash,weight:total?cash/total*100:0,color:'#D4DDE9'}
 ];


 const holdingsPanel=(<>   <section className="pw-section pw-holdings" aria-label="보유 종목">
    <div className="pw-section-heading"><div><span className="pw-kicker">POSITIONS</span><h2>보유 종목 <span className="pw-section-count">{rows.length}</span></h2><p>합성 평가액과 손익을 기준으로 확인해.</p></div><a href="#market">+ 종목 탐색</a></div>
    <div className="pw-holding-tools"><label className="pw-search"><span className="sr-only">보유 종목 검색</span><input aria-label="보유 종목 검색" value={search} placeholder="종목명 또는 심볼 검색" onChange={e=>{setSearch(e.target.value);setLimit(12)}}/></label>
     <label>분류<select aria-label="보유 종목 분류" value={kind} onChange={e=>{setKind(e.target.value as typeof kind);setLimit(12)}}><option value="all">전체</option><option value="주식">주식</option><option value="ETF">ETF</option></select></label>
     <label>정렬<select aria-label="보유 종목 정렬" value={sort} onChange={e=>setSort(e.target.value as Sort)}><option value="value">평가액 높은 순</option><option value="weight">비중 높은 순</option><option value="gain">평가손익 높은 순</option><option value="quantity">보유수량 높은 순</option><option value="name">심볼 A–Z</option></select></label>
     <div className="pw-view-switch" role="group" aria-label="보유 종목 보기 방식"><button aria-pressed={display==='table'} onClick={()=>{setDisplay('table');saveDisplay('table')}}>목록</button><button aria-pressed={display==='cards'} onClick={()=>{setDisplay('cards');saveDisplay('cards')}}>카드</button></div>
    </div>
    {!filtered.length?<div className="pw-empty">{rows.length?'조건에 맞는 보유 종목이 없어.':'보유 종목이 없어. 시장에서 첫 가상매수를 시작해 봐.'} <a href="#market">시장 보기 →</a></div>:
    display==='table'?<div className="pw-table-scroller" role="region" aria-label="보유 종목 비교표" tabIndex={0}><table className="pw-holdings-table"><thead><tr><th scope="col">종목</th><th scope="col">보유수량</th><th scope="col">평균매입단가</th><th scope="col">합성 현재가</th><th scope="col">평가액</th><th scope="col">평가손익</th><th scope="col">비중</th></tr></thead><tbody>{filtered.slice(0,limit).map(r=><tr key={r.symbol}><td><a href={'#stock/'+r.symbol}><strong>{r.symbol}</strong><small>{r.name}</small></a></td><td>{numbers(r.quantity)}주</td><td>{format(r.avgCents)}</td><td>{format(r.price)}</td><td><strong>{format(r.value)}</strong></td><td><Positive amount={r.gain}>{format(r.gain)} <small>{fmtPct(r.cost?r.gain/r.cost*100:0)}</small></Positive></td><td>{fmtPct(r.weight)}</td></tr>)}</tbody></table></div>:
    <div className="pw-cards">{filtered.slice(0,limit).map(r=><article key={r.symbol} className="pw-position-card"><div><span className="pw-position-avatar">{r.symbol.slice(0,2)}</span><a href={'#stock/'+r.symbol}><strong>{r.name}</strong><small>{r.symbol} · {r.kind}</small></a></div><dl><div><dt>평가액</dt><dd>{format(r.value)}</dd></div><div><dt>평가손익</dt><dd><Positive amount={r.gain}>{format(r.gain)}</Positive></dd></div><div><dt>보유</dt><dd>{numbers(r.quantity)}주</dd></div><div><dt>평균 매입</dt><dd>{format(r.avgCents)}</dd></div></dl></article>)}</div>}
    {filtered.length>limit&&<button className="pw-more" onClick={()=>setLimit(n=>n+24)}>보유 종목 더 보기 ({filtered.length-limit}개 남음)</button>}
    <p className="pw-caption">현재 지원 종목만 표시해. 외화 손익은 달러 기준이며 원화는 합성 환율로 환산 표시할 뿐 실제 환차익을 계산하지 않아.</p>
   </section>
</>);
 if(manageFirst){
  return <div className="portfolio-workspace-v2 journey-portfolio" aria-label="보유 종목 관리 화면">
   <div className="pw-header"><div><span className="pw-kicker">MY HOLDINGS · MANAGEMENT</span><h1>내 포트폴리오</h1><p>보유 종목과 가상 거래 내역을 관리해. 위험·비중 실험은 분석실에서 확인할 수 있어.</p></div><div className="pw-header-actions"><CurrencyToggle/><a href="#portfolio/analysis" className="pw-analysis-link">분석실 ↗</a></div></div>
   {accountControls&&<details className="pw-account-controls"><summary>계좌 유형 및 설정</summary>{accountControls}</details>}
   {view.error?<section className="pw-error" role="alert"><strong>계좌를 읽지 못했어.</strong><p>{view.error}</p><button onClick={()=>void view.refresh()}>다시 조회</button></section>:
    !a?<section className="pw-loading" role="status">가상계좌를 불러오는 중이야.</section>:
    problem||!data?<section className="pw-error" role="alert"><strong>평가 데이터를 확인할 수 없어.</strong><p>{problem}</p><button onClick={()=>void view.refresh()}>다시 조회</button></section>:<>
     <JourneyAccountContext variant="portfolio" total={total} cash={cash} positions={rows.length} unrealized={data.summary.unrealized} source={view.userId?'서버':'로컬'}/>

     <section className="pw-section journey-quick-allocation" aria-label="내 자산 비중 한눈에">
      <div className="pw-section-heading journey-quick-title">
       <div><span className="pw-kicker">ALLOCATION SNAPSHOT</span><h2>내 자산 비중 한눈에</h2><p>보유 종목과 현금의 현재 평가 비중을 빠르게 확인해.</p></div>
       <a href="#portfolio/analysis">자세한 구성 분석 ↗</a>
      </div>
      <div className="journey-quick-allocation-body">
       <div className="journey-quick-ring-and-legend">
        <AssetRing items={overviewPieces} total={total}/>
        <div className="pw-legend journey-quick-legend">
         {overviewPieces.filter(x=>x.value>0).map(x=><div key={x.symbol}><span style={{background:x.color}}/><strong>{x.symbol==='cash'?'현금':x.symbol}</strong><small>{fmtPct(x.weight)}</small></div>)}
        </div>
       </div>
       <div className="journey-quick-leaders" aria-label="상위 보유 종목 비중">
        <div className="journey-quick-subheading"><strong>상위 보유 종목</strong><small>현금 포함 총자산 대비</small></div>
        {shares.length?<MiniBars rows={shares.slice(0,3)} max={shares[0].value}/>:<div className="pw-empty">현재는 현금만 보유하고 있어. <a href="#market">종목 찾아보기 ↗</a></div>}
       </div>
      </div>
      <p className="pw-caption">현재 합성 시세를 이용한 구성 요약이야. ETF 내부 종목은 분해하지 않았고, 비중 변경·집중도 지표는 분석실에서 확인할 수 있어.</p>
     </section>
     <div className="journey-portfolio-workbar"><div><strong>보유 자산 관리</strong><small>합성 현재가 기준 · 평가손익과 현금잔고 확인</small></div><div><a href="#market">+ 기업·ETF 찾기</a><a href="#portfolio/analysis">비중·위험 분석 ↗</a></div></div>
     {holdingsPanel}
     <div className="journey-portfolio-bottom"><History account={a} format={format}/>
      <section className="journey-portfolio-assist journey-surface" aria-label="포트폴리오 작업 안내"><span className="pw-kicker">NEXT ACTION</span><h2>투자 결과를 더 살펴보고 싶다면</h2>
       <a href="#portfolio/analysis">현재 구성·집중도 분석 <span>↗</span></a>
       <a href="#backtest">내 포트폴리오로 백테스팅 <span>↗</span></a>
       <p>기간별 실제 수익률·샤프·MDD는 현재 계좌 이력으로 계산하지 않아. 별도 CSV 분석실에서 제공해.</p>
      </section>
     </div>
     <div className="pw-settings-foot"><LocalReset view={view}/><p>원래 가상계좌·현금원장·주문 데이터는 화면 탐색이나 보기 설정으로 변경되지 않아. 원화는 합성 환율 표시만 지원해.</p></div>
    </>}
  </div>;
 }
 return <div className="portfolio-workspace-v2" aria-label="포트폴리오 대시보드">
  <div className="pw-header"><div><span className="pw-kicker">MY PORTFOLIO · SIMULATION</span><h1>내 투자 현황</h1><p>{view.userId?'서버 가상계좌':'브라우저 로컬 데모'} · 학습용 합성 시세 기준</p></div><div className="pw-header-actions"><CurrencyToggle/><a href="#portfolio/analysis" className="pw-analysis-link">심층 분석실 <span aria-hidden="true">↗</span></a></div></div>
  {accountControls&&<details className="pw-account-controls"><summary>계좌 유형 및 설정</summary>{accountControls}</details>}
  {view.error?<section className="pw-error" role="alert"><strong>계좌를 읽지 못했어.</strong><p>{view.error}</p><button onClick={()=>void view.refresh()}>다시 조회</button></section>:
  !a?<section className="pw-loading" role="status">가상계좌를 불러오는 중이야.</section>:problem||!data?<section className="pw-error" role="alert"><strong>평가 데이터를 확인할 수 없어.</strong><p>{problem}</p><button onClick={()=>void view.refresh()}>다시 조회</button></section>:
  <>
   <section className="pw-hero" aria-label="자산 현황">
    <div className="pw-net-worth"><span>나의 총자산</span><strong data-testid="total-assets">{format(total)}</strong><p>최초 가상자금 {format(INITIAL_CASH)} 기준 변화</p><div className="pw-balance-change"><Positive amount={data.summary.profit}>{data.summary.profit>0?'+':''}{format(data.summary.profit)}</Positive><small>기준 대비 {data.summary.profit>=0?'+':''}{fmtPct(data.summary.profit/INITIAL_CASH*100)}</small></div></div>
    <div className="pw-assets-grid"><div><span>보유 평가액</span><strong>{format(data.summary.value)}</strong></div><div><span>가용 현금</span><strong data-testid="cash">{format(cash)}</strong></div><div><span>평가손익</span><Positive amount={data.summary.unrealized}>{format(data.summary.unrealized)}</Positive></div><div><span>실현손익</span><Positive amount={data.summary.realized}>{format(data.summary.realized)}</Positive></div></div>
   </section>
   <p className="pw-boundary">총자산과 손익은 현재 합성 시세에 따른 가상 평가야. 기간별 실제 수익률·배당·환율손익은 포함하지 않아.</p>
   <div className="pw-dashboard-row">
    <section className="pw-section pw-allocation" aria-label="자산 비중">
     <div className="pw-section-heading"><div><span className="pw-kicker">ALLOCATION</span><h2>자산 구성</h2><p>보유 종목과 현금의 현재 평가 비중</p></div><a href="#portfolio/analysis">자세히 ↗</a></div>
     <div className="pw-alloc-body"><AssetRing items={pieces} total={total}/><div className="pw-legend">{pieces.filter(x=>x.value>0).slice(0,8).map(x=><div key={x.symbol}><span style={{background:x.color}}/><strong>{x.symbol==='cash'?'현금':x.symbol}</strong><small>{fmtPct(x.weight)}</small></div>)}</div></div>
     <p className="pw-caption">ETF 내부 보유종목·중복 노출은 미확인. 이 그래프는 ETF를 개별 자산으로 표시해.</p>
    </section>
    <section className="pw-section pw-concentration" aria-label="보유 집중도">
     <div className="pw-section-heading"><div><span className="pw-kicker">EXPOSURE</span><h2>보유 집중도</h2><p>현금 포함 총자산 대비 종목 비중</p></div></div>
     {!shares.length?<div className="pw-empty">아직 보유 종목이 없어. <a href="#market">종목 찾아보기 →</a></div>:<><MiniBars rows={shares.slice(0,5)} max={shares[0].value}/><div className="pw-concentration-metrics"><div><span>최대 종목 비중</span><strong>{mainMetrics?.largest===null?'미제공':fmtPct(mainMetrics!.largest!)}</strong></div><div><span>상위 3개 합계</span><strong>{mainMetrics?.topThree===null?'미제공':fmtPct(mainMetrics!.topThree!)}</strong></div></div></>}
     <a className="pw-linkline" href="#portfolio/analysis">집중도와 가상 비중 변경 실험 ↗</a>
    </section>
   </div>
   {holdingsPanel}
   <div className="pw-bottom-grid">
    <History account={a} format={format}/>
    <section className="pw-section pw-next-steps"><div className="pw-section-heading"><div><span className="pw-kicker">INSIGHT</span><h2>분석할 차례</h2></div></div>
     <p className="pw-lede">내 자산의 구성과 집중도를 더 깊이 확인해 봐.</p><a className="pw-main-cta" href="#portfolio/analysis">포트폴리오 분석실 열기 <span>↗</span></a>
     <div className="pw-unavailable"><span>기간 성과 분석</span><strong>아직 계산할 수 없어</strong><p>검증된 일자별 총자산·입출금 이력이 없어 기간 수익률, 변동성, MDD, 샤프 비율을 계좌 값으로 생성하지 않아. 분석실에서 별도 CSV로 시험할 수 있어.</p></div>
     <a className="pw-linkline" href="#backtest">별도 조건으로 백테스트하기 ↗</a>
    </section>
   </div>
   <div className="pw-settings-foot"><LocalReset view={view}/><p>로컬/서버 가상계좌는 별개야. 브라우저 기록은 서버에 자동으로 이관되지 않아. 계좌 데이터는 화면 전환만으로 변경되지 않아.</p></div>
  </>}
 </div>;
}
