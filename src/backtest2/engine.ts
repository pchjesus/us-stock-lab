/** Read-only strategy simulation. No orders, account writes, real provider inputs or persistence. */
import {prepareAlignedHistory,type AssetHistoryInput,type CorporateAction} from '../eod/alignment';
export type SyntheticSeries={id:string;points:readonly {date:string;closeCents:number}[]};
export type BacktestInput={kind:'synthetic';series:readonly SyntheticSeries[]}|{kind:'offline-fixture';assets:readonly AssetHistoryInput[]};
type MaterializedSeries=SyntheticSeries&{actions:CorporateAction[]};
export type Rebalance='none'|'monthly'|'quarterly'|'annual';
export interface StrategyConfig {
 start:string;end:string;initialCents:number;monthlyCents:number;
 allocations:readonly {id:string;bps:number}[];cashBps:number;
 rebalance:Rebalance;feeCents:number;slippageBps:number; dividendPolicy?:'cash'|'reinvest';
}
export interface SimTrade {date:string;id:string;side:'buy'|'sell';shares:number;markCents:number;executionCents:number;feeCents:number;slippageCents:number}
export interface SimPoint {date:string;flowCents:number;contributedCents:number;cashCents:number;receivableCents:number;dividendsPaidCents:number;valueCents:number;units:number[];returnIndex:number;drawdown:number;feesCents:number;slippageCents:number;rebalanced:boolean}
export interface StrategyResult {
 source:'synthetic'|'offline-fixture';currency:'USD';ids:string[];points:SimPoint[];trades:SimTrade[];
 contributedCents:number;valueCents:number;cashCents:number;receivableCents:number;dividendsPaidCents:number;feesCents:number;slippageCents:number;returnPct:number;mdd:number;
 first:string;last:string;config:StrategyConfig;
}
const MAX=BigInt(Number.MAX_SAFE_INTEGER),BP=10000n;
const integer=(v:number,min=0,max=Number.MAX_SAFE_INTEGER)=>Number.isSafeInteger(v)&&v>=min&&v<=max;
const safe=(v:bigint)=>{if(v<0n||v>MAX)throw Error('금액 또는 수량 범위 초과');return Number(v)};
const idOk=(v:unknown):v is string=>typeof v==='string'&&v.trim()===v&&v.length>0&&v.length<=128&&!/[\u0000-\u001f\u007f]/.test(v);
function date(v:string):number {
 if(typeof v!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(v)||v<'1900-01-01'||v>'2199-12-31')throw Error('날짜 형식 또는 지원 범위 오류');
 const t=Date.parse(v+'T00:00:00Z');
 if(!Number.isFinite(t)||new Date(t).toISOString().slice(0,10)!==v)throw Error('유효하지 않은 날짜');
 return t;
}
function cents(s:string):number{
 if(typeof s!=='string'||!/^(?:0|[1-9]\d{0,11})(?:\.\d{1,2}0*|\.0+)?$/.test(s))throw Error('센트 미만 가격은 아직 지원하지 않습니다.');
 const [a,b='']=s.split('.');const n=BigInt(a)*100n+BigInt(b.slice(0,2).padEnd(2,'0'));if(n===0n)throw Error('가격은 양수여야 합니다.');return safe(n);
}
function anniversary(start:string,offset:number):string{
 const [y,m,d]=start.split('-').map(Number),base=new Date(Date.UTC(y,m-1+offset,1));
 const last=new Date(Date.UTC(base.getUTCFullYear(),base.getUTCMonth()+1,0)).getUTCDate();
 base.setUTCDate(Math.min(d,last));return base.toISOString().slice(0,10);
}
function period(d:string,r:Rebalance):number{
 const y=Number(d.slice(0,4)),m=Number(d.slice(5,7));
 return r==='monthly'?y*12+m:r==='quarterly'?y*4+Math.floor((m-1)/3):y;
}
function materialize(input:BacktestInput,c:StrategyConfig):MaterializedSeries[]{
 if(input.kind==='synthetic'){
  if(!Array.isArray(input.series))throw Error('합성 가격 입력 오류');
  return (input.series as readonly SyntheticSeries[]).map(s=>({id:s.id,points:s.points.map(p=>({...p})),actions:[]}));
 }
 if(input.kind!=='offline-fixture')throw Error('실제 공급자 데이터는 지원하지 않습니다.');
 if(!Array.isArray(input.assets)||input.assets.length<1||input.assets.length>50)throw Error('fixture 종목 수 오류');
 // Revalidate trusted fixture contracts at the boundary. No adjusted-price execution.
 const h=prepareAlignedHistory(input.assets,'raw-events');
 if(h.status!=='ready')throw Error('이력 검증 실패: '+h.reason);
 if(input.assets.some(a=>a.request.start!==c.start||a.request.end!==c.end))throw Error('fixture 조회 기간과 시뮬레이션 기간이 일치해야 합니다.');
 return h.assets.map(a=>({id:a.instrumentId,points:a.prices.map(p=>({date:p.sessionDateET,closeCents:cents(p.closeDecimal)})),actions:a.actions}));
}
/** Deterministic close-based, integer-share strategy. Monthly contributions are at the
 * first available session on/after each civil anniversary. Scheduled rebalances occur
 * at the first available session of a new calendar period. All trades use that day's close
 * plus/minus explicit slippage; this is a hypothetical rule, not a tradable close signal.
 */
