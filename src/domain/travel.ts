import {civilDay,day,score} from './day'
import {dateInZone,addDays} from './calendar'
import type {Activity} from '../content/activities'
export interface Moment {date:string;time:string;offset:string;zone:string}
export function instant(m:Moment):number{
 civilDay(m.date)
 if(!/^([01]\d|2[0-3]):[0-5]\d$/.test(m.time)||!/^([+-])(0\d|1[0-4]):[0-5]\d$/.test(m.offset))throw RangeError('explicit valid time and offset required')
 const t=Date.parse(m.date+'T'+m.time+':00'+m.offset)
 if(!Number.isFinite(t))throw RangeError('invalid instant')
 const parts=new Intl.DateTimeFormat('en-GB',{timeZone:m.zone,hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).formatToParts(new Date(t))
 const get=(key:string)=>parts.find(p=>p.type===key)?.value
 if(dateInZone(new Date(t),m.zone)!==m.date||get('hour')+':'+get('minute')!==m.time)throw RangeError('offset does not match local time')
 return t/60000
}
export function elapsed(start:Moment,end:Moment){const n=instant(end)-instant(start);if(n<0)throw RangeError('end before start');return n}
export type {TravelLimits} from './travelLimits'
import {checkTravelLimits,type TravelLimits} from './travelLimits'
export interface Segment {omitted?:boolean;cost?:number;currency?:string;walkingMinutes?:number;accessible?:boolean;id:string;start:Moment;end:Moment;fixed?:boolean;required?:boolean;condition:'confirmed'|'unknown'|'blocked';activity?:Activity;main?:boolean;dependsOn?:string[]}
export function itinerary(segments:readonly Segment[],shift=0,core?:string,limits:TravelLimits={}){
 const issues:string[]=[],missing:string[]=[],paused:string[]=[],scores:{id:string;date:string;score:number}[]=[]
 if(new Set(segments.map(s=>s.id)).size!==segments.length)throw RangeError('duplicate segment')
 const omitted=segments.filter(s=>s.omitted&&s.required===false&&!s.fixed&&s.id!==core).map(s=>s.id)
 const active=segments.filter(s=>!omitted.includes(s.id))
 if(!active.length)missing.push('segments')
 for(const s of active)if(s.omitted)issues.push(s.id+':required_segment')
 const timeline:{id:string;start:Moment;end:Moment;fixed:boolean;minutes:number;gap:number|null}[]=[]
 let previous=-Infinity,previousValid=false
 const constraints=checkTravelLimits(active,limits);missing.push(...constraints.missing);issues.push(...constraints.issues)
 const seen=new Set<string>()
 for(const s of active){
 if(seen.has(s.id))throw RangeError('duplicate segment')
 if(s.condition==='blocked'||s.dependsOn?.some(id=>paused.includes(id)))paused.push(s.id)
 if(s.dependsOn?.some(id=>!seen.has(id)))issues.push(s.id+':dependency')
 if(s.condition==='unknown')missing.push(s.id+':conditions')
 const move=(m:Moment)=>s.fixed?m:{...m,date:addDays(m.date,shift)}
 let a:number,b:number,start:Moment,end:Moment
 try{
  start=move(s.start);end=move(s.end)
  a=instant(start);b=instant(end)
 }catch{missing.push(s.id+':time');seen.add(s.id);previousValid=false;continue}
 if(b>=a)timeline.push({id:s.id,start,end,fixed:!!s.fixed,minutes:b-a,gap:previousValid?a-previous:null})
 if(a<previous||b<a||s.activity&&b-a<s.activity.minutes)issues.push(s.id+':timing')
 previousValid=b>=a&&a>=previous
 previous=Math.max(previous,b)
 if(s.activity&&s.main)scores.push({id:s.id,date:start.date,score:score(day(start.date),s.activity.tags,s.activity.conflict)})
 seen.add(s.id)
 }
 if(!core&&new Set(scores.map(s=>s.date)).size!==scores.length)issues.push('multiple_daily_main')
 if(core&&!scores.some(s=>s.id===core))missing.push('core')
 const status=paused.length?'paused':issues.length?'excluded':missing.length?'pending':'feasible'
 const main=core?scores.filter(s=>s.id===core):scores
 const daily=new Map<string,number>()
 for(const s of main)daily.set(s.date,Math.min(daily.get(s.date)??Infinity,s.score))
 const values=[...daily.values()]
 return {shift,status,timeline,issues,missing,paused,omitted,scores:status==='feasible'?scores:[],minimum:status==='feasible'&&values.length?Math.min(...values):null,total:status==='feasible'&&values.length?values.reduce((a,b)=>a+b,0):null}
}
export function compareTrips(segments:readonly Segment[],shifts:readonly number[],core?:string,limits:TravelLimits={}){
 const results=shifts.map(shift=>itinerary(segments,shift,core,limits))
 return {results,recommended:results.filter(r=>r.status==='feasible'&&r.minimum!==null).sort((a,b)=>(b.minimum??-Infinity)-(a.minimum??-Infinity)||(b.total??-Infinity)-(a.total??-Infinity)||a.shift-b.shift)}
}
