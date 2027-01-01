(()=>{
// 朋友的六款：每次開啟都抓他網站上的最新版；抓不到（離線、太慢）才用這裡的備用檔。
// 這六款關在沙箱裡執行（不給 allow-same-origin），碰不到這個網站的記帳、寵物等資料，
// 只拿得到自己的遊戲進度；存檔時傳訊息出來，由這裡代存。
const SITE="https://rhuilin.github.io/games/",MAX=1500000;
// 名稱、檔案、朋友網站的資料夾、這款遊戲原本用的存檔名稱開頭
const LIST=[["五子棋","g-gomoku.html"],["象棋大小盤","g-xiangqi.html"],["跳棋","g-tiaoqi.html"],["方塊對戰","g-fangkuai.html"],["麻將消消樂","g-majiang.html"],["泡泡龍","g-paopao.html"],["彩虹調酒師","g-daoshui.html"],["佔地為王","g-landking.html"],["劃線攻塔","g-gongta.html"],["上班偷打怪","g-tower.txt","office-monster-hunt/",["td_","td-"]],["小小魔劍士","g-swordsman.txt","little-mage-swordsman/",["idleRogue"]],["毛線織圖","g-wool.txt","yarn-weave/",["wool."]],["台灣大富翁","g-monopoly.txt","taiwan-monopoly/",["twrich_"]],["數織","g-nonogram.txt","nonogram/",["nonogram:"]],["曙光戰棋","g-tactics.txt","dawn-tactics/",["dawn-tactics"]]];
const fr=$("gf"),bar=$("gb");let turn=0,now="";
const pass=new Map(); // 通行碼 → 遊戲；每次開啟都換新的
const clear=()=>{turn++;now="";fr.removeAttribute("src");fr.removeAttribute("sandbox");fr.removeAttribute("allow");fr.style.background=""};

// 遊戲以後若用了新的存檔名稱，就放在「game:資料夾:」底下，不會跟其他資料撞名
const box=g=>"game:"+g.dir;
const keyOf=(g,k)=>g.pre.some(p=>k.startsWith(p))?k:box(g)+k;
function read(g){const o={};try{for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);
 if(g.pre.some(p=>k.startsWith(p)))o[k]=localStorage.getItem(k);else if(k.startsWith(box(g)))o[k.slice(box(g).length)]=localStorage.getItem(k)}}catch(e){}return o}
addEventListener("message",e=>{const m=e.data;if(!m||typeof m!=="object"||typeof m.pass!=="string")return;const g=pass.get(m.pass);if(!g)return;
 if(m.menu){if(m.pass===now){tab("h");tab("g")}return}
 if(typeof m.k!=="string"||!m.k||m.k.length>200)return;const k=keyOf(g,m.k);
 try{if(m.v===null){localStorage.removeItem(k);return}
  if(typeof m.v!=="string")return;const all=read(g);all[m.k]=m.v;let n=0;for(const x in all)n+=x.length+all[x].length;
  if(n<=MAX)localStorage.setItem(k,m.v)}catch(x){}});

// 這段會放進遊戲頁面最前面，代替瀏覽器的存檔功能
function inside(pass,data,MAX){
 const send=m=>parent.postMessage({pass,...m},"*");
 const make=(init,out)=>{const m=new Map(Object.entries(init));return{get length(){return m.size},key:i=>[...m.keys()][i]??null,getItem:k=>m.get(String(k))??null,
  setItem(k,v){k=String(k);v=String(v);let n=k.length+v.length;for(const [a,b] of m)if(a!==k)n+=a.length+b.length;if(n>MAX)throw new DOMException("存檔太大","QuotaExceededError");m.set(k,v);if(out)send({k,v})},
  removeItem(k){k=String(k);if(m.delete(k)&&out)send({k,v:null})},clear(){for(const k of [...m.keys()])this.removeItem(k)}}};
 Object.defineProperty(window,"localStorage",{value:make(data,true),configurable:true});
 Object.defineProperty(window,"sessionStorage",{value:make({},false),configurable:true});
 window.alert=t=>{const d=document.createElement("div");d.textContent=t;d.style.cssText="position:fixed;left:50%;top:40%;transform:translate(-50%,-50%);z-index:2147483647;max-width:80vw;padding:14px 18px;border-radius:12px;background:#222;color:#fff;font:16px sans-serif";document.body.append(d);setTimeout(()=>d.remove(),2500)};
 const stop=e=>{if(!e.target.closest?.("input,select,textarea"))e.preventDefault()};for(const t of ["selectstart","contextmenu","dblclick"])document.addEventListener(t,stop);
 addEventListener("DOMContentLoaded",()=>{const c=document.createElement("style");c.textContent="*{-webkit-user-select:none!important;user-select:none!important;-webkit-touch-callout:none!important;-webkit-tap-highlight-color:transparent}input,textarea{-webkit-user-select:text!important;user-select:text!important}";document.head.append(c);
  // 「← 選單」改回忘憂園的遊戲選單
  for(const a of document.querySelectorAll('a[href="../"]'))a.addEventListener("click",e=>{if(e.defaultPrevented)return;e.preventDefault();send({menu:1})})});
}

