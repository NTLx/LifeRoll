import { createApp } from 'vue'
import App from './App.vue'
createApp(App).mount('#app')

if(import.meta.env.PROD && 'serviceWorker' in navigator) window.addEventListener('load',async()=>{
 try{
 const registration=await navigator.serviceWorker.register('/sw.js')
 const announce=()=>window.dispatchEvent(new Event('liferoll:update-ready'))
 if(registration.waiting&&navigator.serviceWorker.controller)announce()
 registration.addEventListener('updatefound',()=>{
 const worker=registration.installing
 worker?.addEventListener('statechange',()=>{if(worker.state==='installed'&&navigator.serviceWorker.controller)announce()})
 })
 window.addEventListener('focus',()=>{void registration.update().catch(()=>{})})
 }catch{window.dispatchEvent(new Event('liferoll:offline-unavailable'))}
})
