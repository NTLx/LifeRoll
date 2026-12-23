import {test,expect} from '@playwright/test'
import {createServer} from 'node:http'
import {once} from 'node:events'
import {readFileSync,readdirSync} from 'node:fs'
import {extname} from 'node:path'

test.use({timezoneId:'Asia/Shanghai'})
test('D08: activate a valid replacement, roll back and retain feedback',async({page})=>{
 // An isolated localhost origin serves the actual release. Only the update response changes.
 const assets=new Map(readdirSync('dist',{recursive:true,encoding:'utf8',withFileTypes:true})
  .filter(entry=>entry.isFile()).map(entry=>{
   const path=entry.parentPath+'/'+entry.name
   return [path.slice('dist'.length),readFileSync(path)] as const
  }))
 const id=JSON.parse(assets.get('/version.json')!.toString()).build
 const types:Record<string,string>={'.js':'application/javascript','.html':'text/html','.css':'text/css','.json':'application/json','.png':'image/png','.webmanifest':'application/manifest+json'}
 let replacement=false
 const server=createServer((req,res)=>{
  const path=req.url==='/'?'/index.html':req.url!
  const body=assets.get(path)
  if(!body){res.writeHead(404).end();return}
  res.writeHead(200,{'content-type':types[extname(path)]??'application/octet-stream','cache-control':'no-store'})
  if(replacement&&path==='/sw.js')res.end(body.toString().replace(id,id+'-candidate'))
  else res.end(body)
 })
 server.listen(0,'127.0.0.1')
 await once(server,'listening')
 try{
  const address=server.address()
  if(!address||typeof address==='string')throw Error('expected TCP port')
  await page.clock.setFixedTime(new Date('2026-12-22T04:00:00Z'))
  await page.goto('http://127.0.0.1:'+address.port+'/')
  await page.evaluate(async()=>{await navigator.serviceWorker.ready})
  await page.reload()
  await expect.poll(()=>page.evaluate(()=>!!navigator.serviceWorker.controller)).toBe(true)
  const me=page.getByRole('link',{name:'我的',exact:true})
  await me.click()
  const feedback=page.getByRole('combobox',{name:'反馈',exact:true})
  await expect(feedback).toBeEnabled()
  await feedback.selectOption({label:'神准'})
  await expect(page.getByText('神准：1 次',{exact:true})).toBeVisible()
  await page.getByRole('link',{name:'今日',exact:true}).click()
  for(const next of [true,false]){
   replacement=next
   const state=await page.evaluate(async()=>{
    const reg=await navigator.serviceWorker.ready
    const result=new Promise<string>(resolve=>{
     reg.addEventListener('updatefound',()=>{
      const worker=reg.installing!
      worker.addEventListener('statechange',()=>{
       if(worker.state==='redundant'||worker.state==='installed')resolve(worker.state)
      })
     },{once:true})
    })
    await reg.update()
    return result
   })
   expect(state).toBe('installed')
   const expected='liferoll-'+id+(next?'-candidate':'')
   expect(await page.evaluate(()=>caches.keys())).toContain(expected)
   const origin=page.url().split('#')[0]
   await page.goto('about:blank')
   await page.goto(origin)
   await expect.poll(()=>page.evaluate(()=>caches.keys())).toEqual([expected])
   await page.getByRole('link',{name:'我的',exact:true}).click()
   await expect(feedback).toHaveValue('神准')
   await page.getByRole('link',{name:'今日',exact:true}).click()
  }
  server.close()
  server.closeAllConnections()
  await page.clock.setFixedTime(new Date('2026-12-23T04:00:00Z'))
  await page.reload({waitUntil:'domcontentloaded'})
  await expect(page.getByLabel('参照日期')).toHaveValue('2026-12-23')
  for(const name of ['电子游戏','桌游','旅行','工作','社交','娱乐']){
   const theme=page.getByRole('button',{name,exact:true})
   await theme.click()
   await expect(theme).toHaveAttribute('aria-pressed','true')
   await expect(page.locator('article h3').first()).toBeVisible()
  }
  await me.click()
  await page.getByLabel('记录日期').fill('2026-12-22')
  await expect(feedback).toHaveValue('神准')
  await expect(page.getByText('神准：1 次',{exact:true})).toBeVisible()
 }finally{
  if(server.listening)server.close()
  server.closeAllConnections()
 }
})
