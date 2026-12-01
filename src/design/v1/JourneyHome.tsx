import type {ReactNode} from 'react';
import type {AccountView} from '../../TradingUI';
import {valuation} from '../../trading';
import {HomeMarketSummary,ImportantBanner,type MarketView} from '../../MarketPanels';
import {JourneyAccountContext} from './JourneyContext';

/** Home is a decision / navigation hub, NOT another position table or risk lab. */
export function JourneyHome({account,manual,market,watchCount,watchRows}:{
 account:AccountView;manual:boolean;market:MarketView;watchCount:number;watchRows:ReactNode
}){
 let summary:ReturnType<typeof valuation>|null=null,problem='';
 if(!manual&&account.loaded&&!account.error){
  try{summary=valuation(account.loaded.account,account.prices);}
  catch(e){problem=e instanceof Error?e.message:'가상계좌의 현재 평가액을 확인하지 못했어.'}
 }
 const positions=account.loaded?Object.keys(account.loaded.account.holdings).length:0;
 return <div className="journey-home" aria-label="개인 투자 허브">
  <div className="journey-page-head"><div><span className="journey-eyebrow">INVESTMENT HOME</span><h1>오늘의 투자 허브</h1><p>시장부터 살펴보고, 이어서 할 투자 연습을 선택해.</p></div><a className="journey-muted-link" href="#learn">학습 이어가기 ↗</a></div>
  <div className="journey-home-first">
   <section className="journey-surface journey-home-market" aria-labelledby="journey-market-title">
    <div className="journey-section-head"><div><span className="journey-eyebrow">01 · MARKET RADAR</span><h2 id="journey-market-title">시장부터 확인하기</h2><p>미국 주요 지수의 교육용 합성 예시야. 실제 시장 가격은 아니야.</p></div><a href="#indices">전체 시장 지표 ↗</a></div>
    <HomeMarketSummary view={market}/>
    <div className="journey-home-market-tools"><a href="#market">기업·ETF 탐색 <span aria-hidden="true">↗</span></a><a href="#calendar">경제 일정 보기 <span aria-hidden="true">↗</span></a></div>
   </section>
   <section className="journey-surface journey-home-next" aria-label="다음 활동 선택">
    <div className="journey-section-head"><div><span className="journey-eyebrow">02 · NEXT STEP</span><h2>어디서 이어갈까?</h2><p>필요한 작업으로 바로 이동해.</p></div></div>
    <div className="journey-next-actions">
     <a href="#portfolio"><span className="journey-action-no">01</span><span><strong>내 보유 종목 관리</strong><small>잔고·손익·거래 내역</small></span><span aria-hidden="true">↗</span></a>
     <a href="#portfolio/analysis"><span className="journey-action-no">02</span><span><strong>투자 구성 분석</strong><small>비중·집중도·변경 실험</small></span><span aria-hidden="true">↗</span></a>
     <a href="#backtest"><span className="journey-action-no">03</span><span><strong>백테스팅 연습</strong><small>내 포트폴리오 또는 새 가정</small></span><span aria-hidden="true">↗</span></a>
    </div>
    <div className="journey-home-event"><ImportantBanner view={market}/></div>
   </section>
  </div>
  <section className="journey-home-account" aria-label="계좌 한눈에">
   {account.error?<div className="journey-state" role="alert">{account.error} <button onClick={()=>void account.refresh()}>계좌 다시 조회</button></div>:
    manual?<div className="journey-state"><strong>수기 가상계좌를 사용 중이야.</strong><p>수기 계좌는 합성 계좌와 별도로 관리해. 이 화면에서 합산하지 않아.</p><a href="#portfolio">수기 계좌 관리 →</a></div>:
    problem?<div className="journey-state" role="alert">{problem}</div>:
    summary?<JourneyAccountContext variant="home" total={summary.total} cash={account.loaded!.account.cash} positions={positions} unrealized={summary.unrealized} source={account.userId?'서버':'로컬'}/>:
    <div className="journey-state" role="status">계좌 요약을 불러오는 중이야.</div>}
  </section>
  <section className="journey-surface journey-home-watch" aria-labelledby="journey-watch-title">
   <div className="journey-section-head"><div><span className="journey-eyebrow">03 · WATCHLIST</span><h2 id="journey-watch-title">관심종목 <span className="journey-count">{watchCount}</span></h2><p>관심 기업의 합성 시세를 살펴보고 자세한 정보를 확인해.</p></div><a href="#market">관심종목 편집 ↗</a></div>
   {watchCount?<div className="journey-watch-content">{watchRows}</div>:<div className="journey-home-empty"><strong>관심종목을 추가해 봐.</strong><p>시장에서 관심 기업의 별표를 누르면 이곳에서 바로 확인할 수 있어.</p><a href="#market">기업·ETF 둘러보기 ↗</a></div>}
  </section>
  <div className="journey-home-foot"><a href="#learn">투자 학습</a><a href="#news">뉴스·공식 자료</a><a href="#experience">투자 체험실</a><small>모든 수치는 학습용이며 실제 주문·입출금은 지원하지 않아.</small></div>
 </div>;
}
