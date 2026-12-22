import {expect,test} from 'vitest'
import {saveEntry,monthly} from '../src/domain/journal'
test('one entry per date and no future entries',()=>{const d='2026-12-22';let j=saveEntry({},{date:d,taskDone:true},d);j=saveEntry(j,{date:d,taskDone:false},d);expect(monthly(j,'2026-12')).toMatchObject({days:1,tasks:0,rate:null});expect(()=>saveEntry(j,{date:'2026-12-23'},d)).toThrow()})
test('undecided excluded from denominator',()=>{let j={};for(const [date,outcome] of [['2026-12-22','如愿'],['2026-12-23','未定']] as const)j=saveEntry(j,{date,feedback:'我偏要逆天改命',outcome},date);expect(monthly(j,'2026-12')).toMatchObject({attempts:2,wins:1,undecided:1,rate:1})})
