<script setup lang="ts">
import {ref,computed} from 'vue'
import {day} from './domain/day'
import {activities} from './content/activities'
import {compareTrips,type Segment,type Moment,type TravelLimits} from './domain/travel'
const props=defineProps<{date:string;zone:string}>()
const choices=activities.filter(a=>a.theme==='travel')
const moment=(time:string):Moment=>({date:props.date,time,zone:props.zone,offset:''})
const segments=ref<Segment[]>([])
let sequence=0
function add(){segments.value.push({id:'segment-'+(++sequence),start:moment('09:00'),end:moment('10:00'),condition:'unknown',required:true})}
const shifts=ref(3),core=ref(''),budget=ref<number|''>(''),currency=ref('CNY'),walking=ref<number|''>(''),accessible=ref(false)
const limits=computed<TravelLimits>(()=>({budget:budget.value===''?undefined:budget.value,currency:currency.value.trim().toUpperCase(),walkingMinutes:walking.value===''?undefined:walking.value,accessible:accessible.value}))
const result=computed(()=>compareTrips(segments.value,Array.from({length:Math.max(1,Math.min(7,Number(shifts.value)||1))},(_,i)=>i),core.value||undefined,limits.value))
const segmentName=(id:string)=>'行程 '+(segments.value.findIndex(s=>s.id===id)+1)
function describe(issue:string){
 const [id,reason]=issue.split(':')
 if(!reason)return issue
 const message:Record<string,string>={time:'请核对日期、时间、时区和 UTC 偏移',timing:'时段冲突或活动时间不足',conditions:'请确认现实条件',dependency:'缺少前序行程',required_segment:'必需行程不可舍弃'}
 return segmentName(id)+' '+(message[reason]??reason)
}
const status={feasible:'可行',pending:'待确认',excluded:'不适用',paused:'暂停建议'}
function optionalNumber(e:Event){const v=(e.target as HTMLInputElement).value;return v===''?undefined:Number(v)}
function setAccess(s:Segment,e:Event){const v=(e.target as HTMLSelectElement).value;s.accessible=v===''?undefined:v==='true'}
function selectActivity(s:Segment,e:Event){s.activity=choices.find(a=>a.id===(e.target as HTMLSelectElement).value);s.main=Boolean(s.activity);if(!s.activity&&core.value===s.id)core.value=''}
</script>
<template>
<details><summary>多日旅行 · 行程已定 / 哪天走</summary>
<p>按顺序填写交通、活动及预约。时区使用 IANA 名称（如 Asia/Shanghai），偏移使用 +08:00 格式；跨日请填写实际当地日期。签文不预测交通或安全。</p>
<div class="fields"><label>总预算上限<input v-model.number="budget" type="number" min="0"></label><label>预算币种<input v-model="currency"></label><label>总步行分钟上限<input v-model.number="walking" type="number" min="0"></label><label><input v-model="accessible" type="checkbox">需要无障碍通行</label></div><article v-for="(s,i) in segments" :key="s.id">
<h3>行程 {{i+1}}</h3>
<label>活动<select :value="s.activity?.id??''" @change="selectActivity(s,$event)"><option value="">交通 / 固定事项</option><option v-for="a in choices" :key="a.id" :value="a.id">{{a.name}}</option></select></label>
<div v-for="(m,j) in [s.start,s.end]" :key="j" class="fields"><strong>{{j===0?'开始':'结束'}}</strong><label>当地日期<input v-model="m.date" type="date"></label><label>当地时间<input v-model="m.time" type="time"></label><label>时区<input v-model="m.zone"></label><label>UTC 偏移<input v-model="m.offset" placeholder="+08:00"></label></div>
<div class="fields"><label>本段费用<input type="number" min="0" :value="s.cost??''" @input="s.cost=optionalNumber($event)"></label><label>本段币种<input :value="s.currency??''" @input="s.currency=($event.target as HTMLInputElement).value.trim().toUpperCase()"></label><label>本段步行分钟<input type="number" min="0" :value="s.walkingMinutes??''" @input="s.walkingMinutes=optionalNumber($event)"></label><label>无障碍通行<select :value="s.accessible===undefined?'':String(s.accessible)" @change="setAccess(s,$event)"><option value="">待核对</option><option value="true">满足</option><option value="false">不满足</option></select></label></div><label>现实条件<select aria-label="现实条件" v-model="s.condition"><option value="unknown">待核对</option><option value="confirmed">已确认</option><option value="blocked">受阻 / 预警</option></select></label>
<label><input v-model="s.fixed" @change="s.fixed&&(s.omitted=false)" type="checkbox">固定时刻，不随出发日移动</label>
<label><input type="checkbox" :checked="s.required!==false" @change="s.required=($event.target as HTMLInputElement).checked;if(s.required)s.omitted=false">必需行程段</label><label v-if="s.required===false&&!s.fixed&&core!==s.id"><input type="checkbox" v-model="s.omitted">本次比较主动舍弃此段</label><label v-if="s.activity"><input v-model="s.main" @change="!s.main&&core===s.id&&(core='')" type="checkbox">当日主活动</label>
<label v-if="i>0">依赖前序行程<select v-model="s.dependsOn" multiple><option v-for="(p,k) in segments.slice(0,i)" :key="p.id" :value="p.id">行程 {{k+1}}</option></select></label>
<button @click="segments.splice(i,1);if(core===s.id)core=''">删除此段</button>
</article>
<button @click="add">添加行程</button>
<template v-if="segments.length"><div class="fields"><label>比较出发日数<input v-model.number="shifts" type="number" min="1" max="7"></label><label>核心活动<select v-model="core" @change="segments.forEach(s=>{if(s.id===core)s.omitted=false})"><option value="">按每日主活动比较</option><option v-for="s in segments.filter(x=>x.activity&&x.main&&!x.omitted)" :key="s.id" :value="s.id">{{s.activity?.name}}</option></select></label></div>
<p v-if="!result.recommended.length&&result.results.some(r=>r.status==='feasible')">仅列可行日期，不生成全程吉凶。</p><p v-if="result.recommended.length">首选：整体平移 {{result.recommended[0].shift}} 天（固定事项不变）</p>
<article v-for="r in result.results" :key="r.shift"><h3>平移 {{r.shift}} 天 · {{status[r.status as keyof typeof status]}}</h3><div v-for="leg in r.timeline" :key="leg.id">
 <strong>{{segmentName(leg.id)}}{{leg.fixed?' · 固定时刻':''}}</strong>
 <p>出发 {{leg.start.date}} {{leg.start.time}}（{{leg.start.zone}}） · {{day(leg.start.date).primary}}</p>
 <p>抵达 {{leg.end.date}} {{leg.end.time}}（{{leg.end.zone}}） · {{day(leg.end.date).primary}}</p>
 <p>实际经过 {{leg.minutes}} 分钟<template v-if="leg.minutes>0&&leg.minutes%60===0">（{{leg.minutes/60}} 小时）</template></p>
 <p v-if="leg.fixed&&leg.gap!==null">{{leg.gap<0?'与前序行程冲突，差 '+(-leg.gap)+' 分钟':'距固定出发还有 '+leg.gap+' 分钟'}}</p>
</div>
<p v-if="r.minimum!==null">最低分 {{r.minimum}} · 总分 {{r.total}}</p><p v-for="s in r.scores" :key="s.id">{{s.date}} · {{s.score}} 分</p><p v-if="r.omitted.length">主动舍弃：{{r.omitted.map(segmentName).join('、')}}</p><p v-if="r.issues.length">冲突：{{r.issues.map(describe).join('、')}}</p><p v-if="r.missing.length">待核对：{{r.missing.map(describe).join('、')}}</p><p v-if="r.paused.length">暂停：{{r.paused.map(segmentName).join('、')}}</p></article>
</template></details>
</template>
