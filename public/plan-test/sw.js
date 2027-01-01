// 忘憂園通知：只負責跳通知，不快取網頁，所以不影響更新。
// 中間站只送來代號，卡片名稱等文字存在這支手機裡，由這裡補上。
const text=async id=>{let all=null;try{const r=await(await caches.open("notify")).match("notify-text");if(r)all=await r.json()}catch(e){}
 if(all&&all[id])return all[id];
 if(id==="test")return{title:"忘憂園通知開好了",body:"繳費和秤體重的提醒會像這樣跳出來。",go:"m"};
 if(id.startsWith("weight-"))return{title:"該幫寵物秤體重了",body:"打開忘憂林，登記這個月的體重。",go:"p"};
 if(id.startsWith("plan-"))return{title:"不忘島提醒",body:"打開不忘島看看今天的安排。",go:"d"};
 const m=id.match(/^bill-\d{4}-(\d\d)-(\d\d)$/),d=m?+m[1]+"/"+ +m[2]:"";
 // 手機上已經標示繳清，但當時沒網路、中間站還不知道
 if(all)return{title:"信用卡 "+d+" 前繳費",body:"忘憂園裡這期已經標示繳清，不用處理。",go:"m"};
 return{title:"信用卡帳單 "+d+" 前要繳",body:"還沒標示繳清，記得去繳。",go:"m"}};
self.addEventListener("install",()=>self.skipWaiting());
self.addEventListener("activate",e=>e.waitUntil(self.clients.claim()));
self.addEventListener("push",e=>e.waitUntil((async()=>{let id="";try{id=String(e.data.json().id)}catch(x){}
 const t=await text(id);await self.registration.showNotification(t.title,{body:t.body,icon:"icon-512.png",tag:id||"note",data:{go:t.go}})})()));
self.addEventListener("notificationclick",e=>{e.notification.close();const go=e.notification.data?.go||"m";
 e.waitUntil((async()=>{const w=(await self.clients.matchAll({type:"window",includeUncontrolled:true})).find(c=>c.url.startsWith(self.registration.scope));
  if(w){w.postMessage({go});try{return await w.focus()}catch(x){}}
  return self.clients.openWindow("./#go="+go)})())});