async function get(url){
 const c=new AbortController(),t=setTimeout(()=>c.abort(),8000);
 try{const r=await fetch(url,{cache:"no-cache",signal:c.signal});if(!r.ok)throw 0;const h=await r.text();if(!/<head[^>]*>/i.test(h)||!/<\/html>\s*$/i.test(h))throw 0;return h}
 finally{clearTimeout(t)}
}
const note=t=>'<!DOCTYPE html><body style="margin:0;background:#bfe2f7;color:#12385c"><p style="font:16px sans-serif;text-align:center;margin:0;padding-top:40vh">'+t+"</p>";
// 載入中的字畫在框的背景上：框只換一次頁面，避免連換兩次卡住
const WAIT='#bfe2f7 center/240px 60px no-repeat url("data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="240" height="60"><text x="120" y="36" text-anchor="middle" font-family="sans-serif" font-size="16" fill="#12385c">載入最新版…</text></svg>')+'")';
async function open(file,dir,pre){
 const me=turn;fr.hidden=false;
 if(!dir){fr.removeAttribute("srcdoc");fr.src=file;return}
 fr.setAttribute("sandbox","allow-scripts");fr.setAttribute("allow","clipboard-write");fr.style.background=WAIT;
 let h;try{h=await get(SITE+dir)}catch(e){if(me!==turn)return;try{if(!file)throw 0;h=await get(file)}catch(x){if(me===turn)fr.srcdoc=note("遊戲載入失敗，請確認網路後再試一次");return}}
 if(me!==turn)return;
 const g={dir,pre},id=[...crypto.getRandomValues(new Uint8Array(16))].map(b=>b.toString(16).padStart(2,"0")).join("");pass.set(id,g);now=id;
 const js=v=>JSON.stringify(v).replace(/</g,"\\u003c");
 fr.srcdoc=h.replace(/<head[^>]*>/i,m=>m+'<base href="'+SITE+dir+'"><script>('+inside+")("+js(id)+","+js(read(g))+","+MAX+")</"+"script>");
}
// 換遊戲前先收掉上一款與沙箱設定（要比按鈕自己的動作早）
bar.addEventListener("click",e=>{if(e.target.closest("button"))clear()},true);
const add=(name,file,dir,pre)=>{const b=el("button",name);b.onclick=()=>{for(const x of bar.querySelectorAll("button"))x.setAttribute("aria-pressed",x===b);open(file,dir,pre)};bar.append(b);return b};
for(const g of LIST)add(...g);
// 選單分兩區：能連線的放前面，其餘（含朋友之後上架的新遊戲）都算單機
{const ONLINE=["五子棋","象棋大小盤","跳棋","方塊對戰","佔地為王","劃線攻塔"],css=el("style","#gb b{flex-basis:100%;font-size:15px}#gb b+button~b{margin-top:10px}");document.head.append(css);
const on=[...bar.children].filter(b=>ONLINE.includes(b.textContent));bar.prepend(el("b","可以連線"),...on,el("b","單機"))}

// 朋友上架新遊戲：讀他網站首頁的遊戲連結，選單自動多出來。只收 games/ 底下的資料夾，名稱只當純文字
const SAVED="friend-games",more=new Map();let asked=0; // more：資料夾 → 按鈕
const taken=new Set([...bar.querySelectorAll("button")].map(b=>b.textContent)),known=new Set(LIST.map(g=>g[2]).filter(Boolean));
const valid=l=>{const o=[],seen=new Set();for(const g of Array.isArray(l)?l:[]){if(!Array.isArray(g))continue;const [name,dir]=g;
 if(typeof name!=="string"||typeof dir!=="string"||!/^[\w.%~-]{1,120}\/$/.test(dir)||/^\.+\/$/.test(dir)||known.has(dir)||seen.has(dir))continue;
 const n=name.replace(/[\p{C}\s]+/gu," ").trim().slice(0,16);if(!n)continue;seen.add(dir);o.push([n,dir]);if(o.length>=30)break}return o};
function show(l){const keep=new Set(l.map(g=>g[1]));for(const [dir,b] of more)if(!keep.has(dir)){b.remove();more.delete(dir)}
 for(const [name,dir] of l){const n=taken.has(name)?name+"（朋友版）":name,b=more.get(dir);if(b){if(b.textContent!==n)b.textContent=n}else more.set(dir,add(n,"",dir,[]))}}
async function look(){
 if(Date.now()-asked<60000)return;asked=Date.now();
 try{const d=new DOMParser().parseFromString(await get(SITE),"text/html"),all=[];
  for(const a of d.querySelectorAll("a[href]")){let u;try{u=new URL(a.getAttribute("href"),SITE)}catch(e){continue}
   if(!(u.origin+u.pathname).startsWith(SITE))continue;const dir=(u.origin+u.pathname).slice(SITE.length).replace(/^([^/]+)\/index\.html$/,"$1/");
   all.push([(a.querySelector(".name")||a).textContent,dir])}
  // 一款認得的都沒有，代表首頁改版或讀錯了，先保留原本的選單
  if(!all.some(g=>known.has(g[1])))return;
  const l=valid(all);show(l);try{localStorage.setItem(SAVED,JSON.stringify(l))}catch(e){}
 }catch(e){asked=0}
}
try{show(valid(JSON.parse(localStorage.getItem(SAVED))))}catch(e){}
look();new MutationObserver(()=>{if(!$("g").hidden)look()}).observe($("g"),{attributes:true,attributeFilter:["hidden"]});
new MutationObserver(()=>{if(fr.hidden)clear()}).observe(fr,{attributes:true,attributeFilter:["hidden"]});
})();
