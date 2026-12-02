import {useState} from 'react';
import type {AccountView} from '../TradingUI';
import {dates,symbols,importPortfolioPreset} from '../backtest';
import {parseScenario} from '../portfolioAnalysis';
import {parseCents} from '../trading';
import {formatDisplay} from '../preferences';
import {simulateStrategy,type StrategyResult,type Rebalance} from './engine';
import {existingSyntheticInput} from './synthetic';
import {strategyMetrics,type Benchmark} from './metrics';
import './advanced.css';
export type Form={start:string;end:string;initial:string;monthly:string;weights:string[];rebalance:Rebalance;fee:string;slippage:string;rf:string;benchmark:string};
export const initial=():Form=>({start:dates[0],end:dates.at(-1)!,initial:'10000',monthly:'0',weights:symbols.map((_,i)=>i===0?'100':'0').concat('0'),rebalance:'none',fee:'0',slippage:'0',rf:'0',benchmark:'VOO'});
const usd=(n:number)=>formatDisplay(n,'USD'),pct=(n:number)=> (n*100).toFixed(2)+'%';
function decimal(s:string,min:number,max:number){if(!/^-?\d+(?:\.\d{1,2})?$/.test(s))throw Error('숫자는 소수 둘째 자리까지 입력하세요.');const n=Number(s);if(!Number.isFinite(n)||n<min||n>max)throw Error('입력 범위 오류');return n}
function download(name:string,body:string,type:string){const url=URL.createObjectURL(new Blob([body],{type}));const a=document.createElement('a');a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)}
export type Output={result:StrategyResult;analysis:ReturnType<typeof strategyMetrics>};
/** Unlike trade price parsing, strategy fee and monthly contribution may be zero. */
function nonnegativeCents(s:string):number{
 if(!/^\d+(?:\.\d{1,2})?$/.test(s))throw Error('금액은 0 이상의 센트 단위 숫자여야 합니다.');
 const [whole,decimal='']=s.split('.');
 const cents=BigInt(whole)*100n+BigInt(decimal.padEnd(2,'0'));
 if(cents>BigInt(Number.MAX_SAFE_INTEGER))throw Error('금액 범위 초과');
 return Number(cents);
}
export function calculate(f:Form):Output{
 const w=parseScenario(f.weights),active=symbols.filter((_,i)=>w[i]>0),ids=active.length?active:[symbols[0]];
 const r=simulateStrategy(existingSyntheticInput(ids),{start:f.start,end:f.end,initialCents:parseCents(f.initial),monthlyCents:nonnegativeCents(f.monthly),allocations:ids.map(id=>({id,bps:w[symbols.indexOf(id)]})),cashBps:w.at(-1)!,rebalance:f.rebalance,feeCents:nonnegativeCents(f.fee),slippageBps:Math.round(decimal(f.slippage,0,99.99)*100)});
 const input=existingSyntheticInput([f.benchmark]);
 const benchmark:Benchmark|null=input.kind==='synthetic'?{id:f.benchmark,points:input.series[0].points.filter(p=>p.date>=r.first&&p.date<=r.last)}:null;
 return {result:r,analysis:strategyMetrics(r,benchmark,f.rf.trim()===''?null:decimal(f.rf,-99.99,100)/100,252)};
}
const percentages=new Set(['TWR','MDD','XIRR','CAGR','Volatility','Alpha','Tracking Error']);
const labels:Record<string,string>={TWR:'기간 수익률',MDD:'최대 낙폭',XIRR:'현금흐름 연환산 수익률',CAGR:'단순 연복리',Volatility:'연환산 변동성',Sharpe:'샤프 비율',Sortino:'소르티노 비율',Beta:'베타',Alpha:'연환산 알파 (산술)',Correlation:'상관계수','Tracking Error':'추적오차','Information Ratio':'정보비율'};
export function Chart({a,b,benchmark}:{a:Output|null;b:Output|null;benchmark:boolean}){
 if(!a&&!b)return null;
 const first=a??b!,same=!a||!b||a.result.points.length===b.result.points.length&&a.result.points.every((p,i)=>p.date===b.result.points[i].date);
 if(!same)return <p role="status">기간이 달라 공통 축 비교를 생략했어. 같은 날짜로 계산해 봐.</p>;
 const lines=[...(a?[{name:'A',values:a.result.points.map(p=>p.returnIndex),color:'#3461af'}]:[]),...(b?[{name:'B',values:b.result.points.map(p=>p.returnIndex),color:'#c46c20'}]:[]),...(benchmark&&first.analysis.benchmarkIndex&&(!a||!b||a.analysis.benchmarkId===b.analysis.benchmarkId)?[{name:'벤치마크 '+first.analysis.benchmarkId,values:first.analysis.benchmarkIndex,color:'#64748b'}]:[])];
 const values=lines.flatMap(l=>l.values),lo=Math.min(1,...values),hi=Math.max(1,...values);
 return <section className="panel bt2-chart"><h3>흐름 조정 누적 수익률</h3><svg viewBox="0 0 640 200" role="img" aria-label="합성 전략 누적 수익률 공통 축"><line x1="20" x2="620" y1="170" y2="170" stroke="currentColor" opacity=".2"/>{lines.map(l=><polyline key={l.name} fill="none" stroke={l.color} strokeWidth="3" points={l.values.map((v,i)=>[20+i/(l.values.length-1)*600,170-(v-lo)/(hi-lo||1)*145].join(',')).join(' ')}/>)}<text x="20" y="192" fill="currentColor">{first.result.first}</text><text x="620" y="192" textAnchor="end" fill="currentColor">{first.result.last}</text></svg><p>{lines.map(l=>l.name).join(' · ')} · 공통 축 {pct(lo-1)} ~ {pct(hi-1)} · 벤치마크는 비용 없는 합성 가격 지수</p></section>;
}
export function AdvancedWorkspace({view,manual,onClose}:{view:AccountView;manual:boolean;onClose:()=>void}){
 const [forms,setForms]=useState<[Form,Form]>(()=>[initial(),{...initial(),rebalance:'monthly'}]);
 const [outputs,setOutputs]=useState<[Output|null,Output|null]>([null,null]),[active,setActive]=useState<0|1>(0),[err,setErr]=useState(''),[note,setNote]=useState(''),[saved,setSaved]=useState<Form|null>(null),[showBenchmark,setShowBenchmark]=useState(true);
 const form=forms[active],label=active?'B':'A';
 function replace(next:Form){setForms(fs=>active===0?[next,fs[1]]:[fs[0],next]);setOutputs(os=>active===0?[null,os[1]]:[os[0],null]);setErr('');setNote('')}
 function update<K extends keyof Form>(key:K,v:Form[K]){replace({...form,[key]:v})}
 function run(){try{const output=calculate(form);setOutputs(os=>active===0?[output,os[1]]:[os[0],output]);setErr('')}catch(e){setOutputs(os=>active===0?[null,os[1]]:[os[0],null]);setErr(e instanceof Error?e.message:'계산 실패')}}
 function copyPortfolio(){try{const p=importPortfolioPreset(view,{manual});replace({...form,initial:(p.initialCents/100).toFixed(2),monthly:'0',weights:p.weights.map(v=>(v/100).toFixed(2))});setNote('현재 합성 계좌의 평가 비중·현금·총자산만 복사했어. 과거 거래 내역은 가져오지 않아.')}catch(e){setErr(e instanceof Error?e.message:'가져오기 실패')}}
 const output=outputs[active];
 function exportResult(){if(!output)return;const r=output.result;const csv=['date,source,currency,flow_cents,contributed_cents,cash_cents,value_cents,return_index,drawdown,fees_cents,slippage_cents',...r.points.map(p=>[p.date,r.source,r.currency,p.flowCents,p.contributedCents,p.cashCents,p.valueCents,p.returnIndex,p.drawdown,p.feesCents,p.slippageCents].join(','))].join('\n');download('synthetic-backtest-'+label+'.csv',csv,'text/csv;charset=utf-8')}
 return <div className="bt2-workspace" aria-label="심화 백테스팅 작업실">
  <div className="bt2-top"><div><h1>전략 실험실</h1><p>교육용 합성 이력 · 실제 시세·투자 성과 아님 · 현재 계좌에 반영되지 않음</p></div><button type="button" onClick={onClose}>기존 백테스트로 돌아가기</button></div>
  <div className="bt2-layout"><section className="panel bt2-editor"><div className="bt2-switch" role="group" aria-label="심화 전략 선택">{([0,1] as const).map(i=><button key={i} type="button" aria-pressed={active===i} onClick={()=>{setActive(i);setErr('');setNote('')}}>전략 {i?'B':'A'}</button>)}</div>
  <h2>전략 {label} 설정</h2><div className="bt-form"><label>시작일<input type="date" min={dates[0]} max={dates.at(-1)} value={form.start} onChange={e=>update('start',e.target.value)}/></label><label>종료일<input type="date" min={dates[0]} max={dates.at(-1)} value={form.end} onChange={e=>update('end',e.target.value)}/></label><label>초기 자금 (USD)<input inputMode="decimal" value={form.initial} onChange={e=>update('initial',e.target.value)}/></label><label>월 납입금 (USD)<input inputMode="decimal" value={form.monthly} onChange={e=>update('monthly',e.target.value)}/></label></div>
  <h3>종목·현금 비중 (%)</h3><p>0%는 미선택 · 전체 합계 100%</p><div className="bt-weights">{[...symbols,'현금'].map((s,i)=><label key={s}>{s}<input inputMode="decimal" aria-label={'심화 '+label+' '+s+' 비중'} value={form.weights[i]} onChange={e=>update('weights',form.weights.map((v,j)=>i===j?e.target.value:v))}/></label>)}</div>
  <div className="bt2-actions"><button type="button" disabled={manual||!view.loaded||!!view.error} onClick={copyPortfolio}>현재 합성 포트폴리오 복사</button><button type="button" onClick={()=>{const other=active===0?1:0;setForms(fs=>other===0?[structuredClone(form),fs[1]]:[fs[0],structuredClone(form)]);setOutputs(os=>other===0?[null,os[1]]:[os[0],null]);setNote('다른 전략에 설정을 복제했어.')}}>다른 전략으로 복제</button><button type="button" onClick={()=>{setSaved(structuredClone(form));setNote('현재 화면에 임시 저장했어.')}}>설정 임시 저장</button><button type="button" disabled={!saved} onClick={()=>{if(saved)replace(structuredClone(saved))}}>저장 설정 불러오기</button></div>{note&&<p role="status">{note}</p>}{manual&&<p>수기 계좌는 가져오지 않아.</p>}
  <details className="bt2-conditions"><summary>심화 조건 · 비용 및 벤치마크</summary><div className="bt-form"><label>리밸런싱<select value={form.rebalance} onChange={e=>update('rebalance',e.target.value as Rebalance)}><option value="none">없음</option><option value="monthly">매월</option><option value="quarterly">분기</option><option value="annual">연간</option></select></label><label>건당 수수료 (USD)<input inputMode="decimal" value={form.fee} onChange={e=>update('fee',e.target.value)}/></label><label>슬리피지 (%)<input inputMode="decimal" value={form.slippage} onChange={e=>update('slippage',e.target.value)}/></label><label>연 무위험수익률 가정 (%)<input inputMode="decimal" value={form.rf} onChange={e=>update('rf',e.target.value)}/></label><label>합성 벤치마크<select value={form.benchmark} onChange={e=>update('benchmark',e.target.value)}>{symbols.map(s=><option key={s}>{s}</option>)}</select></label></div><p>정수 주·센트 종가 체결 가정. 실제 거래일·배당·세금 미반영. 연환산 위험 지표는 연 252관측 가정.</p></details>
  <button type="button" className="ui-primary" onClick={run}>심화 전략 {label} 계산</button>{err&&<p role="alert">{err}</p>}</section>
  <div className="bt2-output"><section className="panel"><h2>A/B 전략 결과</h2><div className="bt2-kpis">{outputs.map((o,i)=><div key={i}><h3>전략 {i?'B':'A'}</h3>{o?<><strong>{usd(o.result.valueCents)}</strong><p>TWR {pct(o.result.returnPct)} · MDD {pct(o.result.mdd)}</p><small>납입 {usd(o.result.contributedCents)} · 비용 {usd(o.result.feesCents+o.result.slippageCents)}</small></>:<p>계산 전</p>}</div>)}</div><label><input type="checkbox" checked={showBenchmark} onChange={e=>setShowBenchmark(e.target.checked)}/> 합성 벤치마크 표시</label></section><Chart a={outputs[0]} b={outputs[1]} benchmark={showBenchmark}/>
  {output&&<section className="panel" aria-label="전문 성과 분석"><h2>전략 {label} 전문 성과 분석</h2><p>합성 자료 · {output.analysis.observations}개 구간 · 연 252관측 가정 · 무위험수익률 {form.rf||'미설정'}% · 벤치마크 {output.analysis.benchmarkId??'미제공'}</p><dl className="bt2-metrics">{Object.entries(output.analysis.metrics).map(([key,m])=><div key={key}><dt>{labels[key]??key} ({key})</dt><dd>{m.value===null?'미제공':percentages.has(key)?pct(m.value):m.value.toFixed(3)}</dd>{m.value===null&&<small>{m.reason}</small>}</div>)}</dl><p>초기 비용은 TWR·MDD·XIRR에 포함하고, 일간 위험 지표는 첫 종가 이후 구간만 사용해. 짧은 합성 구간의 연환산 수치는 실제 투자 예측이 아니야.</p><div className="bt2-actions"><button type="button" onClick={exportResult}>날짜별 결과 CSV 내보내기</button><button type="button" onClick={()=>download('synthetic-strategy-'+label+'.json',JSON.stringify({source:'synthetic',form},null,2),'application/json')}>설정 JSON 내보내기</button></div><details><summary>가상 매매 내역 ({output.result.trades.length}건)</summary><div className="pa-table-wrap" tabIndex={0} role="region" aria-label="심화 가상 매매 내역"><table><thead><tr><th>날짜</th><th>종목</th><th>구분</th><th>수량</th><th>체결가</th><th>수수료</th></tr></thead><tbody>{output.result.trades.map((t,i)=><tr key={i}><td>{t.date}</td><td>{t.id}</td><td>{t.side==='buy'?'매수':'매도'}</td><td>{t.shares}</td><td>{usd(t.executionCents)}</td><td>{usd(t.feeCents)}</td></tr>)}</tbody></table></div></details></section>}
  </div></div><p>설정 임시 저장은 화면 메모리에서만 유지돼. 실제 가격 데이터·계좌 거래는 연결하지 않아.</p>
 </div>
}
