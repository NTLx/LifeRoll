import {test,expect} from 'vitest'
import {instant,elapsed,itinerary,compareTrips,type Moment,type Segment} from '../src/domain/travel'
import {activities} from '../src/content/activities'
const m=(date:string,time:string,offset='+08:00',zone='Asia/Shanghai'):Moment=>({date,time,offset,zone})
test('cross-zone elapsed time and explicit DST offset',()=>{
 expect(elapsed(m('2026-12-22','23:30'),m('2026-12-23','05:30','+09:00','Asia/Tokyo'))).toBe(300)
 expect(()=>instant(m('2026-03-08','02:30','-08:00','America/Los_Angeles'))).toThrow()
 expect(elapsed(m('2026-11-01','01:30','-07:00','America/Los_Angeles'),m('2026-11-01','01:30','-08:00','America/Los_Angeles'))).toBe(60)
})
const segments:Segment[]=[
 {id:'travel',start:m('2026-12-22','13:00'),end:m('2026-12-22','14:00'),condition:'confirmed'},
 {id:'visit',start:m('2026-12-22','14:00'),end:m('2026-12-22','15:00'),condition:'confirmed',activity:activities.find(a=>a.id==='T01')!,main:true,dependsOn:['travel']},
 {id:'return',start:m('2026-12-22','16:00'),end:m('2026-12-22','17:00'),condition:'confirmed',fixed:true}
]
test('fixed return cannot be moved by date comparison',()=>{
 const result=compareTrips(segments,[0,1])
 expect(result.recommended.map(x=>x.shift)).toEqual([0])
 expect(result.results[0].minimum).toBe(2)
 expect(result.results[1].status).toBe('excluded')
})
test('blocked travel propagates and unknown conditions stay pending',()=>{
 expect(itinerary([{...segments[0],condition:'blocked'},...segments.slice(1)]).paused).toEqual(['travel','visit'])
 expect(itinerary([{...segments[0],condition:'unknown'},...segments.slice(1)]).status).toBe('pending')
 expect(itinerary([segments[0]]).minimum).toBeNull()
})
