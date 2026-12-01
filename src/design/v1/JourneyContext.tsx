import {useCurrency} from '../../preferences';

export type JourneyContextVariant='home'|'portfolio'|'analysis';

/** Shared account display. Keeps identical money formats, sign colours, typography
 * and sample-data warnings across three DIFFERENT page jobs. Display-only. */
export function JourneyAccountContext({variant,total,cash,positions,unrealized,source}:{
 variant:JourneyContextVariant;total:number;cash:number;positions:number;unrealized:number;source:string
}){
 const {format}=useCurrency();
 const home=variant==='home',analysis=variant==='analysis';
 const items=home
  ?[{label:'현재 총자산',value:format(total)},{label:'보유 종목',value:positions+'개'}]
  :analysis
   ?[{label:'총자산',value:format(total)},{label:'보유 종목',value:positions+'개'},{label:'현금',value:format(cash)}]
   :[{label:'총자산',value:format(total)},{label:'가용 현금',value:format(cash)},{label:'평가손익',value:format(unrealized),amount:unrealized}];
 const label=home?'홈 계좌 요약':analysis?'분석 대상 계좌':'관리 대상 계좌';
 return <section className={'journey-account-context journey-account-'+variant} aria-label={label}>
  <div className="journey-account-identity"><span>{home?'MY ACCOUNT':analysis?'ANALYSIS TARGET':'ACCOUNT OVERVIEW'}</span><strong>{source} 합성 계좌</strong><small>학습용 합성 시세 · 실거래 불가</small></div>
  <dl className="journey-account-values">{items.map(x=><div key={x.label}><dt>{x.label}</dt><dd className={x.amount===undefined?'':x.amount>0?'journey-positive':x.amount<0?'journey-negative':'journey-neutral'} data-testid={x.label==='총자산'||x.label==='현재 총자산'?'total-assets':undefined}>{x.value}</dd></div>)}</dl>
  <a className="journey-account-link" href={home?'#portfolio':analysis?'#portfolio':'#portfolio/analysis'}>{home?'자산 관리':analysis?'보유 내역':'비중 분석'} <span aria-hidden="true">↗</span></a>
 </section>;
}
