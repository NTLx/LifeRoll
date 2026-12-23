import {day,score,grade,type Style} from './day'
import {addDays} from './calendar'
import {verdict,type Context} from './verdict'
import {intersect,normalize,earliest,type Window} from './windows'
import type {Activity} from '../content/activities'
export interface Member {walkingLimit?:number;accessibleRequired?:boolean;preference?:Style;zodiacPreference?:Style;denied?:readonly string[];windows?:readonly Window[]}
export function groupRank(date:string,items:readonly Activity[],members:readonly Member[],context:Context,common?:readonly Window[]){
 if(members.length<2)throw new RangeError('at least two members')
 let windows=common===undefined?undefined:normalize(common)
 for(const member of members){if(member.windows!==undefined)windows=windows===undefined?normalize(member.windows):intersect(windows,member.windows)}
 if(common===undefined&&members.some(m=>m.windows===undefined))windows=undefined
 const minutes=windows===undefined?undefined:Math.max(0,...windows.map(([a,b])=>b-a))
 const walking=[context.travelLimits?.walkingMinutes,...members.map(m=>m.walkingLimit)].filter((v):v is number=>v!==undefined)
 const travelLimits={...context.travelLimits,walkingMinutes:walking.length?Math.min(...walking):undefined,accessible:Boolean(context.travelLimits?.accessible||members.some(m=>m.accessibleRequired))}
 const c={...context,travelLimits,windows,people:members.length,minutes:minutes===undefined?undefined:minutes,preference:undefined,denied:[...new Set([...(context.denied??[]),...members.flatMap(m=>m.denied??[])])].sort()}
 return items.map(activity=>{
 const v=verdict(date,activity,c),m=members.filter(x=>x.preference!==undefined).length,k=members.filter(x=>x.preference!==undefined&&activity.tags.includes(x.preference)).length,z=members.filter(x=>x.zodiacPreference!==undefined&&activity.tags.includes(x.zodiacPreference)).length
 const slot=v.status==='feasible'&&windows&&v.minutes>0?earliest(windows,v.minutes):null
 const activityDate=slot?addDays(date,Math.floor(slot[0]/1440)):date
 const d=day(activityDate),base=score(d,activity.tags,activity.conflict),bonus=m>0&&2*k>m?1:0
 const n=(v.status==='feasible'||v.status==='pending')?(activity.conflict===d.conflict?Math.min(-1,base+bonus):base+bonus):null
 return {activity,noOverlap:windows?.length===0,verdict:{...v,score:n,grade:n===null?null:grade(n)},m,k,z,slot,activityDate}
 }).sort((a,b)=>['feasible','pending','excluded','paused'].indexOf(a.verdict.status)-['feasible','pending','excluded','paused'].indexOf(b.verdict.status)||(b.verdict.score??-999)-(a.verdict.score??-999)||b.k-a.k||b.z-a.z||a.activity.id.localeCompare(b.activity.id))
}
