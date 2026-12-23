export const styles = ['探路','合拍','回味','轻装','攻坚','沉浸','即兴','收尾'] as const
export const conflicts = ['赶场','包办','攀比','贪多','上头','分心','死磕','加码'] as const
export type Style = typeof styles[number]
export type Conflict = typeof conflicts[number]
export const mod = (n:number,m:number) => ((n%m)+m)%m
export function civilDay(date:string):number {
  if(!/^\d{4}-\d{2}-\d{2}$/.test(date)) throw new RangeError('invalid civil date')
  const t=Date.parse(date+'T00:00:00Z')
  if(!Number.isFinite(t)||new Date(t).toISOString().slice(0,10)!==date) throw new RangeError('invalid civil date')
  return t/86400000
}
export function day(date:string){
  const D=civilDay(date)-civilDay('2026-12-22'), b=Math.floor(D/8), r=mod(D,8)
  const p=mod([3,5,1,7][mod(b,4)]*r+2*b,8), s=mod(p+1+mod(b+2*r,7),8)
  return {date,D,b,r,primary:styles[p],secondary:styles[s],conflict:conflicts[p],grade:['吉','平','吉','大吉','小凶','平','吉','平','小凶','吉','大凶'][mod(D,11)]}
}
export function score(d:ReturnType<typeof day>,tags:readonly Style[],conflict:Conflict,preference?:Style){
  const raw=2*Number(tags.includes(d.primary))+Number(tags.includes(d.secondary))+Number(preference!==undefined&&tags.includes(preference))
  return conflict===d.conflict?Math.min(-1,raw-2):raw
}
export function grade(n:number){return n>=2?'大吉':n===1?'吉':n===0?'平':n===-1?'小凶':'大凶'}
