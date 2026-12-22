import {readdir,readFile,writeFile} from 'node:fs/promises'
import {join} from 'node:path'
import {createHash} from 'node:crypto'
async function walk(dir){const out=[];for(const e of await readdir(dir,{withFileTypes:true})){const p=join(dir,e.name);if(e.isDirectory())out.push(...await walk(p));else out.push(p)}return out}
const paths=(await walk('dist')).filter(p=>!['dist/sw.js','dist/version.json','dist/healthz.json'].includes(p)).sort()
const assets=await Promise.all(paths.map(async p=>({url:'/'+p.slice(5),hash:createHash('sha256').update(await readFile(p)).digest('hex')})))
const source=await readFile('src/sw/worker.js','utf8')
const id=createHash('sha256').update(source).update(JSON.stringify(assets)).digest('hex').slice(0,24)
await writeFile('dist/version.json',JSON.stringify({version:'1.0.0',build:id,rules:'1',content:'zh-CN-1'}))
await writeFile('dist/healthz.json',JSON.stringify({status:'ok',build:id}))
await writeFile('dist/sw.js',source.replace('__BUILD__',JSON.stringify(id)).replace('__ASSETS__',JSON.stringify(assets)))
