import {test,expect} from 'vitest'
import {readFileSync} from 'node:fs'
import {runInNewContext} from 'node:vm'
import {webcrypto,createHash} from 'node:crypto'
const source=readFileSync(new URL('../src/sw/worker.js',import.meta.url),'utf8')
const payload='valid content'
function harness(body:string,failWrite=false){
 const opened:string[]=[]
 const stores=new Map<string,Map<string,Response>>([['liferoll-old',new Map()],['unrelated',new Map()]])
 const listeners:Record<string,(e:any)=>void>={}
 const assets=['/index.html','/app.js'].map(url=>({url,hash:createHash('sha256').update(payload).digest('hex')}))
 runInNewContext(source.replace('__BUILD__',JSON.stringify('new')).replace('__ASSETS__',JSON.stringify(assets)),{
 self:{addEventListener:(name:string,fn:(e:any)=>void)=>{listeners[name]=fn},location:{origin:'https://example.test'}},
 caches:{open:async(key:string)=>{opened.push(key);if(!stores.has(key))stores.set(key,new Map());const store=stores.get(key)!;return {put:async(k:string,v:Response)=>{if(failWrite&&k==='/app.js')throw Error('quota exceeded');store.set(k,v)},match:async(k:string)=>store.get(k)}},keys:async()=>[...stores.keys()],delete:async(k:string)=>stores.delete(k)},
 fetch:async(url:string)=>new Response(url==='/index.html'?payload:body),crypto:webcrypto,Uint8Array,URL,Error
 })
 function fire(name:string){let pending:Promise<unknown>|undefined;listeners[name]({waitUntil:(p:Promise<unknown>)=>{pending=p}});return pending}
 return {stores,fire,listeners,opened}
}
test('a corrupt second asset never opens the candidate cache',async()=>{
 const h=harness('corrupt')
 await expect(h.fire('install')).rejects.toThrow('asset mismatch')
 expect(h.opened).toEqual([])
 expect([...h.stores.keys()]).toEqual(['liferoll-old','unrelated'])
})
test('a failed second cache write removes the partial release and keeps the old one',async()=>{
 const h=harness(payload,true)
 await expect(h.fire('install')).rejects.toThrow('quota exceeded')
 expect(h.opened).toEqual(['liferoll-new'])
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