export function simulateStrategy(input:BacktestInput,config:StrategyConfig):StrategyResult {
 const c=structuredClone(config);
 if(date(c.start)>date(c.end)||!integer(c.initialCents,1)||!integer(c.monthlyCents)||!integer(c.cashBps,0,10000)||!integer(c.feeCents)||!integer(c.slippageBps,0,9999)||!['none','monthly','quarterly','annual'].includes(c.rebalance)||c.dividendPolicy!==undefined&&!['cash','reinvest'].includes(c.dividendPolicy)||!Array.isArray(c.allocations)||c.allocations.length<1||c.allocations.length>50)throw Error('전략 설정 오류');
 const map=new Map<string,number>();
 for(const a of c.allocations){if(!idOk(a.id)||map.has(a.id)||!integer(a.bps,0,10000))throw Error('종목 또는 비중 오류');map.set(a.id,a.bps)}
 if([...map.values()].reduce((s,v)=>s+v,c.cashBps)!==10000)throw Error('현금 포함 비중 합계는 100%여야 합니다.');
 const series=materialize(input,c).sort((a,b)=>a.id<b.id?-1:a.id>b.id?1:0);
 if(series.length!==map.size||series.some((s,i)=>!idOk(s.id)||!map.has(s.id)||i>0&&s.id===series[i-1].id||!Array.isArray(s.points)||s.points.length<2||s.points.length>5000))throw Error('가격 입력과 전략 종목이 일치해야 합니다.');
 const ids=series.map(s=>s.id),weights=ids.map(id=>BigInt(map.get(id)!));
 const dates=series[0].points.map(p=>p.date);
 for(let i=0;i<dates.length;i++){date(dates[i]);if(i&&dates[i]<=dates[i-1])throw Error('날짜 중복 또는 역순');}
 for(const s of series)if(s.points.length!==dates.length||s.points.some((p,i)=>p.date!==dates[i]||!integer(p.closeCents,1)))throw Error('동일 날짜의 양수 센트 가격이 필요합니다.');
 if(input.kind==='synthetic'&&(c.start<dates[0]||c.end>dates.at(-1)!))throw Error('합성 데이터 지원 기간을 벗어났습니다.');
 const selected=dates.map((d,i)=>({d,i})).filter(x=>x.d>=c.start&&x.d<=c.end);
 if(selected.length<2)throw Error('최소 두 거래일이 필요합니다.');
 const units=ids.map(()=>0n),points:SimPoint[]=[],trades:SimTrade[]=[];
 let cash=0n,contributed=0n,fees=0n,slip=0n,receivable=0n,dividendsPaid=0n,prior=0n,index=1,peak=1,mdd=0,month=1,next=anniversary(c.start,1);
 const fee=BigInt(c.feeCents),bps=BigInt(c.slippageBps);
 const pending:{k:number;payDate:string;amount:bigint}[]=[];
 const actionMaps=series.map(s=>new Map(s.actions.map(e=>[e.effectiveDate,e])));
 const entitlement=(amount:string,shares:bigint)=>{const [a,b='']=amount.split('.');const denominator=10n**BigInt(b.length);const numerator=BigInt(a+b)*shares*100n;let q=numerator/denominator;const rem=numerator%denominator;if(rem*2n>denominator||(rem*2n===denominator&&q%2n===1n))q++;safe(q);return q};
 const updateIndex=(factor:number)=>{index*=factor;if(!Number.isFinite(index)||index<=0)throw Error('수익률 범위 오류');peak=Math.max(peak,index);mdd=Math.min(mdd,index/peak-1)};
 for(let j=0;j<selected.length;j++){
  const {d,i}=selected[j],marks=series.map(s=>BigInt(s.points[i].closeCents));
  // Corporate actions occur before that day's close trades. Only previous close holdings qualify.
  for(let k=0;k<ids.length;k++){
   const e=actionMaps[k].get(d);if(!e||units[k]===0n)continue;
   if(e.kind==='split'){const n=units[k]*BigInt(e.newShares),den=BigInt(e.oldShares);if(n%den!==0n)throw Error('분할 단주 정산 미지원');units[k]=n/den;safe(units[k]);}
   else {const amount=entitlement(e.amountPerShare,units[k]);receivable+=amount;safe(receivable);if(amount>0n)pending.push({k,payDate:e.payDate,amount});}
  }
  const paid=ids.map(()=>0n);
  for(let k=pending.length-1;k>=0;k--){const e=pending[k];if(e.payDate<=d){cash+=e.amount;receivable-=e.amount;dividendsPaid+=e.amount;paid[e.k]+=e.amount;pending.splice(k,1);safe(cash);safe(dividendsPaid)}}
  const value=()=>cash+receivable+units.reduce((sum,u,k)=>sum+u*marks[k],0n);
  const before=value();safe(before);
  if(j){if(prior<=0n||before<=0n)throw Error('평가액이 0인 기간 수익률은 지원하지 않습니다.');updateIndex(Number(before)/Number(prior))}
  let flow=j===0?BigInt(c.initialCents):0n;
  while(c.monthlyCents&&next<=d){flow+=BigInt(c.monthlyCents);next=anniversary(c.start,++month)}
  cash+=flow;contributed+=flow;safe(cash);safe(contributed);
  const capital=value();safe(capital);
  const rebalanced=j>0&&c.rebalance!=='none'&&period(d,c.rebalance)!==period(selected[j-1].d,c.rebalance);
  const offset=(k:number)=>(marks[k]*bps+BP-1n)/BP;
  const record=(k:number,side:'buy'|'sell',n:bigint,execution:bigint)=>{
   const sl=n*offset(k);fees+=fee;slip+=sl;safe(fees);safe(slip);
   trades.push({date:d,id:ids[k],side,shares:safe(n),markCents:safe(marks[k]),executionCents:safe(execution),feeCents:c.feeCents,slippageCents:safe(sl)});
  };
  const buy=(k:number,budget:bigint,maxShares:bigint|null)=>{
   if(budget<=fee||cash<=fee)return;
   const price=marks[k]+offset(k);safe(price);
   const available=budget<cash?budget:cash;
   if(available<=fee)return;
   let n=(available-fee)/price;if(maxShares!==null&&n>maxShares)n=maxShares;
   if(n<=0n)return;
   cash-=n*price+fee;units[k]+=n;safe(units[k]);record(k,'buy',n,price);
  };
  if(rebalanced){
   // Pre-cost capital targets, whole shares; sell first, then buy in stable ID order.
   const targets=weights.map((w,k)=>capital*w/BP/marks[k]);
   const reserve=capital*BigInt(c.cashBps)/BP;
   for(let k=0;k<ids.length;k++){
    const n=units[k]-targets[k];if(n<=0n)continue;
    const price=marks[k]-offset(k);if(price<=0n||n*price<=fee)continue;
    cash+=n*price-fee;units[k]-=n;safe(cash);record(k,'sell',n,price);
   }
   for(let k=0;k<ids.length;k++){const need=targets[k]-units[k];if(need>0n)buy(k,cash>reserve?cash-reserve:0n,need)}
  }else {
   if(flow>0n)for(let k=0;k<ids.length;k++)buy(k,flow*weights[k]/BP,null);
   // Pay-date reinvestment uses received dividends only; scheduled rebalance takes precedence.
   if(c.dividendPolicy==='reinvest')for(let k=0;k<ids.length;k++)if(paid[k]>0n)buy(k,paid[k],null);
  }
  const after=value();safe(after);
  // End-of-period external flow precedes execution. Costs reduce the post-flow subperiod.
  if(capital<=0n||after<=0n)throw Error('평가액이 0인 시뮬레이션은 지원하지 않습니다.');
  updateIndex(Number(after)/Number(capital));
  points.push({date:d,flowCents:safe(flow),contributedCents:safe(contributed),cashCents:safe(cash),receivableCents:safe(receivable),dividendsPaidCents:safe(dividendsPaid),valueCents:safe(after),units:units.map(safe),returnIndex:index,drawdown:index/peak-1,feesCents:safe(fees),slippageCents:safe(slip),rebalanced});
  prior=after;
 }
 return {source:input.kind,currency:'USD',ids,points,trades,contributedCents:safe(contributed),valueCents:safe(prior),cashCents:safe(cash),receivableCents:safe(receivable),dividendsPaidCents:safe(dividendsPaid),feesCents:safe(fees),slippageCents:safe(slip),returnPct:index-1,mdd,first:points[0].date,last:points.at(-1)!.date,config:c};
}
