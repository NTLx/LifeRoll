import {readdir,readFile,writeFile} from 'node:fs/promises'
import {join} from 'node:path'
import {createHash} from 'node:crypto'
import {deflateSync} from 'node:zlib'
async function walk(dir){const out=[];for(const e of await readdir(dir,{withFileTypes:true})){const p=join(dir,e.name);if(e.isDirectory())out.push(...await walk(p));else out.push(p)}return out}
// Deterministic dependency-free raster icons, with a maskable safe zone.
function crc(buf){let c=0xffffffff;for(const v of buf){c^=v;for(let i=0;i<8;i++)c=(c>>>1)^((c&1)?0xedb88320:0)}return (c^0xffffffff)>>>0}
function chunk(type,data){const t=Buffer.from(type),n=Buffer.alloc(4),sum=Buffer.alloc(4);n.writeUInt32BE(data.length);sum.writeUInt32BE(crc(Buffer.concat([t,data])));return Buffer.concat([n,t,data,sum])}
function icon(n){const raw=Buffer.alloc(n*(1+3*n));for(let y=0;y<n;y++)for(let x=0;x<n;x++){const u=x/n,v=y/n;const border=u>.24&&u<.76&&v>.24&&v<.76&&(u<.27||u>.73||v<.27||v>.73);const line=u>.34&&u<.66&&((v>.40&&v<.44)||(v>.53&&v<.57));const dot=u>.56&&u<.65&&v>.63&&v<.70;const color=border||line||dot?[163,49,37]:[247,243,234];raw.set(color,y*(1+3*n)+1+3*x)}const h=Buffer.alloc(13);h.writeUInt32BE(n,0);h.writeUInt32BE(n,4);h[8]=8;h[9]=2;return Buffer.concat([Buffer.from([137,80,78,71,13,10,26,10]),chunk('IHDR',h),chunk('IDAT',deflateSync(raw)),chunk('IEND',Buffer.alloc(0))])}
for(const n of [192,512])await writeFile('dist/icon-'+n+'.png',icon(n))
const paths=(await walk('dist')).filter(p=>!['dist/sw.js','dist/version.json','dist/healthz.json'].includes(p)).sort()
const assets=await Promise.all(paths.map(async p=>({url:'/'+p.slice(5),hash:createHash('sha256').update(await readFile(p)).digest('hex')})))
const source=await readFile('src/sw/worker.js','utf8')
const id=createHash('sha256').update(source).update(JSON.stringify(assets)).digest('hex').slice(0,24)
await writeFile('dist/version.json',JSON.stringify({version:'1.0.0',build:id,rules:'1',content:'zh-CN-1'}))
await writeFile('dist/healthz.json',JSON.stringify({status:'ok',build:id}))
await writeFile('dist/sw.js',source.replace('__BUILD__',JSON.stringify(id)).replace('__ASSETS__',JSON.stringify(assets)))
