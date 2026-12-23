import {test,expect} from 'vitest'
import {shareText,publicLink} from '../src/platform/share'
import {activities} from '../src/content/activities'
const a=activities.find(x=>x.id==='T01')!
test('paused share cannot imply a lucky departure',()=>{const s=shareText('2026-12-22',a,'大吉','paused',['停运']);expect(s).toContain('暂停建议');expect(s).toContain('停运');expect(s).not.toContain('大吉');expect(s).not.toContain(a.action)})
test('pending share is explicitly conditional',()=>expect(shareText('2026-12-22',a,'大吉','pending')).toContain('条件待确认'))
test('public link has only allowed fields',()=>expect([...new URLSearchParams(new URL(publicLink('https://example.com','2026-12-22',a)).hash.split('?')[1]).keys()]).toEqual(['date','theme','activity','rules','content']))
