import {useState} from 'react';
import type {AccountView} from '../../TradingUI';
import {dates,symbols,importPortfolioPreset} from '../../backtest';
import {formatDisplay} from '../../preferences';
import {Chart,calculate,initial,type Form,type Output} from '../../backtest2/AdvancedWorkspace';
import type {Rebalance} from '../../backtest2/engine';
import {UX3_DEMO_SOURCE} from './demoFixtures';

const usd=(cents:number)=>formatDisplay(cents,'USD');
const pct=(rate:number)=>(rate*100).toFixed(2)+'%';
const metricNames:Record<string,string>={
 TWR:'기간 수익률',MDD:'최대 낙폭',XIRR:'현금흐름 수익률 (XIRR)',CAGR:'연복리 성장률',
 Volatility:'연환산 변동성',Sharpe:'샤프 비율',Sortino:'소르티노 비율',Beta:'베타',
 Alpha:'알파',Correlation:'상관계수','Tracking Error':'추적오차','Information Ratio':'정보비율'
};
const percentageMetrics=new Set(['TWR','MDD','XIRR','CAGR','Volatility','Alpha','Tracking Error']);
const initialForms=(demo:boolean):[Form,Form]=>{
 const base=initial();
 if(!demo)return [base,{...base,rebalance:'monthly'}];
 const a:Form={...base,weights:symbols.map((_,i):string=>i===0?'50':i===1?'30':'0').concat('20')};
 const b:Form={...base,weights:symbols.map((_,i):string=>i===0?'40':i===1?'35':i===2?'15':'0').concat('10'),rebalance:'quarterly',fee:'1',slippage:'0.2'};
 return [a,b];
};
function download(name:string,contents:string,type:string){
 const uri=URL.createObjectURL(new Blob([contents],{type}));
 const a=document.createElement('a');a.href=uri;a.download=name;a.click();
 setTimeout(()=>URL.revokeObjectURL(uri),1000);
}
export function UX3Backtest({view,manual,demo=false}:{view:AccountView;manual:boolean;demo?:boolean}){
 const [forms,setForms]=useState<[Form,Form]>(()=>initialForms(demo));
 const [outputs,setOutputs]=useState<[Output|null,Output|null]>([null,null]);
 const [advanced,setAdvanced]=useState(false);
 const [compare,setCompare]=useState(false);
 const [active,setActive]=useState<0|1>(0);
 const [added,setAdded]=useState<number[]>([]);
 const [error,setError]=useState('');
 const [note,setNote]=useState('');
 const [saved,setSaved]=useState<Form|null>(null);
 const [showBenchmark,setShowBenchmark]=useState(false);
 const form=forms[active];
 const output=outputs[active];
 const sum=form.weights.reduce((v,s)=>v+(Number(s)||0),0);
 const visible=[...symbols,'현금'].map((name,i)=>({name,i})).filter(v=>v.i===symbols.length||Number(form.weights[v.i])>0||added.includes(v.i));
 const available=symbols.map((name,i)=>({name,i})).filter(v=>!visible.some(x=>x.i===v.i));
 function replace(next:Form){
  setForms(previous=>active===0?[next,previous[1]]:[previous[0],next]);
  setOutputs([null,null]);setError('');setNote('');
 }
 function update<K extends keyof Form>(name:K,value:Form[K]){replace({...form,[name]:value})}
 function run(){
  try{
   const a=calculate(forms[0]);
   const b=compare?calculate(forms[1]):null;
   setOutputs([a,b]);setError('');
   setNote('합성 가격 이력으로 계산했습니다. 실제 과거 수익률이 아닙니다.');
  }catch(e){
   setOutputs([null,null]);
   setError(e instanceof Error?e.message:'합성 백테스트 계산에 실패했습니다.');
  }
 }
 function importMine(){
  if(demo)return;
  try{
   const preset=importPortfolioPreset(view,{manual});
   replace({...form,initial:(preset.initialCents/100).toFixed(2),monthly:'0',weights:preset.weights.map(w=>(w/100).toFixed(2))});
   setNote('현재 합성 계좌의 평가 비중과 현금만 복사했습니다. 원장과 과거 보유는 변경하거나 가져오지 않았습니다.');
  }catch(e){setError(e instanceof Error?e.message:'계좌를 가져오지 못했습니다.')}
 }
 function exportResult(){
  if(demo||!output)return;
  const r=output.result;
  const rows=['date,source,currency,flow_cents,contributed_cents,cash_cents,value_cents,return_index,drawdown,fees_cents,slippage_cents',
   ...r.points.map(p=>[p.date,r.source,r.currency,p.flowCents,p.contributedCents,p.cashCents,p.valueCents,p.returnIndex,p.drawdown,p.feesCents,p.slippageCents].join(','))];
  download('synthetic-backtest-'+(active?'B':'A')+'.csv',rows.join('\n'),'text/csv;charset=utf-8');
 }
 return <div className="ux3-bt" aria-label="UX3 통합 백테스팅">
  <div className="ux3-bt-hero"><div><span className="ux3-kicker">BACKTEST / STRATEGY BUILDER</span>
   <h1>백테스팅</h1><p>종목을 고르고, 기간과 납입을 설정한 뒤 결과를 확인하세요. 심화 비교는 필요할 때만 열 수 있습니다.</p></div>
   <div className="ux3-bt-steps" aria-label="백테스팅 순서"><span>01 전략 구성</span><span>02 계산</span><span>03 결과 해석</span></div>
  </div>
  <p className="ux3-scope">{demo?UX3_DEMO_SOURCE+' · 계좌 가져오기 및 결과 내보내기는 비활성화됩니다.':'기존 합성 가격 기반 · 실제 시세/과거 수익 아님 · 금융 계좌와 원장 불변 · 합성 구간 '+dates[0]+' ~ '+dates.at(-1)}</p>
  <div className="ux3-bt-layout">
   <section className="panel ux3-bt-editor" aria-label="백테스팅 전략 입력">
    <h2>1. 전략 구성</h2><p>선택 종목의 비중 합계는 현금을 포함해 100%로 맞춰 주세요.</p>
    {advanced&&compare&&<div className="ux3-bt-switch" role="group" aria-label="비교 전략 선택">
     {([0,1] as const).map(i=><button type="button" key={i} aria-pressed={active===i} onClick={()=>{setActive(i);setAdded([]);setError('')}}>전략 {i?'B':'A'} 편집</button>)}
    </div>}
    <div className="bt-form">
     <label>시작일<input type="date" aria-label="백테스팅 시작일" min={dates[0]} max={dates.at(-1)} value={form.start} onChange={e=>update('start',e.target.value)}/></label>
     <label>종료일<input type="date" aria-label="백테스팅 종료일" min={dates[0]} max={dates.at(-1)} value={form.end} onChange={e=>update('end',e.target.value)}/></label>
     <label>초기 투자금 (USD)<input inputMode="decimal" aria-label="백테스팅 초기 투자금" value={form.initial} onChange={e=>update('initial',e.target.value)}/></label>
     <label>월 적립금 (USD) · 0 가능<input inputMode="decimal" aria-label="백테스팅 월 적립금" value={form.monthly} onChange={e=>update('monthly',e.target.value)}/></label>
    </div>
    <h3>투자 종목과 비중</h3>
    <div className="ux3-bt-weights">
     {visible.map(({name,i})=><label key={name}>{name==='현금'?'현금 비중':name+' 비중'} (%)
      <input aria-label={(active?'B':'A')+' '+name+' 비중'} inputMode="decimal" value={form.weights[i]} onChange={e=>{if(i<symbols.length)setAdded(previous=>previous.includes(i)?previous:[...previous,i]);update('weights',form.weights.map((w,index)=>index===i?e.target.value:w))}}/></label>)}
    </div>
    {available.length>0&&<label className="ux3-bt-add">종목 추가
     <select aria-label="백테스팅 종목 추가" value="" onChange={e=>{const i=Number(e.target.value);if(Number.isInteger(i)&&i>=0&&i<symbols.length)setAdded(old=>old.includes(i)?old:[...old,i])}}>
      <option value="">+ 종목 선택</option>{available.map(v=><option key={v.i} value={v.i}>{v.name}</option>)}
     </select></label>}
    <p role="status" className={'ux3-bt-sum'+(Math.abs(sum-100)>.0001?' is-invalid':'')}>비중 합계: {sum.toFixed(2)}% / 100% {Math.abs(sum-100)>.0001?'· 100%가 되도록 수정해 주세요.':'· 유효한 비중'}</p>
    <div className="ux3-bt-actions">
     <button type="button" disabled={demo||manual||!view.loaded||!!view.error} onClick={importMine}>내 포트폴리오 가져오기</button>
     {advanced&&compare&&<button type="button" onClick={()=>{const other=active===0?1:0;setForms(prev=>other===0?[{...form,weights:[...form.weights]},prev[1]]:[prev[0],{...form,weights:[...form.weights]}]);setOutputs([null,null]);setNote('다른 전략으로 복제했어요.')}}>다른 전략에 복제</button>}
    </div>
    <button type="button" aria-expanded={advanced} onClick={()=>{setAdvanced(!advanced);if(advanced){setActive(0);setCompare(false)}}}> {advanced?'− 심화 설정 닫기':'+ 심화 설정 · A/B 비교 및 거래비용'}</button>
    {advanced&&<div className="ux3-bt-advanced" aria-label="심화 백테스팅 설정">
     <label className="ux3-bt-advanced-label"><input type="checkbox" checked={compare} onChange={e=>{setCompare(e.target.checked);setActive(0);setOutputs([null,null]);setError('')}}/> 전략 B와 비교하기</label>
     <div className="bt-form">
      <label>리밸런싱<select value={form.rebalance} onChange={e=>update('rebalance',e.target.value as Rebalance)}><option value="none">없음</option><option value="monthly">매월</option><option value="quarterly">매 분기</option><option value="annual">매년</option></select></label>
      <label>거래 수수료 (USD) · 0 가능<input inputMode="decimal" value={form.fee} onChange={e=>update('fee',e.target.value)}/></label>
      <label>슬리피지 (%)<input inputMode="decimal" value={form.slippage} onChange={e=>update('slippage',e.target.value)}/></label>
      <label>무위험 수익률 가정 (%)<input inputMode="decimal" value={form.rf} onChange={e=>update('rf',e.target.value)}/></label>
      <label>합성 벤치마크<select value={form.benchmark} onChange={e=>update('benchmark',e.target.value)}>{symbols.map(s=><option key={s} value={s}>{s}</option>)}</select></label>
     </div>
     <label className="ux3-bt-advanced-label"><input type="checkbox" checked={showBenchmark} onChange={e=>setShowBenchmark(e.target.checked)}/> 결과 차트에 벤치마크 표시</label>
     <div className="ux3-bt-actions"><button type="button" onClick={()=>{setSaved({...form,weights:[...form.weights]});setNote('설정을 이 화면 메모리에만 임시 저장했습니다.')}}>설정 임시 저장</button><button type="button" disabled={!saved} onClick={()=>saved&&replace({...saved,weights:[...saved.weights]})}>저장 설정 불러오기</button></div>
     <p>기존 BT2 계산: 정수 주식·센트 종가 체결. 배당·세금과 실제 시장 권리는 포함하지 않습니다.</p>
    </div>}
    <button type="button" className="ui-primary" onClick={run}>백테스트 계산{compare?' · A/B 함께 계산':''}</button>
    {error&&<p role="alert">{error}</p>}{note&&<p role="status">{note}</p>}
   </section>
   <section className="panel ux3-bt-result" aria-label="백테스팅 계산 결과">
    <h2>2. 결과 한눈에</h2>
    {!outputs[0]?<div className="ux3-empty"><p>아직 결과가 없습니다. 왼쪽에서 기간과 비중을 정한 뒤 <strong>백테스트 계산</strong>을 눌러 주세요.</p><p>첫 화면에는 평가액·누적 납입액·수익률·최대 낙폭과 차트를 우선 제공합니다.</p></div>:<>
     {outputs.map((out,i)=>out&&(!i||compare)&&<div key={i}>
      {compare&&<h3>전략 {i?'B':'A'}</h3>}
      <div className="ux3-bt-kpis">
       <div><span>최종 평가액</span><strong>{usd(out.result.valueCents)}</strong><small>합성 계산 결과</small></div>
       <div><span>누적 납입액</span><strong>{usd(out.result.contributedCents)}</strong><small>초기금 + 월 적립금</small></div>
       <div><span>기간 수익률 (TWR)</span><strong className={out.result.returnPct<0?'is-negative':'is-positive'}>{pct(out.result.returnPct)}</strong><small>납입 흐름 보정</small></div>
       <div><span>최대 낙폭 (MDD)</span><strong className="is-negative">{pct(out.result.mdd)}</strong><small>기간 내 고점 대비</small></div>
      </div></div>)}
     <Chart a={outputs[0]} b={compare?outputs[1]:null} benchmark={advanced&&showBenchmark}/>
    </>}
    {advanced&&output&&<details className="ux3-bt-advanced"><summary>전문 성과지표 및 결과 내보내기</summary>
     <p>관측치 {output.analysis.observations}개 · 1년 252관측 가정 · 벤치마크: {output.analysis.benchmarkId??'미제공'}</p>
     <dl className="bt2-metrics">{Object.entries(output.analysis.metrics).map(([key,m])=><div key={key}><dt>{metricNames[key]??key}</dt><dd>{m.value===null?'미제공':percentageMetrics.has(key)?pct(m.value):m.value.toFixed(3)}</dd>{m.value===null&&<small>{m.reason}</small>}</div>)}</dl>
     <p>각 지표는 합성 시계열에 기반합니다. 짧은 기간의 연환산 결과는 미래 성과 예측이 아닙니다.</p>
     <div className="ux3-bt-actions"><button type="button" disabled={demo} onClick={exportResult}>계산 결과 CSV</button><button type="button" disabled={demo} onClick={()=>download('synthetic-strategy-'+(active?'B':'A')+'.json',JSON.stringify({source:'existing-synthetic',form},null,2),'application/json')}>설정 JSON</button></div>
     <details><summary>가상 매매 내역 ({output.result.trades.length}건)</summary>
      <div className="pa-table-wrap" tabIndex={0} role="region" aria-label="UX3 가상 전략 매매 내역"><table><thead><tr><th scope="col">날짜</th><th scope="col">종목</th><th scope="col">구분</th><th scope="col">수량</th><th scope="col">체결가</th><th scope="col">수수료</th></tr></thead><tbody>{output.result.trades.map((trade,i)=><tr key={i}><td>{trade.date}</td><td>{trade.id}</td><td>{trade.side==='buy'?'매수':'매도'}</td><td>{trade.shares}</td><td>{usd(trade.executionCents)}</td><td>{usd(trade.feeCents)}</td></tr>)}</tbody></table></div>
     </details>
    </details>}
   </section>
  </div>
  <p className="ux3-bt-footer">출처: 기존 합성 시계열 · 계산: 기존 BT2 엔진 및 AN2 지표 · 기존 BT1 결과와 계산 규칙이 다른 부분은 엔진을 합병하지 않고 보존했습니다. 이 시뮬레이션으로 실제 주문은 발생하지 않습니다.</p>
 </div>;
}
