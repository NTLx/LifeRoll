import {test,expect} from '@playwright/test'
test('daily page and offline reload',async({page,browserName,context})=>{
 await page.goto('/')
 await expect(page.getByRole('heading',{name:'今天想做什么'})).toBeVisible()
 await page.evaluate(async()=>{await navigator.serviceWorker.ready})
 await page.reload()
 await expect.poll(()=>page.evaluate(()=>Boolean(navigator.serviceWorker.controller))).toBe(true)
 if(browserName==='webkit')return // actual origin outage is required separately in CI
 await context.setOffline(true)
 await expect.poll(()=>page.evaluate(()=>navigator.onLine)).toBe(false)
 await page.reload({waitUntil:'domcontentloaded'})
 await expect(page.getByRole('heading',{name:'今天想做什么'})).toBeVisible()
 await context.setOffline(false)
})
test('public link excludes personal data',async({page})=>{
 await page.goto('/#/today?date=2026-12-22&theme=tabletop&activity=B01&rules=1&content=zh-CN-1')
 await expect(page.getByText('公共版 · 未带入好友私人条件')).toBeVisible()
 await expect(page.getByRole('heading',{name:'合作探案',exact:true})).toBeVisible()
 await expect(page.getByRole('button',{name:'今天就它'})).toHaveCount(0)
})
