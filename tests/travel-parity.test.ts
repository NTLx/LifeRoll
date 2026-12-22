import {test,expect} from 'vitest'
import {verdict} from '../src/domain/verdict'
import {activities} from '../src/content/activities'
const a=activities.find(x=>x.id==='T01')!
const c={people:2,minutes:300,outbound:30,inbound:30,buffer:30,confirmed:['travel_conditions'],travelLimits:{budget:100,currency:'CNY',walkingMinutes:30,accessible:true}}
test('single-day travel applies shared hard limits',()=>{expect(verdict('2026-12-22',a,c).status).toBe('pending');expect(verdict('2026-12-22',a,{...c,travelFacts:{cost:101,currency:'CNY',walkingMinutes:30,accessible:true}}).status).toBe('excluded');expect(verdict('2026-12-22',a,{...c,travelFacts:{cost:100,currency:'CNY',walkingMinutes:30,accessible:true}}).status).toBe('feasible')})
