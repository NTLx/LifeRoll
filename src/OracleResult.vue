<script setup lang="ts">
import type {rank} from './domain/verdict'
import TableTiming from './TableTiming.vue'
defineProps<{item:ReturnType<typeof rank>[number];labels:Record<string,string>;statuses:Record<string,string>}>()
</script>
<template>
 <div aria-label="问卜结果" role="region">
  <p>{{item.activity.name}} · {{statuses[item.verdict.status]}}<template v-if="item.verdict.grade"> · {{item.verdict.status==='pending'?'灵感倾向 ':''}}{{item.verdict.grade}}（{{item.verdict.score}} 分）</template></p>
  <p v-if="item.verdict.shortfall">还差 {{item.verdict.shortfall}} 分钟</p>
  <p v-if="item.verdict.excluded.length">限制：{{item.verdict.excluded.map(k=>labels[k]??k).join('、')}}</p>
  <p v-if="item.verdict.missing.length">待确认：{{item.verdict.missing.map(k=>labels[k]??k).join('、')}}</p>
  <TableTiming v-if="item.activity.theme==='tabletop'" :result="item.verdict"/>
  <p v-if="item.verdict.status==='feasible'">{{item.activity.action}}</p>
 </div>
</template>
