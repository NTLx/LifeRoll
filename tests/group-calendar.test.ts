import {expect,test} from 'vitest'
import {dateInZone,addDays} from '../src/domain/calendar'
import {groupRank,type Member} from '../src/domain/group'
import {searchDates} from '../src/domain/dateSearch'
import {activities} from '../src/content/activities'
const items=activities.filter(a=>['B01','B02'].includes(a.id))
test('civil timezone and leap day',()=>{const t=new Date('2026-12-22T15:30:00Z');expect(dateInZone(t,'Asia/Shanghai')).toBe('2026-12-22');expect(dateInZone(t,'Asia/Tokyo')).toBe('2026-12-23');expect(addDays('2028-02-28',1)).toBe('2028-02-29')})
test('group majority and permutation',()=>{const m:Member[]=[{preference:'合拍'},{preference:'合拍'},{preference:'轻装'},{}];const run=(x:Member[])=>groupRank('2026-12-22',items,x,{},[[0,60]]);expect(run(m).map(x=>x.verdict.score)).toEqual([4,2]);expect(run(m)).toEqual(run([...m].reverse()))})
test('date search uses same verdict',()=>{const result=searchDates('2026-12-22',items.filter(a=>a.id==='B01'),Array.from({length:7},(_,i)=>({people:4,minutes:i===0?40:60})));expect(result.recommended[0].date).toBe('2026-12-28')})
