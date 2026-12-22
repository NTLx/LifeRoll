import {test,expect} from '@playwright/test'
import {execFileSync} from 'node:child_process'
test('cached application survives real origin outage',async({page})=>{
 test.skip(process.env.LIFEROLL_OUTAGE!=='1','requires dedicated disposable compose instance')
 await page.goto('/')
 await page.evaluate(async()=>{await navigator.serviceWorker.ready})
 await page.reload()
 await expect.poll(()=>page.evaluate(()=>Boolean(navigator.serviceWorker.controller))).toBe(true)
 try{
 execFileSync('docker',['compose','stop'],{stdio:'inherit'})
 await page.reload({waitUntil:'domcontentloaded'})
 await expect(page.getByRole('heading',{name:'今天想做什么'})).toBeVisible()
 }finally{execFileSync('docker',['compose','up','-d','--wait'],{stdio:'inherit'})}
})
