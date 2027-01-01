(()=>{
// 手機通知：信用卡沒繳清，繳款日前兩天晚上九點；寵物秤重，每月第一個週五晚上九點。
// 行程照自己設的時間。中間站只收到「種類＋時間」，卡片名稱留在這支手機，由 sw.js 補到通知上。
const API=(window.NOTIFY_URL||"https://carefree-online.sai61518.workers.dev")+"/api/notify/",PET=PETS.length>0,KEY=window.bk.KEY==="temple"?"notify":"notify-share",HOUR="T21:00:00",BEFORE=2;
const md=d=>+d.slice(5,7)+"/"+ +d.slice(8,10),iso=t=>t.getFullYear()+"-"+p2(t.getMonth()+1)+"-"+p2(t.getDate());
let st={};try{st=JSON.parse(localStorage.getItem(KEY))||{}}catch(e){}
const keep=()=>{try{localStorage.setItem(KEY,JSON.stringify(st))}catch(e){}};
const call=async(p,b,more)=>{const r=await fetch(API+p,{method:"POST",body:JSON.stringify(b||{}),...more});if(!r.ok)throw Object.assign(new Error(p),{code:r.status});return r.json()};
const wait=(p,ms)=>Promise.race([p,new Promise((_,no)=>setTimeout(()=>no(new Error("timeout")),ms))]);

function plan(){const out=[],by=new Map(),from=Date.now()-36e5;
 for(const c of all("c")){const last=ymd(now.getFullYear(),now.getMonth(),c.close)<today?0:-1;
  // 已結帳沒繳清的，加上之後兩期已經有消費的，這樣一陣子沒打開也不會漏
  for(let k=last-2;k<=last+2;k++){const b=bill(c,k);if(items["p-"+c.id+"-"+b.end]||!(b.total>0))continue;
   const due=workday(b.pay);by.set(due,[...new Set([...(by.get(due)||[]),c.name])])}}
 for(const[due,names]of by){const t=new Date(due+HOUR);t.setDate(t.getDate()-BEFORE);
  out.push({at:+t,id:"bill-"+due,title:"信用卡 "+md(due)+" 前要繳",body:names.join("、")+" 還沒標示繳清。",go:"m"})}
 const n=new Date();if(PET)for(let i=0;i<12;i++){const t=new Date(n.getFullYear(),n.getMonth()+i,1,21);t.setDate(1+(5-t.getDay()+7)%7);
  const m=iso(t).slice(0,7),w=window.planBox?.weigh?.(m);if(w?.off)continue; // 在不忘島可以只改某個月
  out.push({at:w?+new Date(w.d+"T"+w.h):+t,id:"weight-"+m,title:"該幫寵物秤體重了",body:"秤完到忘憂林登記這個月的體重。",go:"p"})}
 // 不忘島的行程：中間站一次最多記 80 則，其他提醒先放，剩下的給最近的行程；之後每次打開會再補
 const more=window.planBox?.alarms?.()||[],keep=out.filter(x=>x.at>from);
 return[...keep,...more.filter(x=>x.at>from).slice(0,78-keep.length)].sort((a,b)=>a.at-b.at)}

const can=()=>"serviceWorker"in navigator&&"PushManager"in window&&"Notification"in window;
const same=(a,b)=>a&&b&&btoa(String.fromCharCode(...new Uint8Array(a)))===btoa(String.fromCharCode(...b));
const raw=s=>Uint8Array.from(atob(s.replace(/-/g,"+").replace(/_/g,"/")),c=>c.charCodeAt(0));
const ready=()=>!$("madd").disabled&&document.readyState!=="loading"; // 紀錄讀完了沒，沒讀完不能算
let reg=null,sub=null,state="",sent="",busy=false,again=false,timer=0,looked=false;

async function push(force){
 if(!st.on||!sub||!ready())return;if(busy){again=true;return}
 const list=plan(),text={};for(const{at,id,...t}of list)text[id]=t;
 const sig=JSON.stringify(list);if(sig===sent&&!force)return;
 busy=true;
 try{await(await caches.open("notify")).put("notify-text",new Response(JSON.stringify(text)));
  const s=sub.toJSON();await call("sync",{id:st.id,sub:{endpoint:s.endpoint,keys:s.keys},list:list.map(({at,id})=>({at,id}))},{keepalive:true});
  sent=sig;state="ok"}catch(e){state="late"}
 busy=false;draw();if(again){again=false;push()}}
const later=()=>{clearTimeout(timer);timer=setTimeout(push,800)};

const box=el("div","","box");box.id="nbox";box.hidden=true;
const say=el("p","");say.setAttribute("role","status");
const tidy=document.createElement("style");tidy.textContent="#nbox .it span:last-child{white-space:nowrap}#nbox p{margin:6px 0}";document.head.append(tidy);
const when=x=>{const t=new Date(x.at);return md(iso(t))+"（"+"日一二三四五六"[t.getDay()]+"）"+p2(t.getHours())+":"+p2(t.getMinutes())};
function draw(){const b=[el("h3","通知提醒")],row=el("div","","row");
 const intro=el("p","信用卡沒繳清，繳款日前兩天晚上九點通知。"+(PET?"每月第一個週五晚上九點通知秤體重，可以到不忘島的行事曆只改某個月。":"")+"不忘島的行程照你選的時間通知。沒打開忘憂園也收得到。");
 if(!can()){b.push(intro);const ios=/iP(hone|ad|od)/.test(navigator.userAgent)||(navigator.platform==="MacIntel"&&navigator.maxTouchPoints>1);
  b.push(el("p",ios&&!navigator.standalone?"iPhone 要從主畫面的忘憂園圖示打開，才能開啟通知。還沒有圖示的話，用 Safari 的分享選單「加入主畫面」。":ios?"要 iOS 16.4 以上才能收通知。系統夠新還是看到這行，表示主畫面的圖示是舊的：先匯出備份，從 Safari 重新加入圖示，再匯入備份。":"這個瀏覽器不支援通知。","warn"));
  if(ios&&!navigator.standalone)b.push(el("p","Safari 和主畫面圖示的紀錄是分開的。紀錄在 Safari 這邊的話，先在下面匯出備份，再到圖示那邊匯入。","warn"))}
 else if(st.on&&sub){const list=plan().filter(x=>x.at>Date.now());
  b.push(el("p",state==="late"?"通知已開啟，但剛剛沒連上網路，最新的日期還沒更新。下次打開會再試。":"通知已開啟。接下來會提醒：",state==="late"?"warn":""));
  const bills=list.filter(x=>x.id.startsWith("bill-")),show=[...bills,...list.filter(x=>x.id.startsWith("weight-")).slice(0,1)].sort((a,c)=>a.at-c.at);
  b.push(...show.map(x=>{const d=el("div","","it");d.append(el("span",x.id.startsWith("bill-")?x.body.replace(/ 還沒標示繳清。$/,"")+" "+md(x.id.slice(5))+" 前繳":"寵物秤體重"),el("span",when(x)));return d}));
  if(!bills.length)b.push(el("p","目前沒有要提醒的信用卡帳單。"));
  const pl=list.filter(x=>x.id.startsWith("plan-"));if(pl.length)b.push(el("p","不忘島有 "+pl.length+" 則行程提醒，最近一則在 "+(t=>md(iso(t))+" "+p2(t.getHours())+":"+p2(t.getMinutes()))(new Date(pl[0].at))+"。"));
  const t=el("button","傳一則測試通知","go"),o=el("button","關閉通知");t.onclick=test;o.onclick=()=>{if(o.textContent==="關閉通知")o.textContent="確定關閉";else off()};row.append(t,o);b.push(row)}
 else{b.push(intro);if(Notification.permission==="denied")b.push(el("p","通知被關掉了。到 iPhone「設定」→「通知」→「忘憂園」打開「允許通知」，再回來這裡。","warn"));
  const g=el("button",looked?"開啟通知":"準備中…","go");g.disabled=!looked;g.onclick=on;row.append(g);b.push(row)}
 b.push(say);box.replaceChildren(...b)}

// iPhone 規定：按下按鈕的當下就要跳出詢問，所以鑰匙先準備好
async function prepare(){if(!can())return;
 try{reg=await navigator.serviceWorker.register("sw.js");sub=await reg.pushManager.getSubscription()}catch(e){}
 if(st.on&&sub){looked=true;draw();return push(true)}
 if(st.on){st.on=false;keep();say.textContent="通知被系統關掉了，請再按一次開啟。"}
 await getKey();draw()}
async function getKey(){try{if(!reg)reg=await navigator.serviceWorker.register("sw.js");if(!reg.active)await wait(navigator.serviceWorker.ready,10000);st.key=(await call("key")).key;keep();looked=true;return true}catch(e){looked=true;return false}}
async function on(){say.textContent="";
 if(!reg?.active||!st.key){say.textContent="正在連線…";say.textContent=await getKey()?"準備好了，請再按一次。":"連不上網路，請稍後再試。";return}
 try{const k=raw(st.key),ask=()=>reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:k});
  if(sub&&!same(sub.options?.applicationServerKey,k)){await sub.unsubscribe();sub=null}
  sub=sub||await ask();
  st.id=st.id||[...crypto.getRandomValues(new Uint8Array(16))].map(b=>b.toString(16).padStart(2,"0")).join("");st.on=true;keep();sent="";await push(true);
  say.textContent=state==="ok"?"開好了。按「傳一則測試通知」試試看。":""}
 catch(e){say.textContent=Notification.permission==="denied"?"":"沒有開成功，請再試一次。"}
 draw()}
