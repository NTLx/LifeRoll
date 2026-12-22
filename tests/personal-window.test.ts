import {test,expect} from 'vitest'
import {verdict} from '../src/domain/verdict'
import {activities} from '../src/content/activities'
const a=(id:string)=>activities.find(x=>x.id===id)!
test('A07 four player table exact slot',()=>{const c={people:4,windows:[[1170,1230]] as const};expect(verdict('2026-12-22',a('B01'),c)).toMatchObject({minutes:50,score:3,slot:[1170,1220]});expect(verdict('2026-12-22',a('B02'),c)).toMatchObject({minutes:30,score:1,slot:[1170,1200]})})
test('fragmented time and explicit duration cap',()=>{expect(verdict('2026-12-22',a('B01'),{people:4,windows:[[0,25],[30,55]]})).toMatchObject({status:'excluded',shortfall:25,slot:null});expect(verdict('2026-12-22',a('B01'),{people:4,minutes:25,windows:[[0,60]]})).toMatchObject({status:'excluded',shortfall:25})})
