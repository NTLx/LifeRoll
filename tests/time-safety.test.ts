import {test,expect} from 'vitest'
import {ordinaryDay} from '../src/domain/calendar'
import {verdict} from '../src/domain/verdict'
import {activities} from '../src/content/activities'
test('offset transition days require explicit disambiguation',()=>{expect(ordinaryDay('2026-03-08','America/New_York')).toBe(false);expect(ordinaryDay('2026-11-01','America/New_York')).toBe(false);expect(ordinaryDay('2026-03-08','Asia/Shanghai')).toBe(true)})
test('incomplete explicit window cannot silently become feasible',()=>expect(verdict('2026-12-22',activities.find(a=>a.id==='B01')!,{people:4,minutes:60,windowUnconfirmed:true})).toMatchObject({status:'pending',slot:null}))
