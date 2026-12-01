import {useMemo,useState,type ReactNode} from 'react';
import {HistoryPanel} from '../../performance/HistoryPanel';
import {allocationMetrics,buildAnalysis,initialBasisPoints,parseScenario,unavailableHistory,type AnalysisRow,type AllocationMetrics} from '../../portfolioAnalysis';
import {useCurrency} from '../../preferences';
import type {AccountView} from '../../TradingUI';

const colors=['#3461AF','#7094D0','#A3BBE1','#6DABA2','#9C91BB','#CB996D','#7495A8','#8E9EA9','#D2DBE8'];
type Group='holdings'|'kind'|'sector';
type Piece={id:string;label:string;value:number;weight:number;color:string};
const percent=(v:number|null|undefined)=>v===null||v===undefined?'미제공':v.toFixed(2)+'%';
function SmallTag({children}:{children:ReactNode}){return <span className="aw-tag">{children}</span>}
function compose(rows:AnalysisRow[],weights:number[],group:Group):Piece[]{
 if(group==='holdings')return rows.map((r,i)=>({id:r.id,label:r.label,value:r.value,weight:weights[i]??0,color:colors[i%colors.length]}));
 const m=new Map<string,{id:string;label:string;value:number;weight:number}>();
 rows.forEach((r,i)=>{const label=group==='kind'?r.kind:r.sector;const a=m.get(label)??{id:label,label,value:0,weight:0};a.value+=r.value;a.weight+=(weights[i]??0);m.set(label,a)});
 return [...m.values()].sort((a,b)=>b.weight-a.weight).map((r,i)=>({...r,color:colors[i%colors.length]}));
}
function Donut({parts,total,label}:{parts:Piece[];total:number;label:string}){
 const radius=70,circ=2*Math.PI*radius;let offset=0;
 return <svg className="aw-donut" viewBox="0 0 200 200" role="img" aria-label={label+': '+(total?parts.map(p=>p.label+' '+percent(p.weight)).join(', '):'총자산이 0인 계좌')}>
  <circle cx="100" cy="100" r={radius} stroke="#e8edf5" fill="none" strokeWidth="21"/>
  {total>0&&parts.filter(x=>x.weight>0).map(p=>{const length=p.weight/100*circ;const result=<circle key={p.id} cx="100" cy="100" r={radius} stroke={p.color} strokeWidth="21" fill="none" strokeDasharray={length+' '+(circ-length)} strokeDashoffset={-offset} transform="rotate(-90 100 100)"/>;offset+=length;return result})}
  <text x="100" y="94" textAnchor="middle" className="aw-donut-label">전체 자산</text><text x="100" y="114" textAnchor="middle" className="aw-donut-value">{total?'100%':'—'}</text>
 </svg>;
}
function BarList({parts}:{parts:Piece[]}){
 return <div className="aw-bars" aria-label="자산 구성 항목별 비중">
  {parts.filter(p=>p.weight>0).map(p=><div key={p.id} className="aw-bar-item"><div><span className="aw-dot" style={{background:p.color}}/><strong>{p.label}</strong><span>{percent(p.weight)}</span></div><div className="aw-track"><span style={{width:Math.min(100,p.weight)+'%',background:p.color}}/></div></div>)}
 </div>;
}
export function Distribution({rows,metrics,total}:{rows:AnalysisRow[];metrics:AllocationMetrics;total:number}){
 const [group,setGroup]=useState<Group>('holdings');
 const pieces=useMemo(()=>compose(rows,metrics.weights,group),[rows,metrics,group]);
 return <section className="aw-panel aw-distribution" aria-label="자산 구성 분석">
 <div className="aw-panel-title"><div><span className="aw-eyebrow">01 / ALLOCATION</span><h2>내 자산은 어디에 있나?</h2><p>현재 합성 가격 기준으로 현금까지 포함해 평가했어.</p></div></div>
 <div className="aw-switch" role="group" aria-label="자산 구성 분류"><button aria-pressed={group==='holdings'} onClick={()=>setGroup('holdings')}>종목별</button><button aria-pressed={group==='kind'} onClick={()=>setGroup('kind')}>주식·ETF·현금</button><button aria-pressed={group==='sector'} onClick={()=>setGroup('sector')}>표시 업종</button></div>
 <div className="aw-dist-body"><Donut parts={pieces} total={total} label="자산 구성"/><BarList parts={pieces}/></div>
 {!total&&<p className="aw-empty">총자산이 0이라 비중을 계산하지 않아.</p>}
 <p className="aw-caption">업종은 앱에 등록된 분류를 사용해. ETF 내부 보유종목·중복 기업·실제 산업별 노출은 검증하지 않았으므로 계산하지 않아.</p>
 </section>;
}
export function Concentration({metrics,hasPositions}:{metrics:AllocationMetrics;hasPositions:boolean}){
 return <section className="aw-panel aw-concentration" aria-label="포트폴리오 집중도"><div className="aw-panel-title"><div><span className="aw-eyebrow">02 / CONCENTRATION</span><h2>특정 종목에 얼마나 집중됐을까?</h2><p>현재 비중으로 계산한 분산 정도야.</p></div></div>
 <div className="aw-risk-stats"><div><span>가장 큰 종목</span><strong>{percent(metrics.largest)}</strong><small>전체 자산 대비</small></div><div><span>상위 3종목 합계</span><strong>{percent(metrics.topThree)}</strong><small>전체 자산 대비</small></div><div><span>집중도 HHI</span><strong>{metrics.hhi===null?'미제공':metrics.hhi.toFixed(0)}</strong><small>보유 종목 비중 기준</small></div><div><span>투자 중 비중</span><strong>{hasPositions?percent(metrics.investedWeight):'0.00%'}</strong><small>현금 제외</small></div></div>
 <details><summary>HHI 해설과 해석 주의사항</summary><p>HHI는 보유 종목의 투자금 비중(%)을 각각 제곱해서 합한 값이야. 종목 하나만 보유하면 10,000이 되며, 낮아질수록 종목별 금액이 고르게 나뉘어 있어.</p><p>현금은 HHI 계산에서 제외하고, ETF 안의 중복 기업·섹터·시장 전체 변동성은 반영하지 않아. HHI 하나만으로 적정 투자 여부를 판단할 수 없어.</p></details></section>;
}
function BarComposition({parts}:{parts:Piece[]}){
 return <><div className="aw-composition-strip" role="img" aria-label={parts.map(p=>p.label+' '+percent(p.weight)).join(', ')}>{parts.filter(p=>p.weight>0).map(p=><span key={p.id} style={{width:p.weight+'%',background:p.color}}/>)}</div><div className="aw-composition-legend">{parts.filter(p=>p.weight>0).map(p=><span key={p.id}><i style={{background:p.color}}/>{p.label} {percent(p.weight)}</span>)}</div></>;
}
export function Sandbox({rows,metrics,modeKey}:{rows:AnalysisRow[];metrics:AllocationMetrics;modeKey:string}){
 const [text,setText]=useState<string[]>(()=>initialBasisPoints(rows.map(r=>r.value)).map(n=>(n/100).toFixed(2)));
 const [compared,setCompared]=useState<number[]|null>(null);
 const [active,setActive]=useState<'original'|'equal'|'custom'>('original');
 let values:number[]|null=null,error='';
 try{values=parseScenario(text)}catch(e){error=e instanceof Error?e.message:'비중을 확인해.'}
 const current=compose(rows,metrics.weights,'holdings'),proposed=compared?compose(rows,compared.map(n=>n/100),'holdings'):null;
 const next=compared?allocationMetrics(compared,rows.length-1):null;
 function reset(){setText(initialBasisPoints(rows.map(r=>r.value)).map(n=>(n/100).toFixed(2)));setCompared(null);setActive('original')}
 function equally(){
  if(rows.length<=1)return;
  const original=initialBasisPoints(rows.map(r=>r.value)),cash=original.at(-1)!,invested=10000-cash,n=rows.length-1;
  const weights=rows.map((r,i)=>i===n?cash:Math.floor(invested/n)+(i<invested%n?1:0));
  setText(weights.map(n=>(n/100).toFixed(2)));setCompared(null);setActive('equal');
 }
 return <section className="aw-panel aw-sandbox" aria-label="비중 변경 시뮬레이션"><div className="aw-panel-title"><div><span className="aw-eyebrow">03 / ALLOCATION SANDBOX</span><h2>비중을 바꾸면 어떻게 달라질까?</h2><p>매수하거나 자금을 이동하지 않고 구성과 집중도만 비교해.</p></div><SmallTag>읽기 전용</SmallTag></div>
 <div className="aw-sandbox-actions"><button onClick={reset} aria-pressed={active==='original'}>현재 비중</button><button onClick={equally} disabled={rows.length<=1} aria-pressed={active==='equal'}>보유 종목 균등 비중</button></div>
 <div className="aw-weights">{rows.map((r,i)=><label key={r.id}><span>{r.label}</span><div><input type="number" step=".01" min="0" max="100" inputMode="decimal" aria-label={r.label+' 목표 비중 (%)'} value={text[i]??'0'} onChange={e=>{setText(x=>x.map((v,j)=>j===i?e.target.value:v));setCompared(null);setActive('custom')}}/><span>%</span></div></label>)}</div>
 <div className="aw-sandbox-footer"><span className={error?'aw-invalid':''} role="status">합계 {text.reduce((s,v)=>s+(Number(v)||0),0).toFixed(2)}% {error&&'· '+error}</span><button onClick={()=>setCompared(values)} disabled={!!error||!values||rows.length<=1}>변경 전후 비교</button></div>
 <p className="aw-caption">종목별 비중은 소수 둘째 자리까지, 합계 100%로 입력해. 균등 비중은 현금의 현재 비중을 유지하고 보유 종목끼리만 나눠.</p>
 {next&&proposed&&<div className="aw-comparison" aria-live="polite"><div className="aw-comparison-grid"><div><h3>현재 자산 구성</h3><BarComposition parts={current}/></div><div><h3>가상 자산 구성</h3><BarComposition parts={proposed}/></div></div><div className="aw-comparison-metrics"><div><span>최대 종목 비중</span><strong>{percent(metrics.largest)} → {percent(next.largest)}</strong></div><div><span>HHI</span><strong>{metrics.hhi?.toFixed(0)??'미제공'} → {next.hhi?.toFixed(0)??'미제공'}</strong></div></div><p className="aw-caption">이 비교는 가상 비중의 수치적 차이만 보여줘. 거래·현금·원장·수익률·위험 전망을 바꾸거나 예측하지 않아. 화면을 떠나면 실험은 사라져.</p></div>}
 <div className="aw-bridge"><span>현재 구성을 실제 합성 데이터의 과거 구간에 적용해 보고 싶다면?</span><a href="#backtest">백테스팅에서 내 포트폴리오 가져오기 ↗</a></div>
 </section>;
}
export function PortfolioAnalysisWorkspace({view,manual=false}:{view:AccountView;manual?:boolean}){
 const {format}=useCurrency();
 const account=view.loaded?.account;
 let analysis:ReturnType<typeof buildAnalysis>|null=null;
 let error='';
 if(account&&!view.error)try{analysis=buildAnalysis(account,view.prices)}catch(e){error=e instanceof Error?e.message:'가격과 보유 종목을 검증하지 못했어.'}
 const checksum=analysis?JSON.stringify([view.modeKey,analysis.summary.total,analysis.summary.realized,analysis.rows.map(r=>[r.id,r.value,r.profit])]):'missing';
 const positions=analysis?analysis.rows.filter(r=>r.id!=='cash'&&r.value>0).length:0;
 return <div className="portfolio-analysis-v2" aria-label="포트폴리오 분석실 개편">
  <div className="aw-header"><div><a href="#portfolio">← 포트폴리오로 돌아가기</a><span className="aw-eyebrow">US STOCK LAB · PORTFOLIO INSIGHTS</span><h1>숫자로 읽는 내 포트폴리오</h1><p>{view.userId?'서버':'로컬'} 합성 계좌 · 현재 시점의 구성·비중 분석</p></div><a className="aw-backtest-link" href="#backtest">백테스팅 시작 ↗</a></div>
  {manual&&<p className="aw-warning">현재 수기 계좌를 선택했어. 여기에는 <strong>별도 합성 계좌</strong>만 표시하며 수기 원장과 합치지 않아. 수기 계좌의 포트폴리오는 원래 수기 화면에서 확인해.</p>}
  {view.error?<div className="aw-error" role="alert">{view.error} <button onClick={()=>void view.refresh()}>다시 조회</button></div>:
   !account?<p role="status" className="aw-loading">계좌를 불러오는 중이야.</p>:error||!analysis?<div className="aw-error" role="alert">{error||'분석할 수 없어.'} <button onClick={()=>void view.refresh()}>다시 조회</button></div>:
  <>
   <section className="aw-account-context" aria-label="분석 대상 계좌">
    <div className="aw-account-description"><span>분석 대상</span><strong>{view.userId?'서버':'로컬'} 합성 계좌</strong><small>현재 시점의 가상 평가 · 실제 시세 아님</small></div>
    <div className="aw-account-summary"><div><span>총자산</span><strong>{format(analysis.summary.total)}</strong></div><div><span>보유 종목</span><strong>{positions}개</strong></div><div><span>현금</span><strong>{format(account.cash)}</strong></div></div>
    <a href="#portfolio" className="aw-account-manage">계좌 관리 ↗</a>
   </section>
   {positions===0?<section className="aw-panel aw-empty-analysis" aria-label="분석 가능한 보유 종목 없음">
      <span className="aw-eyebrow">PORTFOLIO INSIGHTS</span><h2>보유 종목이 생기면 분석을 시작할 수 있어</h2>
      <p>현재는 현금만 보유하고 있어. 종목별 구성과 집중도, 비중 조정 실험은 보유 종목이 있어야 의미 있는 결과가 나와.</p>
      <div><a href="#market">가상 종목 둘러보기 ↗</a><a href="#backtest">직접 비중을 정해 백테스팅 ↗</a></div>
      <p className="aw-caption">이 계좌의 기록이나 보유 데이터를 자동으로 만들지 않아. 아래의 과거 평가액 CSV 분석 기능은 별도로 사용할 수 있어.</p>
     </section>:<> 
   <div className="aw-top-grid"><Distribution rows={analysis.rows} metrics={analysis.metrics} total={analysis.summary.total}/><Concentration metrics={analysis.metrics} hasPositions={analysis.rows.length>1}/></div>
   <Sandbox key={checksum} rows={analysis.rows} metrics={analysis.metrics} modeKey={view.modeKey}/>
   </>}
  </>}
  <section className="aw-history-intro"><span className="aw-eyebrow">04 / PERFORMANCE DATA</span><h2>과거 성과와 위험 분석</h2><p>현재 가상 계좌에는 날짜별 평가액·입출금 이력이 없어 TWR, MDD, 샤프 비율을 실제 계좌의 과거 성과로 계산할 수 없어.</p><p>{unavailableHistory.reason} 별도로 준비한 CSV를 가져오면 <strong>그 CSV만</strong> 분석하고 계좌와 합치지 않아.</p></section>
  <div className="aw-history"><HistoryPanel key={view.modeKey}/></div>
  <footer>본 기능은 투자 학습용이야. ETF 내부 기업과 실제 보유 위험, 배당·환율손익·과거 시장 수익률은 검증되지 않았어.</footer>
 </div>;
}
