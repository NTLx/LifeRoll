import {test,expect} from 'vitest'
import {readFileSync} from 'node:fs'
import {runInNewContext} from 'node:vm'
import {webcrypto,createHash} from 'node:crypto'
const source=readFileSync(new URL('../src/sw/worker.js',import.meta.url),'utf8')
const payload='valid content'
function harness(body:string){
 const stores=new Map<string,Map<string,Response>>([['liferoll-old',new Map()],['unrelated',new Map()]])
 const listeners:Record<string,(e:any)=>void>={}
 const assets=[{url:'/index.html',hash:createHash('sha256').update(payload).digest('hex')}]
 runInNewContext(source.replace('__BUILD__',JSON.stringify('new')).replace('__ASSETS__',JSON.stringify(assets)),{
 self:{addEventListener:(name:string,fn:(e:any)=>void)=>{listeners[name]=fn},location:{origin:'https://example.test'}},
 caches:{open:async(key:string)=>{if(!stores.has(key))stores.set(key,new Map());const store=stores.get(key)!;return {put:async(k:string,v:Response)=>{store.set(k,v)},match:async(k:string)=>store.get(k)}},keys:async()=>[...stores.keys()],delete:async(k:string)=>stores.delete(k)},
 fetch:async()=>new Response(body),crypto:webcrypto,Uint8Array,URL,Error
 })
 function fire(name:string){let pending:Promise<unknown>|undefined;listeners[name]({waitUntil:(p:Promise<unknown>)=>{pending=p}});return pending}
 return {stores,fire,listeners}
}
test('failed integrity check deletes only the candidate cache',async()=>{
 const h=harness('corrupt')
 await expect(h.fire('install')).rejects.toThrow('asset mismatch')
 expect([...h.stores.keys()]).toEqual(['liferoll-old','unrelated'])
})
test('successful install retains old cache until activation',async()=>{
 const h=harness(payload)
 await h.fire('install')
 expect(h.stores.has('liferoll-old')).toBe(true)
 expect(h.stores.get('liferoll-new')?.has('/index.html')).toBe(true)
 await h.fire('activate')
 expect([...h.stores.keys()]).toEqual(['unrelated','liferoll-new'])
})
test('unknown navigation and health endpoint bypass cache',()=>{
 const h=harness(payload)
 for(const path of ['/missing','/healthz.json','/version.json','/sw.js']){
 let intercepted=false
 h.listeners.fetch({request:{url:'https://example.test'+path,method:'GET',mode:'navigate'},respondWith:()=>{intercepted=true}})
 expect(intercepted).toBe(false)
 }
})
