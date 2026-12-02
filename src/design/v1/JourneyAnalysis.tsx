import {useState,type KeyboardEvent} from 'react';
import type {AccountView} from '../../TradingUI';
import {buildAnalysis,unavailableHistory} from '../../portfolioAnalysis';
import {HistoryPanel} from '../../performance/HistoryPanel';
import {JourneyAccountContext} from './JourneyContext';
import {Distribution,Concentration,Sandbox} from './PortfolioAnalysisWorkspace';

type Tool='allocation'|'scenario'|'history';
const tabs:ReadonlyArray<{id:Tool;name:string;description:string}>=[
 {id:'allocation',name:'구성·집중도',description:'현재 보유 종목의 비중과 집중도'},
 {id:'scenario',name:'비중 변경 실험',description:'매매 없이 구성의 변화 비교'},
 {id:'history',name:'성과 데이터 검증',description:'사용자가 준비한 CSV만 별도 분석'}
];
/** Analysis workspace is a tool bench, not a second holdings manager. */
export function JourneyAnalysis({view,manual=false}:{view:AccountView;manual?:boolean}){
 const [tool,setTool]=useState<Tool>('allocation');
 const account=view.loaded?.account;
 let data:ReturnType<typeof buildAnalysis>|null=null,problem='';
 if(account&&!view.error){try{data=buildAnalysis(account,view.prices);}catch(e){problem=e instanceof Error?e.message:'분석할 수 없는 자산 데이터가 있어.';}}
 const count=data?.rows.filter(r=>r.id!=='cash'&&r.value>0).length??0;
 const snapshot=data?JSON.stringify([view.modeKey,data.summary.total,data.rows.map(r=>[r.id,r.value,r.profit])]):'missing';
 function arrowNavigation(event:KeyboardEvent<HTMLDivElement>){
  if(!['ArrowRight','ArrowLeft','Home','End'].includes(event.key))return;
  const index=tabs.findIndex(t=>t.id===tool);
  const next=event.key==='Home'?0:event.key==='End'?tabs.length-1:(index+(event.key==='ArrowRight'?1:-1)+tabs.length)%tabs.length;
  event.preventDefault();setTool(tabs[next].id);
  const buttons=event.currentTarget.querySelectorAll<HTMLButtonElement>('[role="tab"]');buttons[next]?.focus();
 }
 return <div className="portfolio-analysis-v2 journey-analysis" aria-label="전략 검증 분석실">
  <div className="journey-page-head"><div><a className="journey-back" href="#portfolio">← 보유 종목으로 돌아가기</a><span className="journey-eyebrow">PORTFOLIO ANALYSIS</span><h1>내 투자를 분석하고 실험하기</h1><p>계좌의 현재 구성부터 검토하고, 다른 비중을 가정해 결과를 비교해 봐.</p></div><a className="journey-main-link" href="#backtest">백테스팅 열기 ↗</a></div>
  {manual&&<p className="journey-state journey-attention">현재 수기 계좌 모드야. 이 분석실에는 별도 합성 계좌만 표시하며 수기 기록과 섞지 않아.</p>}
  {view.error?<section className="journey-state" role="alert">{view.error} <button onClick={()=>void view.refresh()}>다시 조회</button></section>:
  !account?<p className="journey-state" role="status">합성 가상계좌를 불러오는 중이야.</p>:
  problem||!data?<p className="journey-state" role="alert">{problem||'분석할 수 없어.'}</p>:
  <>
   <JourneyAccountContext variant="analysis" total={data.summary.total} cash={account.cash} positions={count} unrealized={data.summary.unrealized} source={view.userId?'서버':'로컬'}/>
   <div className="journey-analysis-tools" role="tablist" aria-label="분석 도구 선택" onKeyDown={arrowNavigation}>
    {tabs.map((t,i)=><button type="button" role="tab" key={t.id} id={'journey-tab-'+t.id} aria-selected={tool===t.id} aria-controls={'journey-panel-'+t.id} tabIndex={tool===t.id?0:-1} onClick={()=>setTool(t.id)}>
     <span>{'0'+(i+1)}</span><strong>{t.name}</strong><small>{t.description}</small>
    </button>)}
   </div>
   <section id={'journey-panel-'+tool} role="tabpanel" aria-labelledby={'journey-tab-'+tool} className="journey-analysis-panel">
    {tool==='allocation'?(count===0?<div className="journey-state journey-no-positions"><h2>현재는 분석할 보유 종목이 없어.</h2><p>현금만 있는 계좌야. 종목을 추가한 다음 비중·집중도를 확인하거나, 성과 데이터 탭에서 별도 CSV를 분석할 수 있어.</p><a href="#market">기업·ETF 탐색하기 ↗</a></div>:<div className="journey-analysis-grid"><Distribution rows={data.rows} metrics={data.metrics} total={data.summary.total}/><Concentration metrics={data.metrics} hasPositions={true}/></div>):
     tool==='scenario'?(count===0?<div className="journey-state journey-no-positions"><h2>비중을 비교할 종목이 아직 없어.</h2><p>시장 탐색에서 가상 매수한 종목이 있으면, 현재 비중과 새로운 구성안을 바로 비교할 수 있어.</p><a href="#market">종목 살펴보기 ↗</a></div>:<Sandbox key={snapshot} rows={data.rows} metrics={data.metrics} modeKey={view.modeKey}/>):
     <div className="journey-csv-study"><div className="journey-study-notice"><h2>과거 성과는 별도 데이터로 검증해.</h2><p>{unavailableHistory.reason} 계좌의 과거 수익률·MDD·샤프를 추정하지 않아. 아래 CSV는 업로드한 자료만 브라우저 안에서 분석하고 현재 계좌와 합치지 않아.</p></div><HistoryPanel key={view.modeKey}/><p>합성 백테스팅 결과의 샤프·소르티노·베타·알파 등은 <a href="#backtest">백테스팅의 심화 전략 실험실</a>에서 분석할 수 있어.</p></div>}
   </section>
  </>}
  <p className="journey-legal">현재 계좌·주문·원장은 이 화면에서 변경되지 않아. 합성 가격과 사용자 CSV는 실제 투자 성과나 공인 데이터가 아니야.</p>
 </div>;
}
