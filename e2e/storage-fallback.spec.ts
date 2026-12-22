import {test,expect} from '@playwright/test'
test('blocked IndexedDB retains session functionality without claiming persistence',async({page})=>{
 await page.addInitScript(()=>{Object.defineProperty(window,'indexedDB',{get(){throw new Error('blocked')}})})
 await page.goto('/#/me')
 await expect(page.getByText(/本次记录仅保存在内存/)).toBeVisible()
 await page.getByRole('button',{name:'完成每日任务',exact:true}).click()
 await expect(page.getByRole('button',{name:'撤销任务完成'})).toBeVisible()
 await page.reload()
 await expect(page.getByRole('button',{name:'完成每日任务',exact:true})).toBeEnabled()
})
