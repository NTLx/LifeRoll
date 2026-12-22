import {test,expect} from 'vitest'
import {groupRank} from '../src/domain/group'
import {activities} from '../src/content/activities'
const items=activities.filter(a=>a.id==='B01'||a.id==='B02')
test('separate windows cannot be added together to fit a game',()=>{
 const r=groupRank('2026-12-22',items,[{windows:[[1140,1165],[1200,1225]]},{windows:[[1140,1225]]},{windows:[[1140,1225]]},{windows:[[1140,1225]]}],{})
 expect(r.every(x=>x.verdict.status==='excluded'&&x.slot===null)).toBe(true)
})
test('earliest shared slot crosses midnight without losing minutes',()=>{
 const r=groupRank('2026-12-22',items,[{windows:[[1410,1500]]},{windows:[[1420,1500]]},{windows:[[1410,1490]]},{windows:[[1410,1500]]}],{})
 expect(r.find(x=>x.activity.id==='B01')?.slot).toEqual([1420,1470])
})
test('unknown member availability cannot create a confirmed slot',()=>{
 const r=groupRank('2026-12-22',items,[{windows:[[1140,1260]]},{},{},{}],{})
 expect(r.every(x=>x.verdict.status==='pending'&&x.slot===null)).toBe(true)
})
test('member veto overrides confirmation',()=>{
 const a=activities.filter(x=>x.id==='B04')
 const members=Array.from({length:7},()=>({windows:[[1140,1380]] as const,denied:['deception']}))
 const r=groupRank('2026-12-22',a,members,{hostOutsidePlayers:true,confirmed:['host','speech','deception','elimination']})
 expect(r[0].verdict.status).toBe('excluded')
 expect(r[0].verdict.excluded).toContain('deception')
 expect(r[0].slot).toBeNull()
})

test('activity beginning after midnight uses next civil day score',()=>{
 const members=Array.from({length:4},()=>({windows:[[1450,1520]] as const}))
 const r=groupRank('2026-12-22',items,members,{})
 const next=groupRank('2026-12-23',items,Array.from({length:4},()=>({windows:[[10,80]] as const})),{})
 expect(r.map(x=>[x.activity.id,x.activityDate,x.verdict.score])).toEqual(next.map(x=>[x.activity.id,'2026-12-23',x.verdict.score]))
})
