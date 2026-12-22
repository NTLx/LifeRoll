import {test,expect} from 'vitest'
import {itinerary} from '../src/domain/travel'
test('empty itinerary is not confirmed',()=>{expect(itinerary([]).status).toBe('pending')})
test('missing core cannot yield a confirmed recommendation',()=>{const m={date:'2026-12-22',time:'10:00',zone:'Asia/Shanghai',offset:'+08:00'};expect(itinerary([{id:'transport',start:m,end:{...m,time:'11:00'},condition:'confirmed'}],0,'missing').status).toBe('pending')})
