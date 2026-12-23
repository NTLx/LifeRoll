import {it,expect} from 'vitest'
import {activities} from '../src/content/activities'
import {verdict} from '../src/domain/verdict'
const a=activities.find(a=>a.id==='W01')!
const run=(c:Parameters<typeof verdict>[2])=>verdict('2026-12-22',a,c)
it('reserves mandatory work before discretionary suggestions',()=>{expect(run({minutes:a.minutes+20,mandatoryWork:true,mandatoryMinutes:21}).shortfall).toBe(1)})
it('requires a valid reservation',()=>{expect(run({minutes:120,mandatoryWork:true}).status).toBe('pending');expect(run({minutes:120,mandatoryWork:true,mandatoryMinutes:-1}).status).toBe('excluded')})
it('does not invent exact slots for unscheduled mandatory work',()=>{expect(run({minutes:a.minutes+20,windows:[[0,a.minutes+20]],mandatoryWork:true,mandatoryMinutes:20}).slot).toBeNull()})
