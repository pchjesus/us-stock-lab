import {useState} from 'react';
import {UX3_DEMO_FIXTURES,UX3_DEMO_SOURCE,ux3Fixture,type UX3ScenarioId,type UX3Fixture} from './demoFixtures';

const usd=(n:number)=>new Intl.NumberFormat('en-US',{style:'currency',currency:'USD',maximumFractionDigits:2}).format(n);
function DemoChart({values}:{values:readonly number[]}){
 if(values.length<2)return <p className="ux3-empty">표시할 합성 시계열이 없습니다. 실제 데이터로 보충하지 않습니다.</p>;
 const low=Math.min(...values),high=Math.max(...values),span=high-low||1;
 const points=values.map((v,i)=>(20+i/(values.length-1)*600)+','+(172-(v-low)/span*132)).join(' ');
 return <div className="ux3-chart"><svg role="img" aria-label="고정 시드 시연 데이터의 가상 상대 성과 곡선" viewBox="0 0 640 210" preserveAspectRatio="xMidYMid meet">
  <line x1="20" x2="620" y1="178" y2="178" stroke="currentColor" opacity=".18"/>
  <polyline points={points} fill="none" stroke="var(--ux3-brand)" strokeWidth="3.5" strokeLinejoin="round" strokeLinecap="round"/>
  <text x="20" y="201" fill="currentColor" fontSize="12">시연 시작</text><text x="620" y="201" textAnchor="end" fill="currentColor" fontSize="12">시연 종료</text>
 </svg><p>가상의 상대지수 · 시작값 {values[0]} · 실제 수익률이나 거래일 아님</p></div>;
}
export function UX3DemoBar({scenario,onChange}:{scenario:UX3ScenarioId|null;onChange:(next:UX3ScenarioId|null)=>void}){
 return <div className={'ux3-demo-bar'+(scenario?' is-active':'')} role="region" aria-label="UX3 디자인 데모 선택">
 <div><strong>UX3 디자인 시연</strong><small>개발용 미리보기 · 새로고침 시 선택 초기화</small></div>
 <label>시나리오
 <select aria-label="UX3 시연 시나리오" value={scenario??''} onChange={e=>onChange(e.target.value===''?null:e.target.value as UX3ScenarioId)}>
  <option value="">실제 화면 보기 (데모 종료)</option>
  {UX3_DEMO_FIXTURES.map(item=><option key={item.id} value={item.id}>{item.id} · {item.title}</option>)}
 </select></label>
 {scenario==='S5'&&<a className="ux3-demo-jump" href="#backtest">A/B 백테스팅 시연으로 이동</a>}
 {scenario&&<button type="button" onClick={()=>onChange(null)}>시연 종료</button>}
 {scenario&&<p className="ux3-demo-source" role="status">{UX3_DEMO_SOURCE} · 모든 거래/저장/전송 작업 차단</p>}
 </div>;
}
const routeNames:Record<string,string>={home:'홈',market:'시장 탐색',portfolio:'내 포트폴리오','portfolio/analysis':'분석실',backtest:'백테스팅',learn:'학습',experience:'체험실'};
function Summary({fixture}:{fixture:UX3Fixture}){
 const total=fixture.assets.reduce((n,a)=>n+a.value,fixture.cash);
 const pnl=fixture.assets.reduce((n,a)=>n+a.value*a.change/100,0);
 return <div className="ux3-demo-metrics">
  <div><span>가상 평가액</span><strong>{usd(total)}</strong><small>UI 확인용 시연 값</small></div>
  <div><span>가상 손익 표시</span><strong className={pnl<0?'is-negative':'is-positive'}>{pnl>=0?'+':''}{usd(pnl)}</strong><small>임의 수치 · 실제 수익 아님</small></div>
  <div><span>시연 보유 종목</span><strong>{fixture.assets.length}개</strong><small>사용자 계좌와 별개</small></div>
  <div><span>시연 현금</span><strong>{usd(fixture.cash)}</strong><small>실제 원장에 미반영</small></div>
 </div>;
}
export function UX3DemoPreview({scenario,route}:{scenario:UX3ScenarioId;route:string}){
 const fixture=ux3Fixture(scenario);
 const [sort,setSort]=useState<'value'|'symbol'>('value'),[search,setSearch]=useState(''),[tab,setTab]=useState<'allocation'|'history'>('allocation');
 const total=fixture.assets.reduce((n,a)=>n+a.value,fixture.cash);
 const filtered=fixture.assets.filter(a=>(a.symbol+' '+a.name).toLowerCase().includes(search.trim().toLowerCase()))
  .sort((a,b)=>sort==='value'?b.value-a.value:a.symbol.localeCompare(b.symbol));
 const page=routeNames[route]??'앱 공통 화면';
 return <section className="ux3-demo-screen" aria-label="가상 데이터 시연 화면" key={scenario}>
  <div className="ux3-demo-heading"><div><span className="ux3-kicker">UX3 / READ-ONLY PREVIEW / {scenario}</span>
   <h1>{page} · {fixture.title}</h1><p>{fixture.subtitle}</p></div><span className="ux3-demo-stamp">DESIGN DEMO<br/>REAL ACCOUNT UNTOUCHED</span></div>
  <p className="ux3-scope">이 화면은 별도의 UI 시연 컴포넌트입니다. 기존 {page} 기능과 실데이터는 변경하지 않으며, 해당 탭의 정식 UI 연동은 UX3-R3~R5에서 진행합니다.</p>
  {fixture.status==='error'?<section className="panel ux3-state" role="alert"><h2>자료를 표시할 수 없어요</h2><p>시연용 누락·오류 사례입니다. 실제 네트워크 오류를 발생시키거나 계정을 변경하지 않았습니다.</p><button type="button" onClick={()=>setSearch('')}>시연용 필터 초기화</button></section>:
   fixture.status==='empty'?<section className="panel ux3-state"><h2>표시할 계좌 데이터가 없어요</h2><p>빈 화면을 임의 수익률이나 가짜 보유종목으로 채우지 않습니다. 다른 데모 시나리오를 명시적으로 선택해 주세요.</p></section>:
   <>
    <Summary fixture={fixture}/>
    <div className="ux3-demo-layout"><section className="panel ux3-demo-primary">
     <div className="ux3-title-row"><div><h2>{route==='market'?'시연 종목 탐색':route==='portfolio'?'보유 구성':route==='portfolio/analysis'?'구성 및 집중도':'시연 요약 추이'}</h2><p>가상 시나리오의 고정 샘플 · USD</p></div>
     <div role="group" aria-label="데모 보기 전환" className="ux3-switch"><button type="button" aria-pressed={tab==='allocation'} onClick={()=>setTab('allocation')}>추이</button><button type="button" aria-pressed={tab==='history'} onClick={()=>setTab('history')}>구성</button></div></div>
     {tab==='allocation'?<DemoChart values={fixture.timeline}/>:<div className="ux3-allocations">{fixture.assets.slice(0,8).map(a=><div key={a.symbol}><span>{a.symbol}</span><div className="ux3-bar-track"><span style={{width:(total?100*a.value/total:0)+'%'}}/></div><strong>{total?(100*a.value/total).toFixed(1):'0.0'}%</strong></div>)}</div>}
     <p className="ux3-source-note">SIMULATED · UX3-20261202-v1 · 수치와 기업 정보는 디자인 확인만을 위한 허구의 예시입니다.</p>
    </section><section className="panel ux3-demo-secondary"><h2>상태 점검</h2><p>데모는 저장하지 않습니다. 출처, 손실 색상, 긴 숫자, 차트와 작은 화면을 검사할 수 있습니다.</p>
    <dl><div><dt>시나리오</dt><dd>{scenario}</dd></div><div><dt>표시 통화</dt><dd>USD (시연)</dd></div><div><dt>원본 계좌</dt><dd>읽거나 변경하지 않음</dd></div><div><dt>시연 데이터</dt><dd>메모리 내 고정 fixture</dd></div></dl></section></div>
    <section className="panel ux3-demo-list"><div className="ux3-title-row"><div><h2>시연 데이터 목록</h2><p>검색·정렬은 화면 안에서만 동작하며 거래와 연결되지 않습니다.</p></div>
     <div className="ux3-list-controls"><label>검색<input aria-label="데모 종목 검색" placeholder="가상 종목 검색" value={search} onChange={e=>setSearch(e.target.value)}/></label><label>정렬<select value={sort} onChange={e=>setSort(e.target.value as 'value'|'symbol')}><option value="value">평가액 큰 순</option><option value="symbol">종목 코드순</option></select></label></div></div>
     <div className="ux3-table-wrap" tabIndex={0} role="region" aria-label="읽기 전용 시연 보유 목록"><table><thead><tr><th scope="col">시연 종목</th><th scope="col">가상 평가액</th><th scope="col">가상 변화</th><th scope="col">비중</th></tr></thead><tbody>{filtered.map(a=><tr key={a.symbol}><th scope="row"><strong>{a.symbol}</strong><small>{a.name}</small></th><td>{usd(a.value)}</td><td className={a.change<0?'is-negative':'is-positive'}>{a.change>0?'+':''}{a.change.toFixed(1)}%</td><td>{total?(a.value/total*100).toFixed(1):'—'}%</td></tr>)}</tbody></table>{filtered.length===0&&<p className="ux3-empty">검색 결과가 없어요. 시연 검색어를 바꿔 주세요.</p>}</div>
    </section>
   </>}
  <p className="ux3-demo-source">{UX3_DEMO_SOURCE}</p>
 </section>;
}
