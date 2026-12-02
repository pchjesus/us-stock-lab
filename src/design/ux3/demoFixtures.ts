/**
 * UX3 design-only fixtures. These values are intentionally fictional:
 * never pass them to trading, account, market-provider or learning APIs.
 * No storage, network request or random seed is used.
 */
export type UX3ScenarioId = 'S0'|'S1'|'S2'|'S3'|'S4'|'S5'|'S6'|'S7';
export type UX3Asset = {symbol:string;name:string;value:number;change:number};
export type UX3Fixture = {
 id:UX3ScenarioId;title:string;subtitle:string;status:'empty'|'normal'|'loss'|'stress'|'error';
 assets:readonly UX3Asset[];cash:number;timeline:readonly number[];
};
const asset=(symbol:string,name:string,value:number,change:number):UX3Asset=>({symbol,name,value,change});
const baseline=[100,101,100,103,106,105,108,111,109,114,117,119];
export const UX3_DEMO_FIXTURES:readonly UX3Fixture[]=[
 {id:'S0',title:'빈 계좌·미로그인',subtitle:'실제 계좌가 비어 있는 상태와 안내 문구 점검',status:'empty',assets:[],cash:0,timeline:[]},
 {id:'S1',title:'일반 포트폴리오',subtitle:'이익·손실 혼재, 현금 보유, 일반적인 4종목',status:'normal',assets:[
  asset('AAPL','Apple · 가상 보유',14200,12.4),asset('MSFT','Microsoft · 가상 보유',10800,5.2),
  asset('KO','Coca-Cola · 가상 보유',6100,-3.1),asset('VOO','Vanguard S&P 500 · 가상 보유',8700,2.9)
 ],cash:5200,timeline:baseline},
 {id:'S2',title:'다수 종목·집중',subtitle:'18종목, 상위 보유 비중과 긴 목록 표시',status:'stress',
 assets:Array.from({length:18},(_,i)=>asset('DEMO'+String(i+1).padStart(2,'0'),'읽기 전용 시연 종목 '+(i+1),i===0?22000:i===1?13500:1600+(17-i)*185,(i%5-2)*4.3)),
 cash:1800,timeline:[100,104,101,105,102,110,113,108,115,119,117,124]},
 {id:'S3',title:'현금 100%·극단값',subtitle:'매수 종목 없음, 작은 금액·아주 큰 숫자·긴 이름',status:'stress',
 assets:[],cash:123456789.01,timeline:[100,100,100,100,100,100]},
 {id:'S4',title:'손실·낙폭·회복',subtitle:'모든 종목 손실, 하락 후 일부 회복한 시각화',status:'loss',
 assets:[asset('DEMO-LOSS-A','시연용 하락 기업 A',9800,-38.5),asset('DEMO-LOSS-B','시연용 하락 기업 B',7200,-27.4),asset('DEMO-LOSS-C','시연용 ETF C',4100,-16.8)],
 cash:3100,timeline:[100,95,88,72,65,61,68,59,66,71,75,78]},
 {id:'S5',title:'A/B 백테스팅',subtitle:'두 합성 전략·벤치마크, 비용 및 리밸런싱 비교',status:'normal',
 assets:[asset('A','합성 전략 A · 결과는 계산 후 표시',10000,0),asset('B','합성 전략 B · 결과는 계산 후 표시',10000,0)],
 cash:0,timeline:[100,103,102,107,106,113,112,115,118,121]},
 {id:'S6',title:'대량 시장 탐색',subtitle:'50개 읽기 전용 카탈로그·검색·정렬 점검',status:'stress',
 assets:Array.from({length:50},(_,i)=>asset('CAT'+String(i+1).padStart(3,'0'),'시연 카탈로그 기업 '+String(i+1).padStart(3,'0'),120+(i*149)%19000,(i%9-4)*2.35)),
 cash:0,timeline:baseline},
 {id:'S7',title:'자료 누락·오류',subtitle:'실제 네트워크 호출을 실패시키지 않는 시각적 오류 상태',status:'error',
 assets:[],cash:0,timeline:[]}
];
export function ux3Fixture(id:UX3ScenarioId):UX3Fixture {
 return UX3_DEMO_FIXTURES.find(item=>item.id===id)??UX3_DEMO_FIXTURES[0];
}
export const UX3_DEMO_SOURCE='SIMULATED · DESIGN DEMO / 실제 시세·계좌 아님 · 시드 UX3-20261202-v1';
