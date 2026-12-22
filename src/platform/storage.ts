import {saveEntry,type Entry,type Journal} from '../domain/journal'
type State={journal:Journal;zodiac:string}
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
export function initialize(legacy:State){return mutate(s=>s)}
export async function load(legacy:State):Promise<State>{
 const db=await open()
 return new Promise((resolve,reject)=>{
 const tx=db.transaction('state','readwrite'),store=tx.objectStore('state'),req=store.get('local');let state:State
 req.onsuccess=()=>{state=req.result??legacy;if(req.result===undefined)store.put(state,'local')}
 tx.oncomplete=()=>resolve(state);tx.onabort=tx.onerror=()=>reject(tx.error)
 })
}
export function persistEntry(entry:Entry,today:string){return mutate(s=>({...s,journal:saveEntry(s.journal,{...s.journal[entry.date],...entry},today)}))}
export function persistProfile(zodiac:string){return mutate(s=>({...s,zodiac}))}
