import {test,expect} from 'vitest'
import {activities} from '../src/content/activities'
import {verdict} from '../src/domain/verdict'
import {day} from '../src/domain/day'
const a=(id:string)=>activities.find(x=>x.id===id)!
const d='2026-12-22'
test('A01 public baseline',()=>expect(day(d)).toMatchObject({primary:'探路',secondary:'合拍',conflict:'赶场',grade:'吉'}))
test('A05 solo gaming',()=>{const c={people:1,minutes:40,confirmed:['ranked']};expect(verdict(d,a('G01'),c)).toMatchObject({status:'feasible',grade:'大吉'});expect(verdict(d,a('G02'),c).status).toBe('excluded');expect(verdict(d,a('G07'),c).shortfall).toBe(20)})
test('A06 conflict ceiling',()=>{for(const preference of [undefined,'攻坚'] as const)expect(verdict('2026-12-26',a('G07'),{people:1,minutes:120,confirmed:['ranked'],preference}).grade).toBe('小凶')})
test('A12 travel status progression',()=>{const c={people:1,minutes:150,outbound:30,inbound:30,buffer:30};expect(verdict(d,a('T01'),c).status).toBe('pending');expect(verdict(d,a('T01'),{...c,confirmed:['travel_conditions']}).status).toBe('feasible');expect(verdict(d,a('T01'),{...c,paused:true})).toMatchObject({status:'paused',score:null,grade:null})})
test('A19 oracle cannot bypass time limit',()=>expect(verdict(d,a('G07'),{people:1,minutes:25,confirmed:['ranked']})).toMatchObject({status:'excluded',shortfall:35}))
