import {test,expect} from 'vitest'
import {verdict} from '../src/domain/verdict'
import {activities} from '../src/content/activities'
const activity=(id:string)=>activities.find(a=>a.id===id)!
test('pending is inspiration only, hard exclusions have no score',()=>{
 const a=activity('B01'),d='2026-12-22'
 expect(verdict(d,a,{})).toMatchObject({status:'pending',score:3,grade:'大吉'})
 expect(verdict(d,a,{people:4,minutes:25})).toMatchObject({status:'excluded',score:null,grade:null})
 expect(verdict(d,a,{paused:true})).toMatchObject({status:'paused',score:null,grade:null})
})
test('explicit absence of host excludes hidden identity',()=>{
 expect(verdict('2026-12-22',activity('B04'),{people:7,minutes:60,hostOutsidePlayers:false})).toMatchObject({status:'excluded',score:null})
})
