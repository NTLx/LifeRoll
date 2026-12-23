import {checkTravelLimits,type TravelLimits,type TravelFacts} from './travelLimits'
import {day,score,grade,type Style} from './day'
import {earliest,normalize,type Window} from './windows'
import type {Activity} from '../content/activities'
export interface Context {mandatoryWork?:boolean;mandatoryMinutes?:number;newcomers?:number;gamingDevice?:boolean;gamingNetwork?:boolean;gamingVoice?:boolean;gamingCompetitive?:boolean;gamingFrustrated?:boolean;travelLimits?:TravelLimits;travelFacts?:TravelFacts;windowUnconfirmed?:boolean;windows?:readonly Window[];people?:number;hostOutsidePlayers?:boolean;cooperativeOnly?:boolean;alone?:boolean;quietOnly?:boolean;indoorOnly?:boolean;audioAllowed?:boolean;allowedIds?:readonly string[];setup?:number;play?:number;cleanup?:number;minutes?:number;preference?:Style;zodiacPreference?:Style;rounds?:number;reset?:number;outbound?:number;inbound?:number;buffer?:number;transfer?:number;paused?:boolean;denied?:readonly string[];confirmed?:readonly string[]}
const requirements:Record<string,string[]>={B04:['speech','deception','elimination'],B03:['speech'],B05:['large_table','teacher'],B06:['competition'],B08:['competition'],B09:['saved_game','consent'],G07:['ranked'],W02:['collaboration'],S02:['consent'],S03:['consent'],E03:['consent']}
function requirementsFor(a:Activity){
 return a.theme==='travel'?['travel_conditions']:requirements[a.id]??[]
}
export function conditionKeys(items:readonly Activity[]){
 return [...new Set(items.flatMap(requirementsFor))]
}
export function verdict(date:string,a:Activity,c:Context){
 const missing:string[]=[],excluded:string[]=[]
 if(c.windowUnconfirmed)missing.push('window_confirmation')
 const check=(v:number|undefined,key:string,min=0)=>{if(v===undefined){missing.push(key);return 0}if(!Number.isSafeInteger(v)||v<min){excluded.push(key+'_invalid');return 0}return v}
 let minutes=a.minutes
 let table:{setup:number;rounds:number;play:number;reset:number;cleanup:number}|null=null
 if(a.minPeople!==undefined){const n=check(c.people,'people',1)-(a.id==='B04'&&c.hostOutsidePlayers?1:0);if(c.people!==undefined&&Number.isSafeInteger(c.people)&&c.people>=1&&(n<a.minPeople||n>(a.maxPeople??n)))excluded.push('people_range')}
 if(a.theme==='gaming'){if(c.gamingDevice===false)excluded.push('gaming_device');if(c.gamingNetwork===false&&a.id==='G07')excluded.push('gaming_network');if(c.gamingVoice===false&&a.id==='G05')missing.push('gaming_voice_alternative');if((c.gamingCompetitive===false||c.gamingFrustrated)&&['G05','G07'].includes(a.id))excluded.push('gaming_competition')}
 if(a.theme==='tabletop'&&c.newcomers!==undefined){if(!Number.isSafeInteger(c.newcomers)||c.newcomers<0||c.people!==undefined&&c.newcomers>c.people)excluded.push('newcomers_invalid');else if(c.people===undefined)missing.push('people')}
 if(a.theme==='tabletop'){
  const rounds=check(c.rounds??1,'rounds',1)
  const setup=check(c.setup??a.setup??0,'setup'),play=check(c.play??a.play??0,'play',1)
  const reset=rounds>1?check(c.reset,'reset'):0,cleanup=check(c.cleanup??a.cleanup??0,'cleanup')
  minutes=setup+rounds*play+Math.max(0,rounds-1)*reset+cleanup
  if(!missing.includes('reset')&&!excluded.some(k=>k.endsWith('_invalid'))&&Number.isSafeInteger(minutes)){
   table={setup,rounds,play,reset,cleanup}
  }
 }
 if(a.theme==='travel'){const limits=checkTravelLimits([c.travelFacts??{}],c.travelLimits??{});missing.push(...limits.missing);excluded.push(...limits.issues);minutes+=check(c.outbound,'outbound')+check(c.inbound,'inbound')+check(c.buffer,'buffer')+(a.id==='T06'?check(c.transfer,'transfer'):0)}
 for(const k of requirementsFor(a)){if(c.denied?.includes(k))excluded.push(k);else if(!c.confirmed?.includes(k))missing.push(k)}
 if(a.id==='B04'){
  if(c.hostOutsidePlayers===false||c.denied?.includes('host'))excluded.push('host')
  else if(c.hostOutsidePlayers===undefined)missing.push('host')
 }
 if(c.allowedIds&&!c.allowedIds.includes(a.id))excluded.push('not_available')
 if(c.cooperativeOnly&&a.theme==='tabletop'&&!['B01','B02','B09'].includes(a.id))excluded.push('cooperative_only')
 if(c.alone&&['W02','S01','S02','S03','S04','E03'].includes(a.id))excluded.push('alone')
 if(c.audioAllowed===false&&['E01','E04'].includes(a.id))excluded.push('audio')
 if(c.quietOnly&&['B03','B04','E04'].includes(a.id))excluded.push('quiet')
 if(c.indoorOnly&&['T01','T04'].includes(a.id))excluded.push('indoor')
 const windows=c.windows===undefined?undefined:normalize(c.windows)
 const capacity=windows===undefined?c.minutes:Math.min(c.minutes??Infinity,Math.max(0,...windows.map(([a,b])=>b-a)))
 if(!Number.isSafeInteger(minutes)||minutes<0)excluded.push('duration_invalid')
 const reserved=a.theme==='work'&&c.mandatoryWork?check(c.mandatoryMinutes,'mandatory_minutes'):0
 const available=Math.max(0,check(capacity,'minutes')-reserved)
 const shortfall=capacity===undefined||(a.theme==='tabletop'&&!table)?0:Math.max(0,minutes-available)
 if(shortfall)excluded.push('time_short')
 const status: 'paused'|'excluded'|'pending'|'feasible'=c.paused?'paused':excluded.length?'excluded':missing.length?'pending':'feasible'
 const n=(status==='feasible'||status==='pending')?score(day(date),a.tags,a.conflict,c.preference):null
 const slot=status==='feasible'&&windows&&minutes>0&&reserved===0?earliest(windows,minutes):null
 const span=slot?windows?.find(([start,end])=>start<=slot[0]&&end>=slot[1]):undefined
 const remaining=table&&status==='feasible'?Math.min(available,span?span[1]-span[0]:available)-minutes:null
 return {id:a.id,status,minutes,table,remaining,shortfall,missing:[...new Set(missing)],excluded:[...new Set(excluded)],score:n,grade:n===null?null:grade(n),slot}
}
export function rank(date:string,items:readonly Activity[],c:Context){
 return items.map(a=>({activity:a,verdict:verdict(date,a,c)})).sort((a,b)=>{
 const order=['feasible','pending','excluded','paused']
 return order.indexOf(a.verdict.status)-order.indexOf(b.verdict.status)||(b.verdict.score??-Infinity)-(a.verdict.score??-Infinity)||Number(b.activity.tags.includes(c.preference!))-Number(a.activity.tags.includes(c.preference!))||Number(b.activity.tags.includes(c.zodiacPreference!))-Number(a.activity.tags.includes(c.zodiacPreference!))||a.activity.id.localeCompare(b.activity.id)
 })
}
