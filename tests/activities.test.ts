import {test,expect} from 'vitest'
import {activities} from '../src/content/activities'
import {verdict,rank} from '../src/domain/verdict'
import {styles,conflicts} from '../src/domain/day'
const get=(id:string)=>activities.find(a=>a.id===id)!
test('catalog integrity',()=>{expect(activities).toHaveLength(38);expect(new Set(activities.map(a=>a.id)).size).toBe(38);for(const a of activities){expect(Number.isInteger(a.minutes)&&a.minutes>0).toBe(true);expect(a.tags.every(t=>styles.includes(t))).toBe(true);expect(conflicts.includes(a.conflict)).toBe(true)}})
test('four person table',()=>{const items=[get('B01'),get('B02')];const d='2026-12-22';expect(rank(d,items,{people:4,minutes:60}).map(x=>x.verdict.score)).toEqual([3,1]);expect(rank(d,items,{people:4,minutes:30})[0].activity.id).toBe('B02');expect(verdict(d,items[0],{people:4,minutes:25}).shortfall).toBe(25);expect(verdict(d,items[1],{people:4,minutes:52,rounds:2,reset:3}).shortfall).toBe(1)})
test('travel time and pause',()=>{const c={minutes:149,outbound:30,inbound:30,buffer:30,confirmed:['travel_conditions']};expect(verdict('2026-12-22',get('T01'),c)).toMatchObject({status:'excluded',minutes:150,shortfall:1,score:null});expect(verdict('2026-12-22',get('T01'),{...c,paused:true}).status).toBe('paused')})