async function test(){say.textContent="傳送中…";
 try{await push(true);if(state!=="ok")throw 0;await call("test",{id:st.id});say.textContent="10 秒後會跳出通知，現在可以先鎖定手機等等看。";
  setTimeout(async()=>{try{const{last:l}=await call("status",{id:st.id});if(l&&l.id==="test"&&!(l.code>=200&&l.code<300))say.textContent="沒有送成功（代碼 "+l.code+"）。請截圖給 Claude。"}catch(e){if(e.code===404)say.textContent="這支手機的通知已失效，請關閉通知再重新開啟。"}},16000)}
 catch(e){say.textContent="連不上網路，請稍後再試。"}}
async function off(){try{await call("off",{id:st.id})}catch(e){say.textContent="連不上網路，請稍後再試。";return draw()}
 try{await sub.unsubscribe()}catch(e){}sub=null;sent="";st.on=false;keep();say.textContent="已關閉通知。";draw();if(!st.key)await getKey()}

const base=render;render=function(){base();draw();later()};
addEventListener("online",()=>{if(can()&&!looked)prepare();else push(state==="late")});
// 標示繳清後馬上關掉也要來得及更新；切回來時再對一次
document.addEventListener("visibilitychange",()=>{clearTimeout(timer);push(!document.hidden&&state==="late")});
const go=t=>{if(t==="m"||t==="d"||(t==="p"&&PET)){tab(t);scrollTo(0,0)}};
if("serviceWorker"in navigator)navigator.serviceWorker.addEventListener("message",e=>go(e.data?.go));
const hash=()=>{const m=location.hash.match(/^#go=([mpd])$/);if(m){history.replaceState(null,"",location.pathname+location.search);go(m[1])}};
addEventListener("hashchange",hash);addEventListener("load",hash);
window.notifyBox=box;window.notifySync=later;window.notifyOn=()=>!!(st.on&&can());document.addEventListener("DOMContentLoaded",later);draw();prepare();
})();
