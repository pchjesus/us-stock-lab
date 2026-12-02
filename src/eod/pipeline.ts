/** Offline fixture orchestration only. Injected loader must not call real providers.
 * No persistent cache, credentials, HTTP, timers or account dependencies.
 */
import {Budget,type Scope,type Cost} from './budget';
import {validateHistory,type HistoryRequest,type HistoryResult} from './history';
import type {InputBar} from './core';
export type FixtureReply={kind:'ok';bars:readonly InputBar[]}|{kind:'transient'|'throttled';retryAfterMs?:number}|{kind:'unavailable'};
export type PipelineResult={status:'complete'|'incomplete';history:HistoryResult;fromCache:boolean}|{status:'blocked'|'error';reason:string};
export interface PipelineOptions {
 scope:Scope;instanceId:string;budget:Budget;cost:Cost;
 ttlMs:number;maxEntries:number;maxInFlight:number;maxAttempts:number;backoffMs:number;maxDelayMs:number;
 now:()=>number;sleep:(ms:number)=>Promise<void>;
 load:(request:HistoryRequest)=>Promise<FixtureReply>;
}
const int=(n:number,min:number,max:number)=>Number.isSafeInteger(n)&&n>=min&&n<=max;
type CacheEntry={expires:number;history:HistoryResult};
export class FixtureHistoryPipeline {
 private cache=new Map<string,CacheEntry>();
 private inflight=new Map<string,Promise<PipelineResult>>();
 private lastTime:number|null=null;
 private serial=0;
 private readonly options:PipelineOptions;
 constructor(options:PipelineOptions){
  const o=options;
  if(!o||!o.scope||![o.scope.provider,o.scope.plan,o.scope.credentialScope,o.instanceId].every(s=>typeof s==='string'&&s.trim())||!(o.budget instanceof Budget)||!o.cost||!int(o.cost.requests,1,Number.MAX_SAFE_INTEGER)||!int(o.cost.credits,0,Number.MAX_SAFE_INTEGER)||!int(o.ttlMs,1,86400000)||!int(o.maxEntries,1,1000)||!int(o.maxInFlight,1,100)||!int(o.maxAttempts,1,4)||!int(o.backoffMs,1,60000)||!int(o.maxDelayMs,o.backoffMs,600000)||typeof o.now!=='function'||typeof o.sleep!=='function'||typeof o.load!=='function')throw Error('invalid_pipeline_policy');
  this.options={...o,scope:{...o.scope},cost:{...o.cost}};
 }
 private time():number{
  const now=this.options.now();
  if(!Number.isSafeInteger(now)||now<0||now>Number.MAX_SAFE_INTEGER-this.options.ttlMs||(this.lastTime!==null&&now<this.lastTime))throw Error('clock_regression_or_invalid');
  this.lastTime=now;return now;
 }
 async get(request:HistoryRequest):Promise<PipelineResult>{
  try{
   if(!request||request.audience!=='offline_fixture'||request.identity?.providerId!==this.options.scope.provider)return {status:'blocked',reason:'fixture_scope'};
   const snapshot=structuredClone(request);
   // The full request includes the as-of cutoff, calendar, listing, identity, basis and license record.
   // Order-dependent JSON may miss equivalent cache entries but never intentionally widens scope.
   const key=JSON.stringify(snapshot),now=this.time();
   const preflight=validateHistory(snapshot,[]);
   if(preflight.status==='blocked')return {status:'blocked',reason:preflight.reason};
   for(const [k,v] of this.cache)if(v.expires<=now)this.cache.delete(k);
   const cached=this.cache.get(key);
   if(cached){this.cache.delete(key);this.cache.set(key,cached);return {status:'complete',history:structuredClone(cached.history),fromCache:true}}
   const existing=this.inflight.get(key);
   if(existing)return structuredClone(await existing);
   if(this.inflight.size>=this.options.maxInFlight)return {status:'blocked',reason:'inflight_limit'};
   const work=Promise.resolve().then(()=>this.run(snapshot,key));
   this.inflight.set(key,work);
   try{return structuredClone(await work)}finally{if(this.inflight.get(key)===work)this.inflight.delete(key)}
  }catch(e){return {status:'error',reason:e instanceof Error?e.message:'invalid_fixture_request'}}
 }
 private async run(request:HistoryRequest,key:string):Promise<PipelineResult>{
  const o=this.options;
  try{
   for(let attempt=0;attempt<o.maxAttempts;attempt++){
    if(this.serial>=Number.MAX_SAFE_INTEGER)return {status:'blocked',reason:'reservation_id_exhausted'};
    const reservation=o.budget.reserve(o.scope,JSON.stringify([o.instanceId,++this.serial]),o.cost,this.time());
    if(!reservation.ok)return {status:'blocked',reason:reservation.reason};
    const reply=await o.load(structuredClone(request));
    if(!reply||!['ok','transient','throttled','unavailable'].includes(reply.kind))return {status:'error',reason:'invalid_fixture_reply'};
    this.time();
    if(reply.kind==='ok'){
     const h=validateHistory(request,reply.bars);
     if(h.status==='blocked')return {status:'blocked',reason:h.reason};
     if(h.status==='complete'){
      const now=this.time();
      // A loader can finish after another entry expires: purge before evicting live LRU.
      for(const [k,v] of this.cache)if(v.expires<=now)this.cache.delete(k);
      while(this.cache.size>=o.maxEntries){const oldest=this.cache.keys().next();if(oldest.done)break;this.cache.delete(oldest.value)}
      this.cache.set(key,{expires:now+o.ttlMs,history:structuredClone(h)});
     }
     return {status:h.status,history:h,fromCache:false};
    }
    if(reply.kind==='unavailable')return {status:'error',reason:'unavailable'};
    if(attempt+1>=o.maxAttempts)return {status:'error',reason:'retry_exhausted'};
    if(reply.retryAfterMs!==undefined&&!int(reply.retryAfterMs,0,Number.MAX_SAFE_INTEGER))return {status:'error',reason:'invalid_retry_after'};
    const delay=Math.max(o.backoffMs*2**attempt,reply.retryAfterMs??0);
    if(delay>o.maxDelayMs)return {status:'error',reason:'retry_after_exceeds_policy'};
    const until=this.time()+delay;
    if(!Number.isSafeInteger(until))return {status:'error',reason:'retry_clock_overflow'};
    await o.sleep(delay);
    if(this.time()<until)return {status:'error',reason:'retry_wait_not_elapsed'};
   }
   return {status:'error',reason:'retry_exhausted'};
  }catch(e){return {status:'error',reason:e instanceof Error?e.message:'fixture_failure'}}
 }
}
