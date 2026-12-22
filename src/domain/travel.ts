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
export interface TravelLimits {budget?:number;currency?:string;walkingMinutes?:number;accessible?:boolean}
export interface Segment {cost?:number;currency?:string;walkingMinutes?:number;accessible?:boolean;id:string;start:Moment;end:Moment;fixed?:boolean;required?:boolean;condition:'confirmed'|'unknown'|'blocked';activity?:Activity;main?:boolean;dependsOn?:string[]}
export function itinerary(segments:readonly Segment[],shift=0,core?:string,limits:TravelLimits={}){
 const issues:string[]=[],missing:string[]=[],paused:string[]=[],scores:{id:string;date:string;score:number}[]=[]
 if(!segments.length)missing.push('segments')
 let previous=-Infinity,totalCost=0,totalWalking=0
 const valid=(n:number)=>Number.isFinite(n)&&n>=0
 if(limits.budget!==undefined&&(!valid(limits.budget)||!limits.currency?.trim()))missing.push('budget_limit')
 if(limits.walkingMinutes!==undefined&&!valid(limits.walkingMinutes))issues.push('walking_limit')
 const seen=new Set<string>()
 for(const s of segments){
 if(seen.has(s.id))throw RangeError('duplicate segment')
 if(s.condition==='blocked'||s.dependsOn?.some(id=>paused.includes(id)))paused.push(s.id)
 if(s.dependsOn?.some(id=>!seen.has(id)))issues.push(s.id+':dependency')
 if(s.condition==='unknown')missing.push(s.id+':conditions')
 if(limits.budget!==undefined){if(s.cost===undefined||!valid(s.cost)||!s.currency||s.currency!==limits.currency)missing.push(s.id+':cost');else totalCost+=s.cost}
 if(limits.walkingMinutes!==undefined){if(s.walkingMinutes===undefined||!valid(s.walkingMinutes))missing.push(s.id+':walking');else totalWalking+=s.walkingMinutes}
 if(limits.accessible){if(s.accessible===false)issues.push(s.id+':accessibility');else if(s.accessible!==true)missing.push(s.id+':accessibility')}
 const move=(m:Moment)=>s.fixed?m:{...m,date:addDays(m.date,shift)}
 const start=move(s.start),end=move(s.end)
 let a:number,b:number
 try{a=instant(start);b=instant(end)}catch{missing.push(s.id+':time');seen.add(s.id);continue}
 if(a<previous||b<a||s.activity&&b-a<s.activity.minutes)issues.push(s.id+':timing')
 previous=Math.max(previous,b)
 if(s.activity&&s.main)scores.push({id:s.id,date:start.date,score:score(day(start.date),s.activity.tags,s.activity.conflict)})
 seen.add(s.id)
 }
 if(limits.budget!==undefined&&totalCost>limits.budget)issues.push('budget_exceeded')
 if(limits.walkingMinutes!==undefined&&totalWalking>limits.walkingMinutes)issues.push('walking_exceeded')
 if(!core&&new Set(scores.map(s=>s.date)).size!==scores.length)issues.push('multiple_daily_main')
 if(core&&!scores.some(s=>s.id===core))missing.push('core')
 const status=paused.length?'paused':issues.length?'excluded':missing.length?'pending':'feasible'
 const main=core?scores.filter(s=>s.id===core):scores
 const daily=new Map<string,number>()
 for(const s of main)daily.set(s.date,Math.min(daily.get(s.date)??Infinity,s.score))
 const values=[...daily.values()]
 return {shift,status,issues,missing,paused,scores:status==='feasible'?scores:[],minimum:status==='feasible'&&values.length?Math.min(...values):null,total:status==='feasible'&&values.length?values.reduce((a,b)=>a+b,0):null}
}
export function compareTrips(segments:readonly Segment[],shifts:readonly number[],core?:string,limits:TravelLimits={}){
 const results=shifts.map(shift=>itinerary(segments,shift,core,limits))
 return {results,recommended:results.filter(r=>r.status==='feasible'&&r.minimum!==null).sort((a,b)=>(b.minimum??-Infinity)-(a.minimum??-Infinity)||(b.total??-Infinity)-(a.total??-Infinity)||a.shift-b.shift)}
}
