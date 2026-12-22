import {test,expect} from 'vitest'
import {activities} from '../src/content/activities'
import {verdict} from '../src/domain/verdict'
const d='2026-12-22',a=(id:string)=>activities.find(x=>x.id===id)!
test('host is separate from players and veto wins',()=>{
 const c={people:7,minutes:60,hostOutsidePlayers:true,confirmed:['host','speech','deception','elimination']}
 expect(verdict(d,a('B04'),c).status).toBe('feasible')
 expect(verdict(d,a('B04'),{...c,denied:['deception']}).status).toBe('excluded')
})
test('tabletop duration overrides and available boxes',()=>{
 expect(verdict(d,a('B02'),{people:4,minutes:52,rounds:2,reset:3}).shortfall).toBe(1)
 expect(verdict(d,a('B01'),{people:4,minutes:60,allowedIds:['B02']}).status).toBe('excluded')
 expect(verdict(d,a('B02'),{people:4,minutes:60,setup:10,play:25,cleanup:5}).minutes).toBe(40)
})
test('reality constraints override auspiciousness',()=>{
 for(const [id,c] of [['W02',{alone:true}],['S02',{alone:true}],['E01',{audioAllowed:false}],['T04',{indoorOnly:true}]] as const)expect(verdict(d,a(id),{minutes:300,...c}).status).toBe('excluded')
})
