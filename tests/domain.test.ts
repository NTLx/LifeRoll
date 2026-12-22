import {expect,test} from 'vitest'
import {day,score,civilDay} from '../src/domain/day'
import {earliest,intersect,subtract} from '../src/domain/windows'
test('calendar fixtures',()=>{
 expect(day('2026-12-21')).toMatchObject({D:-1,primary:'收尾',secondary:'即兴',conflict:'加码',grade:'大凶'})
 expect(day('2026-12-22')).toMatchObject({D:0,primary:'探路',secondary:'合拍',conflict:'赶场',grade:'吉'})
 expect(civilDay('2028-03-01')-civilDay('2028-02-28')).toBe(2)
 expect(()=>civilDay('2026-02-30')).toThrow()
})
test('B01 seven day scores',()=>expect(Array.from({length:7},(_,i)=>score(day('2026-12-'+(22+i)),['探路','合拍'],'包办'))).toEqual([3,0,0,-1,0,0,1]))
test('window boundaries',()=>{
 expect(earliest([[0,25],[30,55]],50)).toBeNull()
 expect(earliest([[0,50]],50)).toEqual([0,50])
 expect(intersect([[0,60]],[[10,40]])).toEqual([[10,40]])
 expect(subtract([[0,60]],[[20,30]])).toEqual([[0,20],[30,60]])
})
