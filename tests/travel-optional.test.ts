import {test,expect} from 'vitest'
import {itinerary,type Segment} from '../src/domain/travel'
const m=(time:string)=>({date:'2026-12-22',time,zone:'Asia/Shanghai',offset:'+08:00'})
const a:Segment={id:'a',start:m('09:00'),end:m('10:00'),condition:'confirmed',cost:50,currency:'CNY'}
const b:Segment={id:'b',start:m('10:00'),end:m('11:00'),condition:'blocked',required:false,omitted:true,cost:100,currency:'CNY'}
test('explicit optional omission excludes cost and blocked condition',()=>expect(itinerary([a,b],0,undefined,{budget:50,currency:'CNY'})).toMatchObject({status:'feasible',omitted:['b']}))
test('fixed or required segments cannot be omitted',()=>{expect(itinerary([a,{...b,fixed:true}]).status).toBe('paused');expect(itinerary([a,{...b,required:true,condition:'confirmed'}]).status).toBe('excluded')})
test('dependent required segment cannot silently survive omitted prerequisite',()=>expect(itinerary([a,b,{...a,id:'c',start:m('11:00'),end:m('12:00'),dependsOn:['b']}]).status).toBe('excluded'))

test('duplicate IDs cannot be concealed by omission',()=>expect(()=>itinerary([a,{...b,id:'a'}])).toThrow('duplicate segment'))
