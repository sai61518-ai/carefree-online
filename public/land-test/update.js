(()=>{
// 自動更新：從主畫面圖示打開時，iPhone 會拿手機裡存的舊網頁來用。
// 每次打開或切回來，都問網站現在是哪一版；比較新就把檔案重抓一次再重新整理。只換程式，不碰紀錄。
if(!/\.github\.io$/.test(location.hostname)||window.top!==window)return;
const PAGE=location.pathname,VER="app-ver",TRY="app-try",MORE=["g-gomoku.html","g-xiangqi.html","g-tiaoqi.html","g-fangkuai.html","g-majiang.html","g-paopao.html","g-landking.html","net.js","net-ui.js","net-config.js"];
const mine=+new Date(document.lastModified),get=(s,k)=>{try{return s.getItem(k)}catch(e){return null}},put=(s,k,v)=>{try{s.setItem(k,v);return true}catch(e){return false}};
let touched=false,busy=false,last=0,bar=null;
for(const t of["pointerdown","keydown"])addEventListener(t,()=>touched=true,true);
const load=(u,o,ms)=>{const c=new AbortController(),t=setTimeout(()=>c.abort(),ms);return fetch(u,{...o,signal:c.signal}).then(async r=>{if(!r.ok)throw new Error(u);return{r,text:o.method?"":await r.text()}}).finally(()=>clearTimeout(t))};
// 正在打字、玩遊戲或看別頁時不打斷，改成跳一條提示讓人自己按
const safe=()=>{const h=document.getElementById("h"),draft=[...document.querySelectorAll("input")].some(i=>/^(text|number)$/.test(i.type)&&i.value&&i.value!==i.defaultValue);return!touched||(h&&!h.hidden&&!draft)};
// 先把新檔案都抓進手機，再重新整理，才不會新舊混在一起
async function files(){const{text}=await load(PAGE,{cache:"reload"},15000),d=new DOMParser().parseFromString(text,"text/html"),all=new Set(MORE);
 for(const s of d.querySelectorAll("script[src]")){const u=new URL(s.getAttribute("src"),location.href);if(u.origin===location.origin)all.add(u.href)}
 // 回傳這一頁用到的程式有沒有變：手機裡存的那份跟新抓的一樣，就不用重新整理
 const own=new Set([...document.querySelectorAll("script[src]")].map(s=>s.src));let changed=false;
 await Promise.all([...all].map(async u=>{const was=own.has(u)?await load(u,{cache:"force-cache"},15000).catch(()=>null):null,now=await load(u,{cache:"reload"},15000);
  if(own.has(u)?!was||was.text!==now.text:/^https?:/.test(u))changed=true}));return changed}
function reload(v){const[w,n]=(get(sessionStorage,TRY)||"").split("|"),c=Math.abs(v-w)<=2e4?+n:0;
 if(c>=2||!put(sessionStorage,TRY,v+"|"+(c+1)))return;
 put(localStorage,VER,v);put(sessionStorage,"app-skip",1);
 // 一般重新整理還是拿到舊的，就換個網址再拿一次
 if(c)location.replace(PAGE+"?v="+v);else location.reload()}
function ask(v){if(bar)return;bar=document.createElement("button");bar.type="button";bar.textContent="有新版忘憂園，點這裡更新";
 bar.style.cssText="position:fixed;left:50%;bottom:calc(88px + env(safe-area-inset-bottom,0px));transform:translateX(-50%);z-index:99;background:#1f4c9a;color:#fff;border:0;border-radius:99px;padding:12px 20px;white-space:nowrap;box-shadow:0 3px 12px #0006";
 bar.onclick=()=>reload(v);document.body.append(bar)}
async function check(){if(busy||document.hidden||Date.now()-last<3e4)return;busy=true;last=Date.now();
 try{const{r}=await load(PAGE,{method:"HEAD",cache:"no-store"},8000),v=+new Date(r.headers.get("last-modified")||0);
  // 同一版在不同主機上的時間會差幾秒，二十秒內都算同一版。差距剛好是整刻鐘，是時區算法不同，不是新版
  const gap=v-mine,old=gap>2e4&&!(gap%9e5===0&&gap<=504e5),mixed=v>0&&!old&&!(Math.abs(v-get(localStorage,VER))<=2e4);
  if(old||mixed){const changed=await files();if(!old&&!changed){put(localStorage,VER,v);busy=false;return}
   // 等開場動畫播完再重新整理，重新整理後不再播一次
   await window.introDone;if(safe())reload(v);else if(old)ask(v);else put(localStorage,VER,v)}}
 catch(e){last=0}
 busy=false}
document.addEventListener("visibilitychange",check);addEventListener("pageshow",check);addEventListener("online",check);
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",check);else check();
})();
