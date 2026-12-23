import {describe,it,expect} from 'vitest'
import {activities} from '../src/content/activities'
import {verdict} from '../src/domain/verdict'
const a=(id:string)=>activities.find(x=>x.id===id)!
const date='2026-12-22'
describe('constraint boundaries',()=>{
 it('keeps unknown participant count pending',()=>{const v=verdict(date,a('B01'),{minutes:60});expect(v.status).toBe('pending');expect(v.missing).toContain('people');expect(v.excluded).not.toContain('people_range')})
 it('rejects invalid participant count without misleading range reason',()=>{const v=verdict(date,a('B01'),{people:-1,minutes:60});expect(v.status).toBe('excluded');expect(v.excluded).toContain('people_invalid');expect(v.excluded).not.toContain('people_range')})
 it('requires actual host allocation even if other requirements confirmed',()=>{const v=verdict(date,a('B04'),{people:7,minutes:60,confirmed:['host','speech','deception','elimination']});expect(v.status).toBe('pending');expect(v.missing).toContain('host')})
 it('rejects overflowing computed duration',()=>{const v=verdict(date,a('B01'),{people:4,minutes:Number.MAX_SAFE_INTEGER,rounds:Number.MAX_SAFE_INTEGER,reset:0});expect(v.status).toBe('excluded');expect(v.excluded).toContain('duration_invalid')})
})
