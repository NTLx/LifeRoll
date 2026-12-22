import type {dailyContent} from '../content/daily'
import {civilDay} from './day'
export interface Entry {date:string;snapshot?:{headline:string;primary:string;secondary:string;conflict:string;grade:string;task:string;editorial?:ReturnType<typeof dailyContent>};rules?:string;content?:string;activity?:string;theme?:string;taskDone?:boolean;feedback?:'神准'|'有点准'|'完全不准'|'我偏要逆天改命';outcome?:'如愿'|'没如愿'|'未定';action?:'照着做了'|'另有安排'|'没做'}
export type Journal=Record<string,Entry>
export function saveEntry(j:Journal,entry:Entry,today:string):Journal{
 if(civilDay(entry.date)>civilDay(today))throw new RangeError('future entry')
 if(entry.date!==today&&!j[entry.date])throw new RangeError('unvisited date')
 return {...j,[entry.date]:{rules:'1',content:'zh-CN-1',...entry,...(j[entry.date]?.snapshot?{snapshot:j[entry.date].snapshot,rules:j[entry.date].rules??'1',content:j[entry.date].content??'zh-CN-1'}:{}),outcome:entry.feedback==='我偏要逆天改命'?entry.outcome:undefined}}
}
export function monthly(j:Journal,month:string){
 const entries=Object.values(j).filter(e=>e.date.slice(0,7)===month)
 const attempts=entries.filter(e=>e.feedback==='我偏要逆天改命'),wins=attempts.filter(e=>e.outcome==='如愿').length,losses=attempts.filter(e=>e.outcome==='没如愿').length
 const count=(key:'theme'|'feedback')=>entries.reduce<Record<string,number>>((a,e)=>{const v=e[key];if(v)a[v]=(a[v]??0)+1;return a},{})
 return {days:entries.length,tasks:entries.filter(e=>e.taskDone).length,themes:count('theme'),feedback:count('feedback'),attempts:attempts.length,wins,losses,undecided:attempts.length-wins-losses,rate:wins+losses?wins/(wins+losses):null}
}
