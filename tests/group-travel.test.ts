import {test,expect} from 'vitest'
import {groupRank,type Member} from '../src/domain/group'
import {activities} from '../src/content/activities'
const a=activities.filter(x=>x.id==='T01')
const members:Member[]=[{preference:'探路',windows:[[0,300]],walkingLimit:20,accessibleRequired:true},{preference:'探路',windows:[[0,300]],walkingLimit:60}]
const c={outbound:30,inbound:30,buffer:30,confirmed:['travel_conditions'],travelFacts:{walkingMinutes:30,accessible:true}}
test('strictest walking limit overrides preference majority',()=>expect(groupRank('2026-12-22',a,members,c)[0].verdict).toMatchObject({status:'excluded',score:null,excluded:['walking_exceeded']}))
test('one accessibility requirement is sufficient',()=>expect(groupRank('2026-12-22',a,members,{...c,travelFacts:{walkingMinutes:20,accessible:false}})[0].verdict.status).toBe('excluded'))
test('unknown accessibility remains pending',()=>expect(groupRank('2026-12-22',a,members,{...c,travelFacts:{walkingMinutes:20}})[0].verdict.status).toBe('pending'))
