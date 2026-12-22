import {test,expect} from '@playwright/test'
for(const width of [320,390,768,1440])test('A24 viewport '+width,async({page})=>{
 await page.setViewportSize({width,height:800})
 await page.goto('/')
 for(const name of ['今日','择日','合签','我的']){
 await page.getByRole('navigation',{name:'主导航'}).getByRole('link',{name,exact:true}).click()
 await expect.poll(()=>page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true)
 }
})
test('A24 keyboard skip link moves focus to main',async({page})=>{
 await page.goto('/')
 await page.keyboard.press('Tab')
 await expect(page.getByRole('link',{name:'跳至主要内容'})).toBeFocused()
 await page.keyboard.press('Enter')
 await expect(page.getByRole('main')).toBeFocused()
})
