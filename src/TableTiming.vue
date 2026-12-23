<script setup lang="ts">
import type {verdict} from './domain/verdict'
defineProps<{result:ReturnType<typeof verdict>}>()
const clock=(n:number)=>(n>=1440?'次日 ':'')+String(Math.floor(n/60)%24).padStart(2,'0')+':'+String(n%60).padStart(2,'0')
</script>
<template>
 <template v-if="result.table">
  <ul class="timing" aria-label="桌游用时">
   <li>准备含教学 {{result.table.setup}} 分钟</li>
   <li>游玩 {{result.table.rounds}} 局 × {{result.table.play}} 分钟</li>
   <li v-if="result.table.rounds>1">重置 {{result.table.rounds-1}} 次 × {{result.table.reset}} 分钟</li>
   <li>收纳 {{result.table.cleanup}} 分钟</li>
   <li v-if="result.remaining!==null">余 {{result.remaining}} 分钟</li>
  </ul>
  <p v-if="result.slot">{{clock(result.slot[0])}} 开盒，{{clock(result.slot[0]+result.table.setup)}} 开局，{{clock(result.slot[1]-result.table.cleanup)}} 收桌，{{clock(result.slot[1])}} 装盒完毕</p>
 </template>
 <p v-else>请先核对局数、时间和人数，暂不估算总用时。</p>
</template>
<style scoped>
.timing{display:flex;flex-wrap:wrap;list-style:none;gap:4px;padding:0;margin:10px 0;font-size:.9rem;font-variant-numeric:tabular-nums}
.timing li{padding:6px 10px;background:color-mix(in srgb,currentColor 7%,transparent);border-inline-start:2px solid #a18d72}
</style>
