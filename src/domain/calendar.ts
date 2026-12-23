import {civilDay,day} from './day'
export function dateInZone(now:Date,zone:string):string{
 const parts=new Intl.DateTimeFormat('en-CA',{timeZone:zone,year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(now)
 const get=(type:string)=>parts.find(p=>p.type===type)?.value
 return get('year')+'-'+get('month')+'-'+get('day')
}
export function addDays(date:string,n:number){if(!Number.isSafeInteger(n))throw new RangeError('invalid offset');return new Date((civilDay(date)+n)*86400000).toISOString().slice(0,10)}
export function localDays(date:string,count=7){return Array.from({length:count},(_,i)=>day(addDays(date,i)))}

/** Civil-clock windows are supported only on ordinary 24-hour local days.
 * Transition dates require explicit offsets, as in the travel planner. */
export function ordinaryDay(date:string,zone:string){
 const offset=(d:string)=>{const t=new Date(d+'T12:00:00Z');return new Intl.DateTimeFormat('en-US',{timeZone:zone,timeZoneName:'longOffset'}).formatToParts(t).find(p=>p.type==='timeZoneName')?.value}
 const current=offset(date)
 return current===offset(addDays(date,-1))&&current===offset(addDays(date,1))
}
