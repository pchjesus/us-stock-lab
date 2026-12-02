import {instruments,candles} from '../data';
import type {BacktestInput} from './engine';
/** Reuse exactly the existing educational price series, not actual market history. */
export function existingSyntheticInput(ids:readonly string[]):BacktestInput{
 if(!Array.isArray(ids)||ids.length<1||new Set(ids).size!==ids.length)throw Error('종목 선택 오류');
 return {kind:'synthetic',series:ids.map(id=>{
  const s=instruments.find(x=>x.symbol===id);if(!s)throw Error('현재 합성 이력이 없는 종목: '+id);
  return {id,points:candles(s).map(p=>({date:String(p.time),closeCents:Math.round(p.close*100)}))};
 })};
}
