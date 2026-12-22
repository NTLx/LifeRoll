import {test,expect} from '@playwright/test'
test('today visit is recorded once; future previews do not count',async({page})=>{
 await page.goto('/')
 await expect.poll(()=>page.evaluate(async()=>{const db=await new Promise<IDBDatabase>((resolve,reject)=>{const r=indexedDB.open('liferoll',1);r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error)});try{return await new Promise<number>((resolve,reject)=>{const r=db.transaction('state').objectStore('state').get('local');r.onsuccess=()=>resolve(Object.keys(r.result?.journal??{}).length);r.onerror=()=>reject(r.error)})}finally{db.close()}})).toBe(1)
 await page.getByRole('button',{name:'后一天'}).click()
 await page.getByRole('button',{name:'前一天'}).click()
 await page.getByRole('link',{name:'我的'}).click()
 await expect(page.getByText(/看签 1 天/)).toBeVisible()
})
