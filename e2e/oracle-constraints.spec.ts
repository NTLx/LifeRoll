import {test,expect} from '@playwright/test'
test('A19 oracle cannot bypass insufficient time',async({page})=>{
 await page.goto('/')
 await page.getByRole('button',{name:'电子游戏',exact:true}).click()
 await page.getByLabel('参与人数').fill('1')
 await page.getByLabel('可用分钟').fill('25')
 await page.getByText('今日问卜',{exact:true}).click()
 await page.getByLabel('问卜活动',{exact:true}).selectOption('G07')
 const result=page.locator('[aria-label="问卜结果"]')
 await expect(result).toContainText('MOBA 排位 · 不适用')
 await expect(result).toContainText('还差 35 分钟')
 await expect(result).not.toContainText('不开第二场')
})
test('A15 independent work, solitude and no audio remain hard limits',async({page})=>{
 await page.goto('/')
 for(const [theme,control,activity] of [['工作','只想独处','双人评审'],['社交','只想独处','双人散步'],['娱乐','允许音频','']]){
  await page.getByRole('button',{name:theme,exact:true}).click()
  await page.getByLabel('参与人数').fill('2')
  await page.getByLabel('可用分钟').fill('120')
  if(theme==='娱乐')await page.getByLabel(control,{exact:true}).uncheck()
  else await page.getByLabel(control,{exact:true}).check()
  const expand=page.getByRole('button',{name:'展开全部玩法与限制'})
  if(await expand.isVisible())await expand.click()
  if(activity)await expect(page.locator('article').filter({has:page.getByRole('heading',{name:activity,exact:true})})).toContainText('不适用')
  else await expect(page.locator('article p').filter({hasText:/^限制：.*audio/}).first()).toBeVisible()
 }
})
