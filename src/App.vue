<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue'
const pages = ['今日','择日','合签','我的']
const routes = ['today','dates','group','me']
const route = ref('today')
function sync(){ const key = location.hash.slice(2); route.value = routes.includes(key) ? key : 'today' }
onMounted(()=>{sync();window.addEventListener('hashchange',sync)})
onUnmounted(()=>window.removeEventListener('hashchange',sync))
</script>
<template><header>闲历 <small>LifeRoll</small></header><nav aria-label="主导航"><a v-for="(p,i) in pages" :key="p" :href="'/#/'+routes[i]" :aria-current="route===routes[i]?'page':undefined">{{p}}</a></nav><main><h1>{{pages[routes.indexOf(route)]}}</h1><p>功能开发中</p></main><footer>仅供娱乐</footer></template>
<style>
:root{color-scheme:light dark;font-family:system-ui,sans-serif;background:#f7f3ea;color:#24211e}body{margin:0}#app{max-width:960px;margin:auto;padding:24px}header{font: bold 32px serif}small{font:16px system-ui}nav{display:flex;flex-wrap:wrap;gap:12px;border-bottom:1px solid currentColor}a{color:#a33125;display:inline-flex;align-items:center;min-height:44px;padding:0 12px}a[aria-current=page]{font-weight:bold;text-decoration-thickness:3px}main{min-height:50vh}footer{font-size:14px}@media(prefers-color-scheme:dark){:root{background:#191a1c;color:#f0e9dc}a{color:#ff9485}}
</style>
