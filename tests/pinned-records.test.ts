import {test,expect} from 'vitest'
import {saveEntry} from '../src/domain/journal'
import {dailyContent} from '../src/content/daily'
test('first recorded edition remains immutable across edits',()=>{
 const date='2026-12-22',editorial=dailyContent(date)
 const snapshot={headline:editorial.headline,primary:'探路',secondary:'合拍',conflict:'赶场',grade:'吉',task:editorial.task,editorial}
 const j=saveEntry({}, {date,snapshot,rules:'1',content:'zh-CN-1'},date)
 const updated=saveEntry(j,{date,taskDone:true,rules:'2',content:'zh-CN-2',snapshot:{...snapshot,headline:'new'}},date)
 expect(updated[date]).toMatchObject({snapshot,rules:'1',content:'zh-CN-1',taskDone:true})
})
