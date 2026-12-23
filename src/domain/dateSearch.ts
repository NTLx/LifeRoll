import {addDays} from './calendar'
import {rank,type Context} from './verdict'
import type {Activity} from '../content/activities'
export function searchDates(start:string,items:readonly Activity[],contexts:readonly Context[]){
 const days=contexts.map((c,i)=>{const date=addDays(start,i);const candidates=rank(date,items,c);return {date,candidates,best:candidates.find(x=>x.verdict.status==='feasible')??null}})
 const recommended=days.filter(d=>d.best!==null).sort((a,b)=>b.best!.verdict.score!-a.best!.verdict.score!||a.date.localeCompare(b.date))
 return {days,recommended}
}
