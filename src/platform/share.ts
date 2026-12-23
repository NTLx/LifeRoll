import type {Activity} from '../content/activities'
import {civilDay} from '../domain/day'
export function publicLink(origin:string,date:string,a:Activity){civilDay(date);const url=new URL('/',origin);url.hash='/today?'+new URLSearchParams({date,theme:a.theme,activity:a.id,rules:'1',content:'zh-CN-1'}).toString();return url.toString()}
export type ShareStatus='feasible'|'pending'|'excluded'|'paused'
const themeNames:Record<Activity['theme'],string>={gaming:'电子游戏',tabletop:'桌游',travel:'旅行',work:'工作',social:'社交',entertainment:'娱乐'}
export function shareLabel(grade:string|null,status:ShareStatus){return status==='feasible'?(grade??'可行'):status==='pending'?'条件待确认':status==='excluded'?'不适用':'暂停建议'}
export function shareText(date:string,a:Activity,grade:string|null,status:ShareStatus='pending',reasons:readonly string[]=[]){return ['闲历 LifeRoll',date,themeNames[a.theme],a.name,shareLabel(grade,status),...reasons,status==='paused'||status==='excluded'?'请先处理现实限制':a.action,'仅供娱乐'].join('\n')}
export async function shareImage(date:string,a:Activity,grade:string|null,status:ShareStatus='pending',reasons:readonly string[]=[]):Promise<Blob>{
 const canvas=document.createElement('canvas');canvas.width=1080;canvas.height=1440
 const ctx=canvas.getContext('2d');if(!ctx)throw Error('canvas unavailable')
 ctx.fillStyle='#f7f3ea';ctx.fillRect(0,0,1080,1440);ctx.strokeStyle='#a33125';ctx.lineWidth=4;ctx.strokeRect(64,64,952,1312)
 ctx.fillStyle='#24211e';ctx.font='bold 76px serif';ctx.fillText('闲历 LifeRoll',112,210);ctx.font='40px sans-serif';ctx.fillText(date+' · '+themeNames[a.theme],112,310)
 ctx.font='bold 64px serif';ctx.fillText(a.name,112,500,850);ctx.fillStyle='#a33125';ctx.font='bold 76px serif';ctx.fillText(shareLabel(grade,status),112,660,850)
 ctx.fillStyle='#24211e';ctx.font='40px sans-serif';let line='',y=800;for(const ch of [...reasons,status==='paused'||status==='excluded'?'请先处理现实限制':a.action].join('；')){if(ctx.measureText(line+ch).width>850){ctx.fillText(line,112,y);line='';y+=60;if(y>1160)break}line+=ch}ctx.fillText(line,112,y);ctx.fillText('仅供娱乐',112,1280)
 return new Promise((resolve,reject)=>canvas.toBlob(b=>b?resolve(b):reject(Error('image encoding failed')),'image/png'))
}
