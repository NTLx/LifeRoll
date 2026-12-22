<script setup lang="ts">
import {ref,computed,onMounted,onUnmounted} from 'vue'
import {day,styles,type Style} from './domain/day'
import {dateInZone} from './domain/calendar'
import {rank} from './domain/verdict'
import {activities,type Theme} from './content/activities'
import {zodiacs} from './content/zodiac'
import {searchDates} from './domain/dateSearch'
import {publicLink,shareText,shareImage} from './platform/share'
import {groupRank,type Member} from './domain/group'
import {saveEntry,monthly,type Journal,type Entry} from './domain/journal'
const pages=['今日','择日','合签','我的'],routes=['today','dates','group','me']
const themes: {id:Theme;name:string}[]=[{id:'gaming',name:'电子游戏'},{id:'tabletop',name:'桌游'},{id:'travel',name:'旅行'},{id:'work',name:'工作'},{id:'social',name:'社交'},{id:'entertainment',name:'娱乐'}]
const route=ref('today'),zone=Intl.DateTimeFormat().resolvedOptions().timeZone
const today=()=>dateInZone(new Date(),zone)
const date=ref(today()),latest=ref(date.value),theme=ref<Theme>('tabletop')
const people=ref<number|''>(''),minutes=ref<number|''>(''),preference=ref<Style|''>(''),zodiac=ref('')
const selected=ref(''),confirmed=ref<string[]>([]),denied=ref<string[]>([])
const outbound=ref<number|''>(''),inbound=ref<number|''>(''),buffer=ref<number|''>(''),transfer=ref<number|''>('')
const daily=computed(()=>day(date.value)),profile=computed(()=>zodiacs.find(z=>z.name===zodiac.value))
const number=(v:number|'')=>v===''?undefined:v
const context=computed(()=>({people:number(people.value),minutes:number(minutes.value),preference:preference.value||undefined,zodiacPreference:profile.value?.preference,confirmed:confirmed.value,denied:denied.value,outbound:number(outbound.value),inbound:number(inbound.value),buffer:number(buffer.value),transfer:number(transfer.value)}))
const candidates=computed(()=>activities.filter(a=>a.theme===theme.value))
const results=computed(()=>rank(date.value,candidates.value,context.value))
const best=computed(()=>results.value.find(x=>x.verdict.status==='feasible'))
const dates=computed(()=>searchDates(date.value,candidates.value.filter(a=>!selected.value||a.id===selected.value),Array.from({length:7},(_,i)=>i===0?context.value:{...context.value,people:undefined,confirmed:[]})))
const members=ref<Member[]>([{},{}]),groupMinutes=ref<number|''>(''),groupConfirmed=ref(false)
const groupResults=computed(()=>groupRank(date.value,candidates.value,members.value,context.value,groupConfirmed.value&&typeof groupMinutes.value==='number'&&groupMinutes.value>0?[[0,groupMinutes.value]]:undefined))
const journal=ref<Journal>({}),storageError=ref(false)
const entry=computed(()=>journal.value[date.value])
const report=computed(()=>monthly(journal.value,date.value.slice(0,7)))
function record(patch:Partial<Entry>){try{journal.value=saveEntry(journal.value,{...entry.value,...patch,date:date.value},today());localStorage.setItem('liferoll.journal',JSON.stringify(journal.value))}catch{storageError.value=true}}
function choose(id:string){if(entry.value?.activity&&entry.value.activity!==id&&!window.confirm('替换今天的主活动？'))return;record({activity:id,theme:theme.value})}
const statuses={feasible:'可行',pending:'待确认',excluded:'不适用',paused:'暂停建议'}
const labels:Record<string,string>={people:'人数',minutes:'可用时间',people_range:'人数不符',time_short:'时间不足',outbound:'去程',inbound:'返程',buffer:'机动时间',transfer:'点间移动',travel_conditions:'旅行条件',host:'主持',speech:'发言',deception:'欺骗',elimination:'淘汰',large_table:'大桌',teacher:'教学者',competition:'对抗',saved_game:'原存档',consent:'同伴同意',ranked:'排位',collaboration:'协作'}
const shared=ref(false),shareNotice=ref(''),sharedActivity=ref('')
function sync(){const [key,query]=location.hash.slice(2).split('?');route.value=routes.includes(key)?key:'today';shared.value=false;sharedActivity.value='';if(key==='today'&&query){const p=new URLSearchParams(query),a=activities.find(x=>x.id===p.get('activity')&&x.theme===p.get('theme'));try{const d=p.get('date')??'';day(d);if(!a)throw Error('invalid activity');date.value=d;changeTheme(a.theme);minutes.value='';preference.value='';sharedActivity.value=a.id;shared.value=true;shareNotice.value=p.get('rules')==='1'&&p.get('content')==='zh-CN-1'?'公共版 · 未带入好友私人条件':'原版本不可用，显示当前公共版'}catch{shareNotice.value='无效分享链接'}}}
async function share(id:string,kind:'text'|'link'|'image'){const x=results.value.find(v=>v.activity.id===id);if(!x)return;try{if(kind==='image'){const blob=await shareImage(date.value,x.activity,x.verdict.grade);const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download='LifeRoll-'+date.value+'.png';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);shareNotice.value='分享图已生成'}else{const text=kind==='link'?publicLink(location.origin,date.value,x.activity):shareText(date.value,x.activity,x.verdict.grade);await navigator.clipboard.writeText(text);shareNotice.value='已复制'}}catch{shareNotice.value='分享失败，请检查浏览器权限'}}
function tick(){latest.value=today()}
function changeTheme(t:Theme){theme.value=t;selected.value='';confirmed.value=[];denied.value=[];people.value=''}
let timer:number|undefined
onMounted(()=>{sync();window.addEventListener('hashchange',sync);window.addEventListener('focus',tick);timer=window.setInterval(tick,15000);try{zodiac.value=localStorage.getItem('liferoll.zodiac')??'';journal.value=JSON.parse(localStorage.getItem('liferoll.journal')??'{}')}catch{}})
onUnmounted(()=>{window.removeEventListener('hashchange',sync);window.removeEventListener('focus',tick);window.clearInterval(timer)})
function saveProfile(){try{localStorage.setItem('liferoll.zodiac',zodiac.value)}catch{}}
</script>
<template>
<header><span>闲历</span><small>LifeRoll / 日常游玩指南</small></header>
<nav aria-label="主导航"><a v-for="(p,i) in pages" :key="p" :href="'/#/'+routes[i]" :aria-current="route===routes[i]?'page':undefined">{{p}}</a></nav>
<main><p v-if="shareNotice" role="status">{{shareNotice}}</p>
<button v-if="latest!==date" @click="date=latest">查看今日 {{latest}}</button>
<section v-if="route==='today'||route==='dates'">
<div class="folio"><div><label>参照日期 <input v-model="date" type="date" required></label><small>{{zone}}</small><h1>{{daily.primary}}<span class="stamp">{{daily.grade}}</span></h1><p>助兴 · {{daily.secondary}}　忌 · {{daily.conflict}}</p></div><p v-if="profile">{{profile.name}} · {{profile.role}}<br>{{daily.primary==='探路'?profile.note:'今日可尝试'+profile.role}}</p></div>
<h2>今天想做什么</h2><div class="themes"><button v-for="t in themes" :key="t.id" :aria-pressed="theme===t.id" @click="changeTheme(t.id)">{{t.name}}</button></div>
<div class="fields"><label>参与人数<input v-model.number="people" type="number" min="1" placeholder="未确认"></label><label>可用分钟<input v-model.number="minutes" type="number" min="0" placeholder="未确认"></label><label>今天想要<select v-model="preference"><option value="">不限</option><option v-for="s in styles" :key="s">{{s}}</option></select></label></div>
<div v-if="theme==='travel'" class="fields"><label>去程<input v-model.number="outbound" type="number" min="0"></label><label>返程<input v-model.number="inbound" type="number" min="0"></label><label>机动<input v-model.number="buffer" type="number" min="0"></label><label>点间移动<input v-model.number="transfer" type="number" min="0"></label></div>
<details><summary>确认现实条件</summary><div v-for="(label,key) in labels" :key="key"><template v-if="!['people','minutes','people_range','time_short','outbound','inbound','buffer','transfer'].includes(key)"><label><input v-model="confirmed" type="checkbox" :value="key">{{label}}已确认</label> <label><input v-model="denied" type="checkbox" :value="key">不接受</label></template></div></details>
<template v-if="route==='today'"><h2>{{best?'今日首选 · '+best.activity.name:'暂无已确认的可行首选'}}</h2><article v-for="x in results.filter(v=>!sharedActivity||v.activity.id===sharedActivity)" :key="x.activity.id"><div class="line"><h3>{{x.activity.name}}</h3><strong>{{x.verdict.grade??statuses[x.verdict.status]}}</strong></div><p>{{x.verdict.minutes}} 分钟 · {{x.activity.tags.join(' / ')}}</p><p>{{x.activity.action}}</p><p v-if="x.verdict.shortfall">还差 {{x.verdict.shortfall}} 分钟</p><p v-if="x.verdict.missing.length">待确认：{{x.verdict.missing.map(k=>labels[k]??k).join('、')}}</p><p v-if="x.verdict.excluded.length">限制：{{x.verdict.excluded.map(k=>labels[k]??k).join('、')}}</p><button v-if="x.verdict.status==='feasible'&&date===latest&&!shared" @click="choose(x.activity.id)">{{entry?.activity===x.activity.id?'已选为主活动':'今天就它'}}</button><div class="themes"><button @click="share(x.activity.id,'text')">复制签文</button><button @click="share(x.activity.id,'link')">复制链接</button><button @click="share(x.activity.id,'image')">保存分享图</button></div></article></template>
<template v-else><h2>未来七日</h2><label>活动<select v-model="selected"><option value="">整个主题</option><option v-for="a in candidates" :key="a.id" :value="a.id">{{a.name}}</option></select></label><p>未来人数及现实条件需逐日确认，不沿用今天的确认状态。</p><article v-for="d in dates.days" :key="d.date"><h3>{{d.date}} · {{day(d.date).primary}}</h3><p>{{d.best?d.best.activity.name+' · '+d.best.verdict.grade:'暂无已确认首选'}}</p></article></template>
</section>
<section v-else-if="route==='me'"><h1>我的人物志</h1><label>星座<select v-model="zodiac" @change="saveProfile"><option value="">公共版</option><option v-for="z in zodiacs" :key="z.name">{{z.name}}</option></select></label><p v-if="profile">{{profile.role}} · {{profile.preference}}</p><p>无需姓名、生日或注册。</p><h2>今日记录</h2><p v-if="storageError" role="alert">记录保存失败，请检查本地存储。</p><p>主活动：{{entry?.activity??'未选择'}}</p><button :disabled="date!==latest" @click="record({taskDone:!entry?.taskDone})">{{entry?.taskDone?'撤销任务完成':'完成每日任务'}}</button><label>反馈<select :value="entry?.feedback??''" @change="record({feedback:($event.target as HTMLSelectElement).value as Entry['feedback']})"><option value="">未评价</option><option v-for="v in ['神准','有点准','完全不准','我偏要逆天改命']" :key="v">{{v}}</option></select></label><label v-if="entry?.feedback==='我偏要逆天改命'">结果<select :value="entry.outcome??'未定'" @change="record({outcome:($event.target as HTMLSelectElement).value as Entry['outcome']})"><option>未定</option><option>如愿</option><option>没如愿</option></select></label><h2>{{date.slice(0,7)}} 月报</h2><p v-if="!report.days">这个月还没留下记录</p><p v-else>看签 {{report.days}} 天 · 任务 {{report.tasks}} 天 · 逆天改命 {{report.attempts}} 次 · 如愿 {{report.wins}} 次 · 未定 {{report.undecided}} 次</p></section>
<section v-else><h1>多人合签</h1><label>主题<select v-model="theme"><option v-for="t in themes" :key="t.id" :value="t.id">{{t.name}}</option></select></label><label>共同空闲分钟<input v-model.number="groupMinutes" type="number" min="1"></label><label><input v-model="groupConfirmed" type="checkbox">全员已确认共同连续空闲</label><article v-for="(m,i) in members" :key="i"><h3>成员 {{i+1}}</h3><label>偏好<select v-model="m.preference"><option :value="undefined">不填</option><option v-for="s in styles" :key="s">{{s}}</option></select></label><button v-if="members.length>2" @click="members.splice(i,1)">移除此成员</button></article><button @click="members.push({})">添加成员</button><h2>共同候选</h2><article v-for="x in groupResults" :key="x.activity.id"><h3>{{x.activity.name}} · {{x.verdict.grade??statuses[x.verdict.status]}}</h3><p>{{x.m?x.m+' 人表达偏好，'+x.k+' 人合意':'按共同条件推荐'}}</p><p>{{x.activity.action}}</p></article></section>
</main><footer>仅供娱乐 · 不预测胜率、风险或命运</footer>
</template>
<style>
:root{color-scheme:light dark;font-family:system-ui,sans-serif;background:#f7f3ea;color:#24211e}*{box-sizing:border-box}body{margin:0}#app{max-width:960px;margin:auto;padding:clamp(16px,4vw,40px)}header{display:flex;align-items:baseline;gap:16px;margin-bottom:20px}header span{font:bold 42px serif}small{font-size:13px;opacity:.8}nav,.themes,.fields,.line{display:flex;flex-wrap:wrap;gap:12px}nav{border-bottom:1px solid currentColor}a{color:inherit;display:inline-flex;align-items:center;min-height:44px;padding:0 12px}a[aria-current=page]{font-weight:bold;text-decoration-thickness:3px}main{min-height:50vh;padding:24px 0}.folio{border:1px solid #a18d72;padding:24px;border-radius:4px}.folio h1{font: bold 48px serif;margin:18px 0}.stamp{font: bold 22px serif;color:#a33125;border:2px solid currentColor;padding:6px;margin-left:18px}h2{font-size:20px;margin-top:28px}h3{margin:0;font-size:17px}.fields{margin:20px 0}.fields label{flex:1 1 140px}label{display:inline-block}input:not([type=checkbox]),select,button{font:inherit;min-height:44px;border:1px solid #a18d72;border-radius:4px;padding:8px;background:transparent;color:inherit}label input:not([type=checkbox]),label select{display:block;max-width:100%;width:100%}button{cursor:pointer}button[aria-pressed=true]{background:#a33125;color:white;border-color:#a33125}article{border-top:1px solid #a18d72;padding:18px 0}.line{justify-content:space-between;align-items:center}article p{margin:8px 0}details{margin:16px 0}footer{font-size:13px;opacity:.8}@media(prefers-color-scheme:dark){:root{background:#191a1c;color:#f0e9dc}.stamp{color:#ff9485}}
</style>
