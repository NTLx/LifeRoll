import {civilDay} from '../domain/day'
import {zodiacs} from '../content/zodiac'
import {saveEntry,type Entry,type Journal} from '../domain/journal'
type State={journal:Journal;zodiac:string;recording?:boolean;epoch?:number}
function sanitizeLegacy(legacy:State):State{const journal:Journal={};for(const [date,entry] of Object.entries(legacy.journal??{})){try{civilDay(date);if(entry&&typeof entry==='object'&&entry.date===date)journal[date]=entry}catch{}}return {journal,zodiac:zodiacs.some(z=>z.name===legacy.zodiac)?legacy.zodiac:''}}
let connection:Promise<IDBDatabase>|undefined
function open(){return connection??=new Promise<IDBDatabase>((resolve,reject)=>{const req=indexedDB.open('liferoll',1);req.onupgradeneeded=()=>req.result.createObjectStore('state');req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error);req.onblocked=()=>reject(Error('storage blocked'))})}
async function mutate(fn:(state:State)=>State):Promise<State>{
 const db=await open()
 return new Promise((resolve,reject)=>{
 const tx=db.transaction('state','readwrite'),store=tx.objectStore('state'),req=store.get('local')
 let result:State
 req.onsuccess=()=>{try{result=fn(req.result??{journal:{},zodiac:''});store.put(result,'local')}catch(e){tx.abort();reject(e)}}
 tx.oncomplete=()=>resolve(result)
 tx.onabort=tx.onerror=()=>reject(tx.error??Error('storage transaction failed'))
 })
}
export async function load(legacy:State):Promise<State>{
 const db=await open()
 return new Promise((resolve,reject)=>{
 const tx=db.transaction('state','readwrite'),store=tx.objectStore('state'),req=store.get('local');let state:State
 req.onsuccess=()=>{state=req.result??sanitizeLegacy(legacy);if(req.result===undefined)store.put(state,'local')}
 tx.oncomplete=()=>resolve(state);tx.onabort=tx.onerror=()=>reject(tx.error)
 })
}
export function persistEntry(entry:Entry,today:string,epoch:number){return mutate(s=>{if(s.recording===false||(s.epoch??0)!==epoch)throw Error('recording disabled or records changed');return {...s,journal:saveEntry(s.journal,{...s.journal[entry.date],...entry},today)}})}
export function visit(entry:Entry,today:string,epoch:number){return mutate(s=>{if(s.recording===false||(s.epoch??0)!==epoch||s.journal[entry.date])return s;return {...s,journal:saveEntry(s.journal,entry,today)}})}
export function persistProfile(zodiac:string){return mutate(s=>({...s,zodiac}))}
export function clearRecords(date?:string){return mutate(s=>{const journal={...s.journal};if(date)delete journal[date];return {...s,journal:date?journal:{},epoch:(s.epoch??0)+1}})}
export function setRecording(recording:boolean){return mutate(s=>({...s,recording,epoch:(s.epoch??0)+1}))}
