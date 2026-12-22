import {test,expect} from 'vitest'
import {dailyContent} from '../src/content/daily'
import {addDays} from '../src/domain/calendar'
test('56 days of stable editorial content',()=>{
 let previous=''
 for(let i=0;i<56;i++){
 const date=addDays('2026-12-22',i),d=dailyContent(date)
 expect(d).toEqual(dailyContent(date))
 expect(d.headline).not.toBe(previous)
 expect(d.task.length).toBeGreaterThan(0)
 expect(d.number).toBeGreaterThanOrEqual(1)
 expect(d.number).toBeLessThanOrEqual(9)
 expect(d.attributes.filter(a=>a.status==='旺')).toHaveLength(1)
 previous=d.headline
 }
})
test('reference date RPG',()=>{
 const d=dailyContent('2026-12-22')
 expect(d.number).toBe(7)
 expect(d.attributes.find(a=>a.name==='灵感')?.status).toBe('旺')
 expect(d.attributes.find(a=>a.name==='默契')?.status).toBe('有助')
})
