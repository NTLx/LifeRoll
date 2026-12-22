import {test,expect} from 'vitest'
import {verdict} from '../src/domain/verdict'
import {activities} from '../src/content/activities'
const a=(id:string)=>activities.find(x=>x.id===id)!
const date='2026-12-22',c={people:4,minutes:60,confirmed:['ranked']}
test('gaming hard restrictions override daily luck',()=>{for(const extra of [{gamingNetwork:false},{gamingCompetitive:false},{gamingFrustrated:true},{gamingDevice:false}])expect(verdict(date,a('G07'),{...c,...extra}).status).toBe('excluded')})
test('voice restriction requires alternative confirmation rather than guessing',()=>expect(verdict(date,a('G05'),{...c,gamingVoice:false}).status).toBe('pending'))
test('newcomer count is validated without changing template duration',()=>{expect(verdict(date,a('B01'),{...c,newcomers:5}).status).toBe('excluded');expect(verdict(date,a('B01'),{...c,newcomers:2})).toMatchObject({status:'feasible',minutes:50,score:3})})
