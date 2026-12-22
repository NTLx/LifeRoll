export type Window = readonly [number,number]
export function normalize(input:readonly Window[]):Window[]{
  const sorted=input.map(([a,b]):Window=>{if(!Number.isSafeInteger(a)||!Number.isSafeInteger(b)||a>=b)throw new RangeError('invalid window');return [a,b]}).sort((a,b)=>a[0]-b[0])
  const out:Window[]=[]
  for(const w of sorted){const last=out[out.length-1];if(last&&w[0]<=last[1])out[out.length-1]=[last[0],Math.max(last[1],w[1])];else out.push(w)}
  return out
}
export function intersect(a:readonly Window[],b:readonly Window[]):Window[]{
  const out:Window[]=[];for(const x of normalize(a))for(const y of normalize(b)){const start=Math.max(x[0],y[0]),end=Math.min(x[1],y[1]);if(start<end)out.push([start,end])}return normalize(out)
}
export function subtract(a:readonly Window[],blocked:readonly Window[]):Window[]{
  let out=normalize(a);for(const [s,e] of normalize(blocked))out=out.flatMap(([x,y]):Window[]=>e<=x||s>=y?[[x,y]]:[...(x<s?[[x,s] as Window]:[]),...(e<y?[[e,y] as Window]:[])]);return out
}
export function earliest(windows:readonly Window[],minutes:number):Window|null{
  if(!Number.isSafeInteger(minutes)||minutes<=0)throw new RangeError('invalid duration')
  for(const [a,b] of normalize(windows))if(b-a>=minutes)return [a,a+minutes];return null
}
