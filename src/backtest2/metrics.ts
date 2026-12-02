/** AN2 synthetic/fixture strategy metrics. Never derive historical performance from current account. */
import type {StrategyResult} from './engine';
import {xirr,type Metric,type Observation} from '../performance/core';
export type Benchmark={id:string;points:readonly {date:string;closeCents:number}[]};
export interface StrategyMetrics {metrics:Record<string,Metric>;benchmarkIndex:number[]|null;observations:number;annualSessions:number|null;benchmarkId:string|null}
const missing=(reason:string):Metric=>({value:null,reason});
const value=(v:number):Metric=>Number.isFinite(v)?{value:v}:missing('수치 범위 초과');
const mean=(a:number[])=>a.reduce((s,v)=>s+v,0)/a.length;
const variance=(a:number[])=>{const m=mean(a);return a.reduce((s,v)=>s+(v-m)**2,0)/(a.length-1)};
const covariance=(a:number[],b:number[])=>{const x=mean(a),y=mean(b);return a.reduce((s,v,i)=>s+(v-x)*(b[i]-y),0)/(a.length-1)};
/** Per-session risk estimates use explicitly selected session count, not inferred actual market calendar.
 * Initial execution cost stays in TWR/MDD/XIRR but is not treated as a separate daily return.
 */
export function strategyMetrics(result:StrategyResult,benchmark:Benchmark|null,annualRf:number|null,annualSessions:number|null):StrategyMetrics {
 const p=result.points;
 if(p.length<2||p.some((x,i)=>!Number.isFinite(x.returnIndex)||x.returnIndex<=0||i>0&&x.date<=p[i-1].date))throw Error('성과 이력이 유효하지 않습니다.');
 if(annualRf!==null&&(!Number.isFinite(annualRf)||annualRf<=-1||annualRf>1))throw Error('연 무위험수익률 범위는 -100% 초과, 100% 이하입니다.');
 if(annualSessions!==null&&(!Number.isSafeInteger(annualSessions)||annualSessions<1||annualSessions>366))throw Error('연환산 관측 수 범위 오류');
 const days=p.map(x=>Date.parse(x.date+'T00:00:00Z')/86400000);
 const ret=p.slice(1).map((x,i)=>x.returnIndex/p[i].returnIndex-1),n=ret.length;
 const ok=n>=2&&annualSessions!==null&&ret.every(Number.isFinite);
 const why=n<2?'최소 두 구간 수익률 필요':annualSessions===null?'연간 관측 수 가정이 필요합니다.':'수익률 계산 불가';
 const k=annualSessions??1;
 const rows:Observation[]=p.map((x,i)=>({date:x.date,day:days[i],value:i===0?x.flowCents:x.valueCents,flow:i===0?0:x.flowCents,benchmark:null,rf:null}));
 const m:Record<string,Metric>={TWR:value(result.returnPct),MDD:value(result.mdd),XIRR:xirr(rows),CAGR:p.slice(1).some(x=>x.flowCents!==0)?missing('추가 납입이 있어 단순 CAGR 미제공'):value(Math.expm1(Math.log(p.at(-1)!.returnIndex)*365/(days.at(-1)!-days[0]))),Volatility:ok?value(Math.sqrt(variance(ret)*k)):missing(why)};
 const rf=annualRf===null?null:Math.expm1(Math.log1p(annualRf)/k);
 const excess=rf===null?[]:ret.map(x=>x-rf);
 const rfWhy=rf===null?'연 무위험수익률 가정을 입력하세요.':why;
 const sd=ok&&rf!==null?Math.sqrt(variance(excess)):0,down=ok&&rf!==null?Math.sqrt(mean(excess.map(x=>Math.min(0,x)**2))):0;
 m.Sharpe=ok&&rf!==null&&sd>0?value(mean(excess)/sd*Math.sqrt(k)):missing(ok&&rf!==null?'초과수익률 표준편차 0':rfWhy);
 m.Sortino=ok&&rf!==null&&down>0?value(mean(excess)/down*Math.sqrt(k)):missing(ok&&rf!==null?'하방편차 0':rfWhy);
 const bm=benchmark?.points;
 const aligned=!!bm&&bm.length===p.length&&bm.every((x,i)=>x.date===p[i].date&&Number.isSafeInteger(x.closeCents)&&x.closeCents>0);
 const br=aligned?bm!.slice(1).map((x,i)=>x.closeCents/bm![i].closeCents-1):[];
 const benchWhy=!aligned?'같은 날짜의 벤치마크 가격 필요':why;
 const v=ok&&aligned?variance(br):0,vp=ok?variance(ret):0,cov=ok&&aligned?covariance(ret,br):0;
 const beta=ok&&aligned&&v>0?cov/v:null;
 m.Beta=beta!==null?value(beta):missing(ok&&aligned?'벤치마크 분산 0':benchWhy);
 m.Alpha=beta!==null&&rf!==null?value((mean(ret)-rf-beta*(mean(br)-rf))*k):missing(beta!==null?'무위험수익률 필요':benchWhy);
 m.Correlation=beta!==null&&vp>0?value(Math.max(-1,Math.min(1,cov/Math.sqrt(v*vp)))):missing(ok&&aligned?'분산 0':benchWhy);
 const active=aligned?ret.map((x,i)=>x-br[i]):[],te=ok&&aligned?Math.sqrt(variance(active)):0;
 m['Tracking Error']=ok&&aligned?value(te*Math.sqrt(k)):missing(benchWhy);
 m['Information Ratio']=ok&&aligned&&te>0?value(mean(active)/te*Math.sqrt(k)):missing(ok&&aligned?'추적오차 0':benchWhy);
 return {metrics:m,benchmarkIndex:aligned?bm!.map(x=>x.closeCents/bm![0].closeCents):null,observations:n,annualSessions,benchmarkId:aligned?benchmark!.id:null};
}
