// 不忘島：行程、待辦、備忘錄。只存在這支手機；上鎖後整份內容都用密碼加密，密碼不會存下來
(()=>{
const box=document.getElementById("d");if(!box||!window.bk)return;
const KEY=window.bk.KEY+"-plan",IDLE=180000,AHEAD=90;
const css=document.createElement("style");css.textContent=`
#d{--nv:#17397c;padding-bottom:72px}
#d [hidden]{display:none!important}
#d .ptop{display:flex;gap:6px;margin:0 0 12px}
#d .ptop button{flex:1;min-width:0;min-height:44px;padding:0;border:2px solid transparent;border-radius:99px;background:#fbfdff;color:var(--nv);font-size:16px;white-space:nowrap}
#d .ptop button[aria-pressed=true]{background:var(--nv);color:#fff}
#d .ptop .lk{flex:none;width:48px;display:grid;place-items:center}
#d svg,#pform svg{background:none;border:0;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
#d .lk svg{width:22px;height:22px}
#d .day{margin:2px 2px 10px;color:var(--nv);font-size:22px;line-height:1.3}
#d .cd{background:#fbfdff;border-radius:18px;padding:12px 14px;margin:0 0 12px;box-shadow:0 3px 0 #a9cfe8}
#d h3{margin:0 0 4px;font-size:17px;font-weight:400;color:var(--nv)}
#d .no{margin:4px 0;color:var(--mut);font-size:15px}
#d .ev{display:flex;align-items:center;gap:10px;border-top:1px solid #dbe8f2}#d h3+.ev{border-top:0}
#d .ev>.tx{flex:1;min-width:0;min-height:50px;padding:8px 0;border:0;border-radius:0;background:none;text-align:left;line-height:1.35;overflow-wrap:anywhere}
#d .ev small{display:block;font-size:13px}
#d .ev .hr{flex:none;width:48px;color:var(--nv);font-variant-numeric:tabular-nums;font-size:15px}
#d .ev .hr.al{color:var(--mut);font-size:14px}
#d .ck{flex:none;width:44px;height:44px;margin-left:-6px;padding:0;border:0;background:none;display:grid;place-items:center}
#d .ck i{width:26px;height:26px;border:2px solid #7d9bb5;border-radius:9px;display:grid;place-items:center;background:#fff;color:#fff}
#d .ck svg{width:18px;height:18px;stroke-width:3.4}
#d .ck[aria-checked=true] i{background:#2f7a4c;border-color:#2f7a4c}
#d .dn .tx{color:var(--mut);text-decoration:line-through}
#d .late{background:#fff3cf;box-shadow:0 3px 0 #e6d08f}#d .late .ev{border-color:#ecd9a0}#d .late .ck i{border-color:#a48a3c}#d .late small,#d .late .no{color:#6b5412}
#d .ch{display:grid;grid-template-columns:44px 1fr auto 44px;gap:6px;align-items:center;margin-bottom:6px}
#d .ch b{font-weight:400;font-size:clamp(16px,5vw,20px);white-space:nowrap;color:var(--nv);text-align:center}
#d .ch button{min-height:44px;padding:0 12px;border-radius:99px;border-color:#a9cfe8;color:var(--nv)}#d .ch .ar{padding:0;display:grid;place-items:center}#d .ch .ar svg{width:20px;height:20px;stroke-width:2.6}
#d .cg{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:2px;text-align:center}
#d .cg span{font-size:13px;color:var(--mut);padding:2px 0}#d .cg .hd{color:#b4322a}
#d .cg button{position:relative;height:46px;padding:0 0 10px;border:2px solid transparent;border-radius:12px;background:none;font-size:17px;line-height:1;font-variant-numeric:tabular-nums}
#d .cg .td{background:#fdeebd}#d .cg .on{background:var(--nv);color:#fff}
#d .cg .pp{border:2px dashed #d9748a}#d .cg .pd{background:#f9ccd6}#d .cg .pd.td{border-color:#e0b04a}#d .cg .on,#d .cg .on.pd{background:var(--nv);color:#fff}#d .cg .on.pd{border-color:#f09bb0}
#d .lg .pd,#d .lg .pp{width:14px!important;height:12px!important;border-radius:4px!important;vertical-align:-1px;background:#f9ccd6!important}#d .lg .pp{background:none!important;border:2px dashed #d9748a}
#d .pc .big{margin:2px 0;font-size:18px;color:var(--ink)}#d .pc .bs{display:flex;gap:8px;margin-top:10px}#d .pc .bs button{flex:1;min-width:0;min-height:46px;padding:0 8px;border-radius:12px;color:var(--nv);border-color:#a9cfe8;background:#fff}#d .pc .bs .go{background:#b83a58;border-color:#b83a58;color:#fff}
#d .pon{display:block;min-height:44px;margin:0 auto 4px;padding:0 16px;border:0;background:none;color:#1f4f9e;font-size:15px;text-decoration:underline}
#d .cg u{position:absolute;left:0;right:0;bottom:6px;display:flex;justify-content:center;gap:3px;text-decoration:none}
#d .cg s{width:6px;height:6px;border-radius:50%;background:#2f7fc4}#d .cg .todo{background:#2f9a5a}#d .cg .auto{background:#d98a1e}#d .cg .on s{box-shadow:0 0 0 1px #fff}
#d .lg{display:flex;flex-wrap:wrap;justify-content:center;gap:4px 14px;margin:8px 0 0;font-size:13px;color:var(--mut)}#d .lg s{display:inline-block;width:8px;height:8px;border-radius:50%;margin-right:5px;background:#2f7fc4}#d .lg .todo{background:#2f9a5a}#d .lg .auto{background:#d98a1e}
#d .qt{position:relative;background:#fff6dc;border-radius:18px;padding:16px 16px 12px;margin:0 0 12px;box-shadow:0 3px 0 #e9d6a2;color:#4a3a1c}#d .qt .say{margin:0;font-size:19px;line-height:1.6;text-align:center}#d .qt .say span{display:inline-block}
#d .qt .fs{display:flex;justify-content:center;gap:4px;margin-top:2px}#d .qt hr{border:0;border-top:1px dashed #d9c48c;margin:12px 0 8px}#d .qt .as{margin:0;text-align:center;font-size:14px;color:#6b5412}
.face{flex:1;max-width:64px;min-width:0;min-height:60px;padding:4px 0;border:2px solid transparent!important;border-radius:14px;background:none!important;color:#5a4620!important;font-size:12px;display:grid;justify-items:center;gap:2px;white-space:nowrap}.face[aria-pressed=true]{border-color:#17397c!important;background:#fff!important}
#d .fi,#pform .fi{width:42px;height:42px;flex:none;stroke-width:2.2}
#d .mo{display:flex;align-items:center;gap:10px;width:100%;min-height:50px;padding:4px 0;border:0;border-radius:0;background:none;color:inherit;text-align:left;font-size:16px;line-height:1.4}#d .mo span{min-width:0;overflow-wrap:anywhere}#d .mo small{display:block;font-size:13px;color:var(--mut)}#d .cd .mo{border-top:1px solid #dbe8f2;color:var(--ink)}
#d .fd{width:100%;min-height:46px;border-radius:99px;padding:0 18px;margin-bottom:12px;border:2px solid #a9cfe8;font-size:16px}
#d .ms{columns:2;column-gap:10px}
#d .mm{break-inside:avoid;margin:0 0 10px;border-radius:4px 4px 16px 4px;box-shadow:0 3px 6px #2b5a8033;position:relative;color:#3b3322;overflow:hidden}
#d .mm .tx{display:block;width:100%;min-height:64px;padding:12px 12px 12px;border:0;border-radius:0;background:none;color:inherit;text-align:left;font-size:15px;line-height:1.5;white-space:pre-wrap;overflow-wrap:anywhere}
#d .mm .tx b{display:block;font-size:17px;line-height:1.35}#d .mm.pn .tx{padding-right:30px}
#d .mm .pi{position:absolute;right:8px;top:9px;width:20px;height:20px;color:#a62a23;pointer-events:none}
#d .mm .ck{width:auto;height:auto;min-height:40px;margin:0;padding:2px 12px;display:flex;align-items:center;gap:8px;text-align:left;width:100%;color:inherit;font-size:15px;line-height:1.35}#d .mm .ck i{flex:none;width:22px;height:22px;border-radius:7px;border-color:#8b7d5c}#d .mm .ck svg{width:15px;height:15px}#d .mm .ck span{min-width:0;overflow-wrap:anywhere}#d .mm .ck[aria-checked=true] span{text-decoration:line-through;opacity:.65}#d .mm .ls{padding-bottom:8px}#d .mm .ls+.x{height:0}
#d .c0{background:#fff0a8}#d .c1{background:#ffd3dc}#d .c2{background:#cdeefb}#d .c3{background:#d6f2c4}#d .c4{background:#e6dcfa}#d .c5{background:#fffdf6}
#d .ft{margin:4px 6px;text-align:center;color:var(--mut);font-size:13px;line-height:1.5}
#padd{position:fixed;right:max(16px,calc(50% - 304px));bottom:calc(var(--ph,80px) + 14px);z-index:4;width:62px;height:62px;padding:0;border:3px solid #f3c95c;border-radius:50%;background:#c43a2f;color:#fff;box-shadow:0 5px 14px #0005;display:grid;place-items:center}#padd[hidden]{display:none}
#padd svg{width:28px;height:28px;background:none;border:0;stroke:currentColor;stroke-width:3;stroke-linecap:round}
#d .lock{text-align:center;padding:26px 20px}#d .lock>svg{width:52px;height:52px;color:var(--nv)}#d .lock h3{font-size:22px;margin:6px 0}#d .lock input{width:100%;max-width:280px;min-height:48px;font-size:18px;text-align:center;border-radius:12px}#d .lock .go{display:block;width:100%;max-width:280px;min-height:48px;margin:10px auto 0;border-radius:12px}
#d .err,#pform .err{color:#a62a23;min-height:1.5em;margin:6px 0 0}
#pform{width:100%;max-width:none;height:100%;max-height:none;margin:0;border:0;padding:0;background:none;color:var(--ink)}#pform::backdrop{background:#0b1f3f99}
#pform form{position:absolute;left:0;right:0;bottom:0;margin:0 auto;max-width:560px;max-height:calc(100% - env(safe-area-inset-top,0px) - 12px);overflow:auto;overscroll-behavior:contain;background:#f4f9fd;border-radius:22px 22px 0 0;padding:16px 16px calc(16px + env(safe-area-inset-bottom,0px))}
#pform [hidden]{display:none!important}#pform h2{margin:0 0 10px;font-size:20px;font-weight:400;color:#17397c}
#pform .sg{display:flex;gap:6px;margin-bottom:12px}#pform .sg button{flex:1;min-height:44px;padding:0;border-radius:99px;color:#17397c}#pform .sg button[aria-pressed=true]{background:#17397c;border-color:#17397c;color:#fff}
#pform label{display:block;font-size:14px;color:var(--mut);margin-bottom:10px;min-width:0}#pform input:not([type=checkbox]),#pform select,#pform textarea{display:block;width:100%;min-height:46px;margin-top:3px;font:inherit;font-size:17px;color:var(--ink);background:#fff;border:1px solid var(--line);border-radius:10px;padding:8px 10px;-webkit-appearance:none;appearance:none}#pform textarea{min-height:130px;line-height:1.5;resize:vertical}
#pform .tw{display:grid;grid-template-columns:1fr 1fr;gap:10px}
#pform .sw{display:flex;align-items:center;gap:10px;min-height:44px;font-size:16px;color:var(--ink);margin:0}#pform .sw input{width:24px;height:24px;margin:0;flex:none;accent-color:#17397c}
#pform .co{display:flex;gap:8px;margin:2px 0 8px}#pform .co button{width:44px;height:44px;padding:0;border-radius:50%;border:2px solid #b9c9d6}#pform .co button[aria-pressed=true]{border:4px solid #17397c}
#pform .ru{background:#e6f0f8;border-radius:14px;padding:12px;margin-bottom:10px}#pform .ru .iv{display:flex;align-items:center;gap:8px;margin-bottom:10px;font-size:16px}#pform .ru .iv select{width:auto;flex:1;min-width:0;margin:0}#pform .ru .hd2{font-size:14px;color:var(--mut);margin:0 0 6px}
#pform .cs{display:grid;gap:5px;margin-bottom:10px}#pform .cs button{min-width:0;min-height:42px;padding:0;border-radius:11px;background:#fff;color:#17397c;font-size:15px;white-space:nowrap}#pform .cs button[aria-pressed=true]{background:#17397c;border-color:#17397c;color:#fff}
#pform .ru .pv{margin:0;color:#17397c;font-size:15px}
#d .lock .fg{margin-top:14px;min-height:44px;border:0;background:none;color:#1f4f9e;text-decoration:underline;font-size:15px}
#pform .en{display:flex;gap:10px;margin-top:10px}#pform .en button{flex:1;min-height:48px;border-radius:12px}#pform .en .rm{flex:none;padding:0 14px;color:#a62a23;border-color:#a62a23;background:#fff}
#pform p{margin:0 0 10px;font-size:15px;line-height:1.6}#pform .wn{background:#fff3cf;color:#4d3900;border-radius:12px;padding:10px 12px}
#view #pcount{pointer-events:auto;display:block;margin-top:4px;min-height:36px;padding:4px 12px;border:1.5px solid #c99a3c;border-radius:99px;background:#fffaecdd;color:#7a3b1d;font-size:14px;text-shadow:none}#view #pcount[hidden]{display:none}#view.intro #pcount{visibility:hidden}`;
document.head.append(css);
const mk=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!==undefined&&x!=="")e.textContent=x;if(t==="button")e.type="button";return e};
const IC={lock:'<rect x="5" y="11" width="14" height="10" rx="2.5"/><path d="M8 11V7.5a4 4 0 0 1 8 0V11M12 15v2"/>',open:'<rect x="5" y="11" width="14" height="10" rx="2.5"/><path d="M8 11V7.5a4 4 0 0 1 7.6-1.8M12 15v2"/>',ok:'<path d="M5 12.5l4.5 4.5L19 7.5"/>',l:'<path d="M15 5l-7 7 7 7"/>',r:'<path d="M9 5l7 7-7 7"/>',add:'<path d="M12 5v14M5 12h14"/>',pin:'<path d="M9 4h6l-1 6 3 3H7l3-3zM12 13v7"/>'};
const ic=(n,c)=>{const s=document.createElementNS("http://www.w3.org/2000/svg","svg");s.setAttribute("viewBox","0 0 24 24");s.setAttribute("aria-hidden","true");if(c)s.setAttribute("class",c);s.innerHTML=IC[n];return s};
const iso=t=>t.getFullYear()+"-"+p2(t.getMonth()+1)+"-"+p2(t.getDate()),at=d=>new Date(d+"T12:00"),shift=(d,n)=>{const t=at(d);t.setDate(t.getDate()+n);return iso(t)};
// 忘憂園一直開著跨過半夜時，這裡自己重新看日期
const today_=()=>iso(new Date());
const WK="日一二三四五六",nice=d=>{const t=at(d);return`${t.getMonth()+1} 月 ${t.getDate()} 日（${WK[t.getDay()]}）`};
const isDay=d=>typeof d==="string"&&/^\d{4}-\d\d-\d\d$/.test(d)&&iso(at(d))===d;

// ── 存檔 ── {v:1,data} 沒上鎖；{v:1,salt,iv,data,n} 上鎖，n 只有「哪天幾件」給首頁用
let list=[],state="open",key=null,salt=null,bad=false,saving=Promise.resolve(),broken=false; // state: open / locked
const b64=b=>{let s="";for(const x of new Uint8Array(b))s+=String.fromCharCode(x);return btoa(s)},un=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
const get=()=>{let r=null;try{r=localStorage.getItem(KEY);return JSON.parse(r)}catch(e){broken=true;try{if(r)localStorage.setItem(KEY+"-bad",r)}catch(x){}return null}}; // 讀不出來的那份另外留著
const derive=async(pw,s)=>crypto.subtle.deriveKey({name:"PBKDF2",hash:"SHA-256",salt:s,iterations:310000},await crypto.subtle.importKey("raw",new TextEncoder().encode(pw.normalize("NFKC")),"PBKDF2",false,["deriveKey"]),{name:"AES-GCM",length:256},false,["encrypt","decrypt"]);
const SPAN=365; // 一個行程最多跨幾天
// 只收認得的欄位，壞掉的一筆不會拖垮整頁
function clean(l){return(Array.isArray(l)?l:[]).filter(x=>x&&typeof x.id==="string"&&(x.k==="h"?isDay(x.d)&&Number.isInteger(x.f)&&x.f>=0&&x.f<5&&(x.x===undefined||typeof x.x==="string"):x.k==="c"||x.k==="m"?x.k==="c"||(isDay(x.d)&&(!x.e||(isDay(x.e)&&x.e>=x.d))):x.k==="n"?typeof x.x==="string"&&typeof x.t==="string":(x.k==="e"||x.k==="t")&&typeof x.t==="string"&&isDay(x.d))).map(x=>{if(x.y!==undefined||x.z!==undefined){const{y,z,...o}=x;x=o;if(o.k==="e"){if(Number.isInteger(y)&&y>0&&y<=SPAN)x.y=y;if(/^([01]\d|2[0-3]):[0-5]\d$/.test(z))x.z=z}}if(x.r!=="c"&&!x.q)return x;const{q,...o}=x;if(x.r!=="c")return o;const g=rule(q);return g?{...o,r:"c",q:g}:{...o,r:""}})}
// 自訂重複 q：n 每幾個、f 單位（d 天 w 週 m 月 y 年）、w 星期幾、o 第幾個（-1 最後）、b 月份用 w 星期或 d 幾號、a 幾號
function rule(q){if(!q||typeof q!=="object")return null;const nums=(l,ok)=>[...new Set((Array.isArray(l)?l:[]).filter(v=>Number.isInteger(v)&&ok(v)))].sort((a,b)=>a-b);
 const g={n:Number.isInteger(q.n)&&q.n>=1&&q.n<=12?q.n:1,f:"dwmy".includes(q.f)&&q.f?q.f:"m",b:q.b==="d"?"d":"w",w:nums(q.w,v=>v>=0&&v<=6),o:nums(q.o,v=>v===-1||(v>=1&&v<=4)),a:nums(q.a,v=>v>=1&&v<=31)};
 return(g.f==="w"&&!g.w.length)||(g.f==="m"&&(g.b==="d"?!g.a.length:!g.w.length||!g.o.length))?null:g}
function fits(q,s,d){const a=at(s),b=at(d),n=q.n,day=b.getDate(),end=dim(b.getFullYear(),b.getMonth()),mon=(b.getFullYear()-a.getFullYear())*12+b.getMonth()-a.getMonth(),gap=Math.round((b-a)/864e5);
 if(q.f==="d")return gap%n===0;if(q.f==="w")return q.w.includes(b.getDay())&&Math.round((gap+a.getDay()-b.getDay())/7)%n===0;
 if(q.f==="y")return mon%12===0&&mon/12%n===0&&Math.min(a.getDate(),end)===day;
 if(mon%n)return false;if(q.b==="d")return q.a.some(v=>Math.min(v,end)===day);
 return q.w.includes(b.getDay())&&(q.o.includes(Math.ceil(day/7))||(q.o.includes(-1)&&day+7>end))}
const NTH={1:"第一個",2:"第二個",3:"第三個",4:"第四個","-1":"最後一個"},last1=l=>[...l].sort((a,b)=>(a<0)-(b<0)||a-b);
function say(x){if(x.r!=="c")return{d:"每天",w:"每週",m:"每月",y:"每年"}[x.r]||"";const q=x.q,n=q.n,w=()=>"週"+q.w.map(i=>WK[i]).join("、");
 if(q.f==="d")return n>1?`每 ${n} 天`:"每天";if(q.f==="w")return(n>1?`每 ${n} 週的`:"每")+w();if(q.f==="y")return n>1?`每 ${n} 年`:"每年";
 return(n>1?`每 ${n} 個月的`:"每月")+(q.b==="d"?" "+q.a.join("、")+" 號":last1(q.o).map(v=>NTH[v]).join("、")+w())}
const coming=(x,from,many)=>{const o=[];for(let i=0,d=from<x.d?x.d:from;i<14000&&o.length<many&&!(x.u&&d>x.u);i++,d=shift(d,1))if(hits(x,d))o.push(d);return o};
const counts=()=>{const o={},d0=today_();for(let i=0;i<AHEAD;i++){const d=shift(d0,i),n=mine(d).filter(x=>!x.done).length;if(n)o[d]=n}// t：之後才到期的待辦，過了那天沒做也要算
 const t={};for(const x of list)if(x.k==="t"&&!x.r&&x.d>=d0&&!isDone(x,x.d))t[x.d]=(t[x.d]||0)+1;return{o,t,late:late().length,a:rings().map(r=>[r.at,r.l.length])}};
// ── 手機通知 ── 每一筆的 al：數字是幾分鐘前（最多 30 天）、am 當天早上八點、day 前一天晚上九點
const LEAD=43200,lead=a=>/^\d{1,5}$/.test(a)&&+a<=LEAD?+a:-1;
const early=(x,d)=>{if(x.al==="day")return+new Date(shift(d,-1)+"T21:00");if(!x.h)return x.al==="am"?+new Date(d+"T08:00"):0;return lead(x.al)<0?0:+new Date(d+"T"+x.h)-x.al*6e4};
function rings(){const m=new Map(),now_=Date.now(),d0=today_(),put=(t,o)=>{if(t>now_-36e5)m.set(t,[...(m.get(t)||[]),o])};
 for(const x of list){if((x.k!=="e"&&x.k!=="t")||!x.al)continue;
  const l=[];if(!x.r)l.push(x.d);else{for(let i=0;i<=120&&l.length<60;i++){const d=shift(d0,i);if(hits(x,d))l.push(d)}if(!l.length)l.push(...coming(x,d0,1))}
  for(const d of l)if(!(x.k==="t"&&isDone(x,d)))put(early(x,d),{x,d})}
 const c=cyc();if(c&&c.on&&c.al){const g=pace();if(g.gap)put(+new Date(shift(g.last.d,g.gap-2)+"T21:00"),null)}
 return[...m].sort((a,b)=>a[0]-b[0]).slice(0,60).map(([at,l])=>({at,l}))}
// 交給通知用。有設密碼就只說幾件，不寫名稱，因為通知的字是另外存的、沒有加密
function alarms(){const T=(at,title,body)=>({at,id:"plan-"+Math.round(at/6e4),title,body,go:"d"}),hide=(at,n)=>T(at,"不忘島有 "+n+" 件行程","打開不忘島看看。");
 if(state==="locked"){const o=get(),a=o&&o.n&&o.n.a;return(Array.isArray(a)?a:[]).map(([t,n])=>hide(t,n))}
 const line=({x,d})=>x.y?spanText(x,d):nice(d)+(x.h?" "+x.h:"")+(x.z?" 到 "+x.z:"");
 return rings().map(({at:t,l})=>{if(key)return hide(t,l.length);const r=l.filter(Boolean);if(!r.length)return T(t,"不忘島提醒","過兩天的事，可以先準備了。");
  return r.length<2?T(t,r[0].x.t,line(r[0])+(r[0].x.n?"・"+r[0].x.n:"")):T(t,r.length+" 件事要提醒你",r.map(o=>o.x.t+"，"+line(o)).join("\n"))})}
// ── 月經紀錄 ── 設定 {k:"c",on,al}；每一次 {k:"m",d 開始,e 結束,w 量,s 不舒服,n 備註}
const cyc=()=>list.find(x=>x.k==="c"),runs=()=>list.filter(x=>x.k==="m").sort((a,b)=>a.d<b.d?-1:1),gapD=(a,b)=>Math.round((at(b)-at(a))/864e5),md=d=>{const t=at(d);return t.getMonth()+1+"/"+t.getDate()};
const until_=x=>x.e||[today_(),shift(x.d,9)].sort()[0]; // 還沒記結束的，最多先塗十天
// 最近六次間隔平均；間隔不到 15 天或超過 60 天，多半是漏記，不列入
function pace(){const l=runs(),mean=a=>Math.round(a.reduce((x,y)=>x+y,0)/a.length),g=l.slice(1).map((x,i)=>gapD(l[i].d,x.d)).filter(n=>n>=15&&n<=60).slice(-6),w=l.filter(x=>x.e).map(x=>gapD(x.d,x.e)+1).slice(-6);return{l,last:l.at(-1),gap:g.length?mean(g):0,len:w.length?mean(w):5}}
function tint(){const rec=new Set(),pre=new Set(),c=cyc();if(!c||!c.on)return{rec,pre};const g=pace(),t=today_();
 for(const x of g.l)for(let d=x.d,z=until_(x);d<=z;d=shift(d,1))rec.add(d);
 if(g.gap)for(let i=1;i<=3;i++)for(let j=0;j<g.len;j++){const d=shift(g.last.d,g.gap*i+j);if(d>=t&&!rec.has(d))pre.add(d)}return{rec,pre}}
function flowCard(){const c=cyc();if(!c||!c.on){const b=mk("button","pon",runs().length?"重新打開月經紀錄":"開啟月經紀錄");b.onclick=flowSet;return b}
 const w=mk("div","cd pc"),g=pace(),t=today_(),bs=mk("div","bs"),btn=(s,f,go)=>{const b=mk("button",go?"go":"",s);b.onclick=f;bs.append(b)};w.append(mk("h3","","月經紀錄"));
 if(!g.last)w.append(mk("p","no","在月曆點來的那一天，再按下面的按鈕。記滿兩次就會開始預估。"));
 else if(!g.gap)w.append(mk("p","big","上次 "+md(g.last.d)+" 來"),mk("p","no","再記一次，就能預估下次的日子。"));
 else{const n=shift(g.last.d,g.gap),k=gapD(t,n);w.append(mk("p","big",k>0?`下次大約 ${md(n)}，還有 ${k} 天`:k===0?"預估是今天":`比預估的 ${md(n)} 晚了 ${-k} 天`),mk("p","no",`平均 ${g.gap} 天一次，每次約 ${g.len} 天。日期只是估計，不能拿來避孕。`))}
 const on=g.l.find(x=>sel>=x.d&&sel<=until_(x)),op=g.last&&!g.last.e?g.last:null;
 if(op&&sel>=op.d&&sel<=t)btn(md(sel)+" 結束",()=>change(op.id,x=>({...x,e:sel})),1);
 if(on)btn("修改這次",()=>flow(on));else if(sel<=t&&!(op&&sel>op.d&&gapD(op.d,sel)<10))btn(md(sel)+" 來了",()=>{const near=g.l.find(x=>Math.abs(gapD(x.d,sel))<10);if(near)return flow(near,sel);list=[...list,{id:uid(),k:"m",d:sel,e:""}];persist()},1);
 btn("紀錄和設定",flowSet);w.append(bs);return w}
function pick1(cols,l,get_,set_){const g=mk("div","cs");g.style.gridTemplateColumns=`repeat(${cols},minmax(0,1fr))`;const paint=()=>[...g.children].forEach((b,i)=>b.setAttribute("aria-pressed",get_(l[i])));for(const t of l){const b=mk("button","",t);b.onclick=()=>{set_(t);paint()};g.append(b)}paint();return g}
function flow(x,day){const a=inp("date",day&&day<x.d?day:x.d),z=inp("date",day&&day>x.d?day:x.e),note=inp("text",x.n),err=mk("p","err"),en=mk("div","en"),rm=mk("button","rm","刪除"),no=mk("button","","取消"),yes=mk("button","go","儲存");let w=x.w||"",s=new Set(x.s||[]);note.maxLength=200;yes.type="submit";err.setAttribute("role","alert");
 const[d,f]=sheet("修改這次紀錄",()=>{const say=(t,e)=>{err.textContent=t;e.focus()},t=today_();if(!isDay(a.value)||a.value>t)return say("來的日期要選今天或之前。",a);if(z.value&&(!isDay(z.value)||z.value<a.value||z.value>t))return say("結束日期要在來的日期之後，最晚到今天。",z);if(z.value&&gapD(a.value,z.value)>30)return say("這次超過 30 天，日期可能選錯了。",z);
  if(runs().some(y=>y.id!==x.id&&a.value<=until_(y)&&(z.value||a.value)>=y.d))return say("跟另一次紀錄的日子重疊了。",a);d.close();change(x.id,y=>({...y,d:a.value,e:z.value,w,s:[...s],n:note.value.trim()}))});
 const tw=mk("div","tw"),ru=mk("div","ru");tw.append(field("哪天來",a),field("哪天結束（還沒可不填）",z));ru.append(mk("p","hd2","量（可不選）"),pick1(3,["少","普通","多"],t=>w===t,t=>w=w===t?"":t),mk("p","hd2","不舒服（可以多選）"),pick1(3,["肚子痛","頭痛","腰痠","疲倦","心情差","其他"],t=>s.has(t),t=>s.has(t)?s.delete(t):s.add(t)));
 rm.onclick=()=>{if(rm.textContent==="刪除"){rm.textContent="確定刪除";return}list=list.filter(y=>y.id!==x.id);d.close();persist()};no.onclick=()=>d.close();en.append(rm,no,yes);f.append(tw,ru,field("備註（可不填）",note),err,en)}
function flowSet(){const c=cyc(),on=!!(c&&c.on),[d,f]=sheet("月經紀錄",()=>{}),al=inp("checkbox"),w=mk("label","sw"),en=mk("div","en"),no=mk("button","",on?"關閉這個功能":"取消"),yes=mk("button","go",on?"完成":"開啟");al.checked=c?!!c.al:true;w.append(al,"預估日前兩天晚上九點通知我");
 const put=o=>{list=[...list.filter(x=>x.k!=="c"),{id:c?c.id:uid(),k:"c",on:true,al:al.checked,...o}];d.close();persist()};
 if(!on)f.append(mk("p","","打開後，行事曆會用粉色標出來的日子，用虛線標出預估的日子。"),mk("p","","紀錄只存在這支手機。想更隱密，可以按右上角的鎖頭上鎖。"));
 if(window.notifySync)f.append(w,mk("p","","通知上不會出現「月經」兩個字。"+(window.notifyOn&&!window.notifyOn()?"手機通知還沒開，要先到「百萬富翁 → 設定」開啟。":"")));
 if(on){const l=runs(),g=mk("div","cs");l.forEach((x,i)=>{const b=mk("button","",`${x.d.slice(0,4)}/${md(x.d)}${x.e?" 到 "+md(x.e)+"，"+(gapD(x.d,x.e)+1)+" 天":"，還沒記結束"}${i?"，隔 "+gapD(l[i-1].d,x.d)+" 天":""}`);b.onclick=()=>flow(x);g.prepend(b)});if(l.length)f.append(mk("p","hd2","以前的紀錄，點一下可以改"),g)}
 no.onclick=()=>on?put({on:false}):d.close();yes.onclick=()=>put({});en.append(no,yes);f.append(en)}
function persist(){const snap=JSON.stringify(list),k=key,s=salt,n=k?counts():null;
 const job=saving.then(async()=>{let out;
  if(k){const iv=crypto.getRandomValues(new Uint8Array(12));out={v:1,salt:b64(s),iv:b64(iv),n,data:b64(await crypto.subtle.encrypt({name:"AES-GCM",iv},k,new TextEncoder().encode(snap)))}}
  else out={v:1,data:JSON.parse(snap)};
  localStorage.setItem(KEY,JSON.stringify(out))});
 saving=job.catch(()=>{});return job.then(()=>{bad=false;window.notifySync?.()},()=>{bad=true}).then(draw)}
function load(){const o=get();
 if(o&&o.iv){state="locked";list=[];key=null;salt=un(o.salt)}else{state="open";key=salt=null;list=clean(o&&o.data)}}
async function unlock(pw){const o=get();if(!o||!o.iv){load();return true}
 const k=await derive(pw,un(o.salt));let t;try{t=await crypto.subtle.decrypt({name:"AES-GCM",iv:un(o.iv)},k,un(o.data))}catch(e){return false}
 list=clean(JSON.parse(new TextDecoder().decode(t)));key=k;salt=un(o.salt);state="open";return true}
async function lock(){await saving;if(!key)return;if(bad){draw();return}closeForm();load();draw()}

// ── 哪一天有什麼 ──
function hits(x,d){if(d<x.d||(x.u&&d>x.u))return false;if(x.r==="c")return fits(x.q,x.d,d);if(x.d===d)return true;if(!x.r)return false;const a=at(x.d),b=at(d);
 if(x.r==="d")return true;if(x.r==="w")return a.getDay()===b.getDay();const end=dim(b.getFullYear(),b.getMonth()),same=Math.min(a.getDate(),end)===b.getDate();
 return x.r==="m"?same:a.getMonth()===b.getMonth()&&same}
const isDone=(x,d)=>!!(x.o&&x.o.includes(x.r?d:"1"));
// 跨日行程：y 是多跨幾天、z 是結束時間。i 是這天是第幾天（0 是開始那天）；半夜十二點整結束的不算到隔天
const covers=(x,d)=>{const n=(x.y||0)-(x.y&&x.z==="00:00"?1:0),o=[];if(!x.r){const i=d<x.d?-1:gapD(x.d,d);return i>=0&&i<=n?[i]:o}for(let i=n;i>=0;i--)if(hits(x,shift(d,-i)))o.push(i);return o};
const mine=d=>list.flatMap(x=>x.k==="e"||x.k==="t"?covers(x,d).map(i=>({x,d:shift(d,-i),i,done:x.k==="t"&&isDone(x,d)})):[]).sort((a,b)=>(a.i?"":a.x.h||"").localeCompare(b.i?"":b.x.h||"")||a.x.t.localeCompare(b.x.t));
// 「1/2 22:00 到 1/3 02:00」；同一天結束的只寫「到 23:00」
const spanText=(x,d)=>x.y?md(d)+(x.h?" "+x.h:"")+" 到 "+md(shift(d,x.y))+(x.z?" "+x.z:""):x.z?"到 "+x.z:"";
const late=()=>{const t=today_();return list.filter(x=>x.k==="t"&&!x.r&&x.d<t&&!isDone(x,x.d)).sort((a,b)=>a.d<b.d?-1:1)};
// 自動帶入：還沒繳的信用卡、每月第一個週五秤體重。點了會到那座島
const autoBills=()=>{const m=new Map();try{for(const c of all("c")){const last=ymd(now.getFullYear(),now.getMonth(),c.close)<today?0:-1;
 for(let k=last-2;k<=last+2;k++){const b=bill(c,k);if(items["p-"+c.id+"-"+b.end]||!(b.total>0))continue;const d=workday(b.pay),s=m.get(d)||new Set();s.add(c.name);m.set(d,s)}}}catch(e){}return m};
let dueMap=new Map(),hasPet=false;
const fresh=()=>{dueMap=autoBills();try{hasPet=pets().some(p=>p.s==="在養")}catch(e){hasPet=false}};
function auto(d){const o=[];if(dueMap.has(d))o.push({t:"信用卡要繳："+[...dueMap.get(d)].join("、"),go:"m"});
 if(hasPet)for(const n of[-1,0,1]){const t=at(d.slice(0,8)+"01");t.setMonth(t.getMonth()+n);const w=weigh(iso(t).slice(0,7));if(w.d===d)o.push({t:"幫寵物秤體重",go:"p",w})}return o}
const due=d=>auto(d).filter(a=>!(a.w&&a.w.off)).length;
// 秤體重：平常是每月第一個週五晚上九點；過年之類的可以只改那個月，存在 wd-年-月
function weigh(m){const t=at(m+"-01");t.setDate(1+(5-t.getDay()+7)%7);const first=iso(t),x=items["wd-"+m];return x&&isDay(x.d)&&/^\d\d:\d\d$/.test(x.h)?{m,first,d:x.d,h:x.h,off:!!x.off}:{m,first,d:first,h:"21:00",off:false}}
function weighSet(w){const a=inp("date",w.d),h=inp("time",w.h),off=inp("checkbox"),l=mk("label","sw"),err=mk("p","err"),en=mk("div","en"),back=mk("button","","改回 "+md(w.first)),yes=mk("button","go","儲存"),go=mk("button","","到忘憂林登記體重"),mon=+w.m.slice(5);off.checked=w.off;yes.type="submit";err.setAttribute("role","alert");
 const[d,f]=sheet(mon+" 月的秤體重提醒",async()=>{if(!isDay(a.value)){err.textContent="還沒選日期。";return a.focus()}if(!h.value){err.textContent="還沒選時間。";return h.focus()}
  d.close();sel=a.value;ym=sel.slice(0,7);await put(a.value===w.first&&h.value==="21:00"&&!off.checked?null:{k:"wd",d:a.value,h:h.value,off:off.checked})});
 const put=async v=>{await save("wd-"+w.m,v);draw()},tw=mk("div","tw");tw.append(field("改到哪一天",a),field("幾點通知",h));l.append(off,"這個月不提醒");
 go.style.cssText="width:100%;min-height:46px;border-radius:12px;color:#17397c";go.onclick=()=>{d.close();tab("p");scrollTo(0,0)};
 back.onclick=()=>{d.close();sel=w.first;ym=sel.slice(0,7);put(null)};
 f.append(mk("p","","只改這個月，其他月份還是每月第一個週五晚上九點。"),tw,l,err,go,en);if(items["wd-"+w.m])en.append(back);else{const no=mk("button","","取消");no.onclick=()=>d.close();en.append(no)}en.append(yes)}

// ── 每日小語和今天的心情 ── 心情 {k:"h",d,f 第幾個圖示（很好到難過）,x 一句話}，一天一則
const FACE=[["很好",'<path d="M39.5 24.0L44.0 24.0M35.0 35.0L38.1 38.1M24.0 39.5L24.0 44.0M13.0 35.0L9.9 38.1M8.5 24.0L4.0 24.0M13.0 13.0L9.9 9.9M24.0 8.5L24.0 4.0M35.0 13.0L38.1 9.9" stroke="#f0a020"/><circle cx="24" cy="24" r="10.5" fill="#ffcf4d" stroke="#e8971a"/>'],
 ["不錯",'<path d="M24.9 8.9L22.5 6.5M32.0 6.0L32.0 2.5M39.1 8.9L41.5 6.5M42.0 16.0L45.5 16.0M39.1 23.1L41.5 25.5" stroke="#f0a020"/><circle cx="32" cy="16" r="7" fill="#ffcf4d" stroke="#e8971a"/><path d="M12 33a8 8 0 0 1 .6-16 11 11 0 0 1 21-1.5A8.8 8.8 0 0 1 35 33z" fill="#fff" stroke="#6f9fc4" transform="translate(-3 5)"/>'],
 ["普通",'<path d="M12 33a8 8 0 0 1 .6-16 11 11 0 0 1 21-1.5A8.8 8.8 0 0 1 35 33z" fill="#e3edf5" stroke="#7d98ae" transform="translate(6.5 7) scale(.8)" opacity=".7"/><path d="M12 33a8 8 0 0 1 .6-16 11 11 0 0 1 21-1.5A8.8 8.8 0 0 1 35 33z" fill="#fff" stroke="#7d98ae" transform="translate(0 5)"/>'],
 ["有點累",'<path d="M34 30.5A14 14 0 1 1 21 9.5a11.5 11.5 0 0 0 13 21z" fill="#cfc4f2" stroke="#7a68b8"/><path d="M30 10h6l-6 7h6M39.5 19.5h4l-4 4.5h4" stroke="#7a68b8" stroke-width="2"/>'],
 ["難過",'<path d="M12 33a8 8 0 0 1 .6-16 11 11 0 0 1 21-1.5A8.8 8.8 0 0 1 35 33z" fill="#c3d5e6" stroke="#5f83a6" transform="translate(0 -3)"/><path d="M15.5 35.5l-2 5M24 35.5l-2 5M32.5 35.5l-2 5" stroke="#3f8fd0" stroke-width="2.8"/>']];
const face=f=>{const s=document.createElementNS("http://www.w3.org/2000/svg","svg");s.setAttribute("viewBox","0 0 48 48");s.setAttribute("aria-hidden","true");s.setAttribute("class","fi");s.innerHTML=FACE[f][1];return s};
const quote=d=>{const l=window.MOODS||[],n=gapD("2027-01-02",d);return l.length?l[(n%l.length+l.length)%l.length]:""},moodOf=d=>list.find(x=>x.k==="h"&&x.d===d);
const faces=(on,pick)=>{const w=mk("div","fs");FACE.forEach(([t],i)=>{const b=mk("button","face");b.append(face(i),t);b.setAttribute("aria-pressed",i===on);b.onclick=()=>{[...w.children].forEach((y,j)=>y.setAttribute("aria-pressed",j===i));pick(i)};w.append(b)});return w};
const moodRow=x=>{const b=mk("button","mo"),t=mk("span","",x.x||FACE[x.f][0]);t.append(mk("small","",x.x?FACE[x.f][0]:"點這裡寫一句話"));b.append(face(x.f),t);b.setAttribute("aria-label","心情："+FACE[x.f][0]+(x.x?"，"+x.x:"")+"，點這裡修改");b.onclick=()=>moodEdit(x.d);return b};
function quoteCard(d){const c=mk("div","qt"),q=quote(d),x=moodOf(d);if(q){const p=mk("p","say");p.append(...q.match(/[^，]+，?/g).map(t=>mk("span","",t)));c.append(p,mk("hr"))} // 太長時從逗號換行
 if(x)c.append(moodRow(x));else c.append(mk("p","as","今天心情怎麼樣？"),faces(-1,f=>{list=[...list,{id:uid(),k:"h",d,f,x:""}];persist()}));return c}
function moodEdit(d){const x=moodOf(d);let f=x?x.f:-1;const t=inp("text",x&&x.x),err=mk("p","err"),en=mk("div","en"),no=mk("button","","取消"),yes=mk("button","go","儲存");t.maxLength=100;t.placeholder="例如：終於把房間整理好了";yes.type="submit";err.setAttribute("role","alert");
 const[g,m]=sheet(d===today_()?"今天的心情":nice(d)+"的心情",()=>{if(f<0){err.textContent="先選一個心情。";return}const y={id:x?x.id:uid(),k:"h",d,f,x:t.value.trim()};list=[...list.filter(z=>!(z.k==="h"&&z.d===d)),y];g.close();persist()}),w=faces(f,i=>{f=i;err.textContent=""});w.className="cs";w.style.gridTemplateColumns="repeat(5,minmax(0,1fr))";
 if(x){const rm=mk("button","rm","刪除");rm.onclick=()=>{if(rm.textContent==="刪除"){rm.textContent="確定刪除";return}list=list.filter(z=>z.id!==x.id);g.close();persist()};en.append(rm)}
 no.onclick=()=>g.close();en.append(no,yes);m.append(w,field("寫一句話（可不填）",t),err,en)}

// ── 畫面 ──
let page=0,ym=today_().slice(0,7),sel=today_(),find="",form=null,draft=null;
const add=mk("button");add.id="padd";add.hidden=true;add.setAttribute("aria-label","新增");add.append(ic("add"));add.onclick=()=>edit(page===2?"n":"e",null,page===1?sel:today_());document.body.append(add);
const body=mk("div"),seek=mk("input","fd");seek.type="search";seek.placeholder="搜尋備忘";seek.setAttribute("aria-label","搜尋備忘");seek.oninput=()=>{find=seek.value;memos()};
const change=(id,f)=>{list=list.map(x=>x.id===id?f({...x}):x);return persist()};
const tick=(x,d)=>change(x.id,y=>{const k=y.r?d:"1",o=new Set(y.o||[]);o.has(k)?o.delete(k):o.add(k);y.o=[...o];return y});
function check(on,label,fn){const b=mk("button","ck"),i=mk("i");b.setAttribute("role","checkbox");b.setAttribute("aria-checked",on);b.setAttribute("aria-label",label);if(on)i.append(ic("ok"));b.append(i);b.onclick=fn;return b}
function row({x,d,i=0,done},when){const r=mk("div","ev"+(done?" dn":"")),t=mk("button","tx",x.t),end=i>0&&i===x.y&&x.z,hr=i?end?x.z:"":x.h,more=[when,spanText(x,d),x.y>1&&`第 ${i+1} 天`,say(x),x.n].filter(Boolean).join("・");
 if(x.k==="t")r.append(check(done,x.t+"，做完了",()=>tick(x,d)));if(hr||x.k!=="t"){const h=mk("span","hr"+(hr?"":" al"),hr||"整天");if(end)h.append(mk("small","","結束"));r.append(h)}
 if(more)t.append(mk("small","",more));t.onclick=()=>edit(x.k,x,d);r.append(t);return r}
function autoRow(a){const r=mk("div","ev"),t=mk("button","tx",a.t);t.append(mk("small","",a.w?(a.w.off?"這個月不提醒":a.w.h+" 通知")+"，點這裡可以改日期 ›":"到百萬富翁 ›"));t.onclick=()=>{if(a.w)return weighSet(a.w);tab(a.go);scrollTo(0,0)};r.append(mk("span","hr al","提醒"),t);return r}
function dayCard(title,d,none){const c=mk("div","cd"),l=[...auto(d).map(autoRow),...mine(d).map(e=>row(e))];c.append(mk("h3","",title),...(l.length?l:[mk("p","no",none)]));return c}
function memo(x){const m=mk("div",`mm c${x.c|0}`+(x.p?" pn":"")),t=mk("button","tx");if(x.t)t.append(mk("b","",x.t));m.append(t);t.onclick=()=>edit("n",x);
 if(x.p)m.append(ic("pin","pi"));
 if(x.l){const w=mk("div","ls");for(const s of x.x.split("\n").filter(s=>s.trim())){const on=(x.o||[]).includes(s),b=check(on,s,()=>change(x.id,y=>{const o=new Set(y.o||[]);o.has(s)?o.delete(s):o.add(s);y.o=[...o];return y}));b.append(mk("span","",s));w.append(b)}if(!x.t){t.append(mk("b","","清單"))}t.style.minHeight="44px";t.style.paddingBottom="4px";m.append(w)}
 else{const s=x.x.length>240?x.x.slice(0,240)+"…":x.x;t.append(document.createTextNode(s))}
 return m}
const order=l=>l.sort((a,b)=>(b.p|0)-(a.p|0)||(b.u||0)-(a.u||0));
function today1(){const d=today_(),out=[mk("div","day",nice(d)),quoteCard(d)],l=late();
 if(l.length){const c=mk("div","cd late");c.append(mk("h3","","還沒做完"),...l.map(x=>row({x,d:x.d,done:false},at(x.d).getMonth()+1+"/"+at(x.d).getDate()+" 的待辦")));out.push(c)}
 out.push(dayCard("今天",d,"今天沒有行程，慢慢來。"),dayCard("明天",shift(d,1),"明天還沒有安排。"));
 const p=order(list.filter(x=>x.k==="n"&&x.p));if(p.length){const w=mk("div","ms");w.append(...p.map(memo));out.push(w)}
 return out}
function cal(){const d0=today_(),[y,m]=ym.split("-").map(Number),c=mk("div","cd"),h=mk("div","ch"),g=mk("div","cg"),go=n=>{const t=new Date(y,m-1+n,1);ym=iso(t).slice(0,7);sel=ym===d0.slice(0,7)?d0:iso(t);draw()};
 const a=mk("button","ar"),z=mk("button","ar"),n=mk("button","","今天");a.append(ic("l"));z.append(ic("r"));a.setAttribute("aria-label","上個月");z.setAttribute("aria-label","下個月");a.onclick=()=>go(-1);z.onclick=()=>go(1);n.onclick=()=>{ym=d0.slice(0,7);sel=d0;draw()};
 h.append(a,mk("b","",`${y} 年 ${m} 月`),n,z);
 [...WK].forEach((w,i)=>g.append(mk("span",i%6?"":"hd",w)));for(let i=new Date(y,m-1,1).getDay();i;i--)g.append(mk("span"));
 const mk_=tint();for(let i=1;i<=dim(y,m-1);i++){const d=ym+"-"+p2(i),e=mine(d),b=mk("button",[workday(d)!==d?"hd":"",d===d0?"td":"",d===sel?"on":"",mk_.rec.has(d)?"pd":mk_.pre.has(d)?"pp":""].join(" ").trim(),String(i)),u=mk("u"),k=[e.some(v=>v.x.k==="e")&&"",e.some(v=>v.x.k==="t"&&!v.done)&&"todo",due(d)>0&&"auto"].filter(v=>v!==false&&v!==0);
  k.forEach(v=>u.append(mk("s",v)));b.append(u);b.setAttribute("aria-label",nice(d)+(k.length?"，有事情":"")+(mk_.rec.has(d)?"，月經":mk_.pre.has(d)?"，預估月經":""));b.setAttribute("aria-pressed",d===sel);b.onclick=()=>{sel=d;draw()};g.append(b)}
 const lg=mk("div","lg");for(const[k,t]of[["","行程"],["todo","待辦"],["auto","自動提醒"],...(cyc()&&cyc().on?[["pd","月經"],["pp","預估"]]:[])]){const s=mk("span");s.append(mk("s",k),t);lg.append(s)}
 c.append(h,g,lg);const dc=dayCard(nice(sel),sel,"這天沒有行程。按右下角的＋新增。"),x=moodOf(sel);if(x)dc.append(moodRow(x));else if(sel<=d0){const b=mk("button","pon","記這天的心情");b.onclick=()=>moodEdit(sel);dc.append(b)}
 return[c,dc,flowCard()]}
const wall=mk("div","ms"),none=mk("p","no");none.style.textAlign="center";
function memos(){const q=find.trim().toLowerCase(),l=order(list.filter(x=>x.k==="n"&&(!q||(x.t+"\n"+x.x).toLowerCase().includes(q))));wall.replaceChildren(...l.map(memo));none.textContent=l.length?"":q?"找不到這個字。":"還沒有備忘。按右下角的＋寫第一張。";return[seek,wall,none]}
function gate(){const c=mk("form","cd lock"),i=mk("input"),b=mk("button","go","打開"),e=mk("p","err");b.type="submit";e.setAttribute("role","alert");i.type="password";i.autocomplete="current-password";i.placeholder="密碼";i.setAttribute("aria-label","不忘島的密碼");
 const fg=mk("button","fg","忘記密碼");fg.onclick=forgot;c.append(ic("lock"),mk("h3","","不忘島上鎖了"),i,b,e,fg);
 c.onsubmit=async v=>{v.preventDefault();if(!i.value||b.disabled)return;b.disabled=true;b.textContent="打開中…";e.textContent="";let ok=false;try{ok=await unlock(i.value)}catch(x){}if(ok)return draw();b.disabled=false;b.textContent="打開";e.textContent="密碼不對，再試一次。";i.select()};return c}
function draw(){fresh();home();add.hidden=box.hidden||state==="locked";if(box.hidden)return;
 if(state==="locked"){if(!box.querySelector(".lock"))box.replaceChildren(gate());return}
 const top=mk("div","ptop");["今天","行事曆","備忘錄"].forEach((t,i)=>{const b=mk("button","",t);b.setAttribute("aria-pressed",i===page);b.onclick=()=>{page=i;draw();scrollTo(0,0)};top.append(b)});
 const k=mk("button","lk");k.setAttribute("aria-label",key?"已設密碼，鎖定或修改":"幫不忘島上鎖");k.append(ic(key?"lock":"open"));k.onclick=locker;top.append(k);
 const hadFocus=document.activeElement===seek;
 const ft=mk("p","ft",key?"內容已加密，只存在這支手機。離開三分鐘會自動鎖上。":"內容只存在這支手機。想上鎖，按右上角的鎖頭。");
 const warn=bad||broken?[mk("p","cd late",bad?"剛剛沒有存成功，手機空間可能滿了。":"之前的存檔讀不出來，已另外保留，請匯入備份。")]:[];
 box.replaceChildren(top,...warn,...[today1,cal,memos][page](),ft);if(hadFocus)seek.focus({preventScroll:true})}

// ── 新增、修改 ──
function closeForm(){if(form)form.close()}
function sheet(title,submit){closeForm();const d=mk("dialog"),f=mk("form");d.id="pform";d.setAttribute("aria-label",title);f.append(mk("h2","",title));d.append(f);f.noValidate=true;
 f.onsubmit=e=>{e.preventDefault();submit()};d.onclick=e=>{if(e.target===d)d.close()};
 d.onclose=()=>{d.remove();if(form===d)form=null;if(d.left)d.left()};form=d;document.body.append(d);d.showModal();
 // 手機鍵盤跳出來時，把視窗縮到鍵盤上面
 const v=window.visualViewport,fitV=()=>{d.style.top=v.offsetTop+"px";d.style.bottom="auto";d.style.height=v.height+"px"};if(v){fitV();v.addEventListener("resize",fitV);v.addEventListener("scroll",fitV);d.addEventListener("close",()=>{v.removeEventListener("resize",fitV);v.removeEventListener("scroll",fitV)})}
 return[d,f]}
const field=(t,e)=>{const l=mk("label","",t);l.append(e);return l};
const inp=(type,v)=>{const i=mk("input");i.type=type;i.value=v||"";return i};
// 打到一半不小心關掉，下次按＋會接回來
function edit(kind,x,day){const old=x;let k=kind;const v=x?{...x}:draft||{t:"",d:day,c:0};if(!x&&draft){k=draft.k;draft=null}
 let gone=false;const[d,f]=sheet(x?"修改":"新增",save),sg=mk("div","sg"),area=mk("div"),err=mk("p","err"),en=mk("div","en"),no=mk("button","","取消"),yes=mk("button","go","儲存");yes.type="submit";err.setAttribute("role","alert");
 const title=inp("text",v.t);title.maxLength=80;const date=inp("date",v.d||day||today_()),hour=inp("time",v.h),endD=inp("date",v.y?shift(v.d,v.y):""),endT=inp("time",v.z),until=inp("date",v.u),note=inp("text",v.n),rep=mk("select"),bell=mk("select"),text=mk("textarea"),ls=inp("checkbox"),pin=inp("checkbox");note.maxLength=200;
 rep.append(...[["不重複",""],["每天","d"],["每週","w"],["每月","m"],["每年","y"],["自己設定…","c"]].map(o=>new Option(...o)));rep.value=v.r||"";text.value=v.x||"";text.maxLength=5000;ls.checked=!!v.l;pin.checked=!!v.p;let c=v.c|0;
 const names={e:"行程",t:"待辦",n:"備忘"},untilF=field("重複到（可不填）",until),dateF=field("日期",date),hourF=field("時間（可不填）",hour),ru=mk("div","ru");
 // 自己設定：先照選的那天帶入，例如選到第一個週五就帶「每月第一個週五」
 let q=v.q?structuredClone(v.q):null;const guess=()=>{const t=at(isDay(date.value)?date.value:today_()),n=Math.ceil(t.getDate()/7);return{n:1,f:"m",b:"w",w:[t.getDay()],o:[n>4?-1:n],a:[t.getDate()]}};
 const pv=mk("p","pv"),peek=()=>{if(rep.value!=="c")return;const g=rule(q),x={r:"c",q:g,d:date.value,u:until.value};if(!g||!isDay(x.d)){pv.textContent=g?"還沒選日期。":"還沒選好，至少各點一個。";return}
  const l=coming(x,x.d,3).map(d=>{const t=at(d);return(t.getFullYear()!==new Date().getFullYear()?t.getFullYear()+"/":"")+(t.getMonth()+1)+"/"+t.getDate()});pv.textContent=say(x)+"。"+(l.length?"日期會是 "+l.join("、")+(l.length>2?"…":""):"這段期間沒有符合的日子。")};
 const chips=(cols,l,pick,multi)=>{const g=mk("div","cs");g.style.gridTemplateColumns=`repeat(${cols},minmax(0,1fr))`;for(const[t,val,name]of l){const b=mk("button","",t);if(name)b.setAttribute("aria-label",name);const on=()=>multi?q[pick].includes(val):q[pick]===val;b.setAttribute("aria-pressed",on());
  b.onclick=()=>{if(multi){q[pick]=on()?q[pick].filter(y=>y!==val):[...q[pick],val];b.setAttribute("aria-pressed",on());peek()}else{q[pick]=val;rules()}};g.append(b)}return g};
 const wk=()=>chips(7,[...WK].map((t,i)=>[t,i,"星期"+t]),"w",true);
 function rules(){const c=rep.value==="c";ru.hidden=!c;untilF.hidden=!rep.value;dateF.firstChild.textContent=c?"從哪天開始":k==="e"?"開始日期":"日期";hourF.firstChild.textContent=k==="e"?"開始時間（可不填）":"時間（可不填）";ends();if(!c)return;if(!q)q=guess();
  const iv=mk("div","iv"),n=mk("select"),f=mk("select");n.setAttribute("aria-label","每幾個");f.setAttribute("aria-label","單位");for(let i=1;i<=12;i++)n.append(new Option(i,i));for(const o of[["天","d"],["週","w"],["個月","m"],["年","y"]])f.append(new Option(...o));n.value=q.n;f.value=q.f;n.onchange=()=>{q.n=+n.value;peek()};f.onchange=()=>{q.f=f.value;rules()};iv.append("每",n,f);
  const o=[iv];if(q.f==="w")o.push(mk("p","hd2","星期幾（可以多選）"),wk());
  if(q.f==="m"){o.push(chips(2,[["照星期幾","w"],["照幾號","d"]],"b"));if(q.b==="w")o.push(mk("p","hd2","第幾個（可以多選）"),chips(5,[["第一",1],["第二",2],["第三",3],["第四",4],["最後",-1]],"o",true),mk("p","hd2","星期幾（可以多選）"),wk());
   else o.push(mk("p","hd2","幾號（可以多選，那個月沒有的話算最後一天）"),chips(7,Array.from({length:31},(_,i)=>[i+1,i+1,i+1+" 號"]),"a",true))}
  ru.replaceChildren(...o,pv);peek()}
 ru.addEventListener("click",()=>tell());ru.addEventListener("change",()=>tell());
 // 結束：日期空著就是同一天。結束時間比開始早，自動當成隔天；改開始日期時，結束日期跟著移
 const len=mk("p","hd2");let autoEnd=false,from=date.value;const extra=()=>isDay(date.value)&&isDay(endD.value)?gapD(date.value,endD.value):0,ends=()=>{
  if(!endD.value||autoEnd){autoEnd=!!(isDay(date.value)&&hour.value&&endT.value&&endT.value<=hour.value);endD.value=autoEnd?shift(date.value,1):""}
  const n=extra();len.textContent=n>0?(rep.value?"每次":"")+(n===1&&hour.value&&endT.value&&endT.value<=hour.value?"到隔天 "+endT.value+" 結束。":`共 ${n+1} 天，行事曆每一天都會顯示。`):"";len.hidden=!len.textContent};
 endD.addEventListener("change",()=>{autoEnd=false;ends()});endT.addEventListener("change",ends);hour.addEventListener("change",ends);
 date.addEventListener("change",()=>{if(!isDay(date.value))return;if(isDay(endD.value)&&isDay(from))endD.value=shift(date.value,gapD(from,endD.value));from=date.value;ends()});
 // 提醒我：有填時間和整天的選項不同
 const BL=[["不提醒",""],["準時","0"],["5 分鐘前","5"],["10 分鐘前","10"],["15 分鐘前","15"],["30 分鐘前","30"],["1 小時前","60"],["2 小時前","120"],["3 小時前","180"],["1 天前的同一時間","1440"],["前一天晚上 9 點","day"],["自己設定…","c"]];
 const hint=mk("p","hd2"),own=mk("div","ru"),num=inp("text","45"),unit=mk("select"),al=()=>{if(bell.value!=="c")return bell.value;const n=num.value.trim().replace(/[０-９]/g,c=>String.fromCharCode(c.charCodeAt(0)-65248));return/^\d{1,5}$/.test(n)&&+n>0&&n*unit.value<=LEAD?String(n*unit.value):"?"};
 num.inputMode="numeric";num.maxLength=5;num.setAttribute("aria-label","提前多少");num.onfocus=()=>num.select();unit.setAttribute("aria-label","單位");for(const o of[["分鐘前","1"],["小時前","60"],["天前","1440"]])unit.append(new Option(...o));
 {const n=lead(v.al);if(n>0){const u=[1440,60,1].find(u=>n%u===0);num.value=n/u;unit.value=u}const w=mk("div","iv");w.style.margin="0";num.style.cssText="flex:1;min-width:0;width:auto;margin:0";w.append(num,unit);own.append(w)}
 const bells=()=>{const l=hour.value?BL:[["不提醒",""],["當天早上 8 點","am"],["前一天晚上 9 點","day"]],was=bell.options.length?bell.value:lead(v.al)>=0&&!BL.some(o=>o[1]===v.al)?"c":v.al||"";
  bell.replaceChildren(...l.map(o=>new Option(...o)));bell.value=l.some(o=>o[1]===was)?was:hour.value?"0":"am";tell()};
 // 直接寫出會在哪天幾點通知，不用自己算
 function tell(){const a=al();own.hidden=bell.value!=="c"||bell.closest("[hidden]");let t="";if(a==="?")t="填一個數字，最多提前 30 天。";else if(a&&isDay(date.value)){const g=rep.value==="c"?rule(q):null,x={d:date.value,h:hour.value,al:a,r:rep.value,u:until.value,...(g?{q:g}:{})};
   if(rep.value!=="c"||g){const w=(x.r?coming(x,[x.d,today_()].sort()[1],40):[x.d]).map(d=>early(x,d)).find(w=>w>Date.now()),z=new Date(w);t=w?(x.r?"下一次會在 ":"會在 ")+nice(iso(z))+" "+p2(z.getHours())+":"+p2(z.getMinutes())+" 通知。":"提醒的時間已經過了，不會通知。"}}
  hint.textContent=t+(a&&window.notifyOn&&!window.notifyOn()?"手機通知還沒開。存好後到「百萬富翁 → 設定」按「開啟通知」，才會收到。":"");hint.hidden=!hint.textContent}
 bell.onchange=()=>{tell();ends()};num.oninput=unit.onchange=tell;hour.addEventListener("change",bells);date.addEventListener("change",tell);until.addEventListener("change",tell);const bellF=field("提醒我",bell);bellF.hidden=!window.notifySync;
 rep.onchange=()=>{rules();tell()};date.addEventListener("change",peek);until.addEventListener("change",peek);
 const lay=()=>{[...sg.children].forEach(b=>b.setAttribute("aria-pressed",b.dataset.k===k));title.placeholder=k==="n"?"標題（可不填）":k==="t"?"要做什麼":"例如：看牙醫";
  if(k==="n"){const co=mk("div","co");["黃","粉紅","藍","綠","紫","白"].forEach((n,i)=>{const b=mk("button");b.setAttribute("aria-label",n+"色便條紙");b.style.background=["#fff0a8","#ffd3dc","#cdeefb","#d6f2c4","#e6dcfa","#fffdf6"][i];b.setAttribute("aria-pressed",i===c);b.onclick=()=>{c=i;[...co.children].forEach((y,j)=>y.setAttribute("aria-pressed",j===i))};co.append(b)});
   const a=mk("label","sw"),b=mk("label","sw");a.append(ls,"做成清單，每一行可以打勾");b.append(pin,"釘選，也放在「今天」");area.replaceChildren(field("標題",title),field("內容",text),co,a,b)}
  else{const w=mk("div","tw"),z=mk("div","tw"),e=mk("div","tw");w.append(dateF,hourF);e.append(field("結束日期（可不填）",endD),field("結束時間（可不填）",endT));e.hidden=k!=="e";z.append(field("重複",rep),untilF);area.replaceChildren(field("名稱",title),w,e,...(k==="e"?[len]:[]),z,ru,bellF,own,hint,field("備註（可不填）",note));rules();bells();ends()}};
 for(const n of x?(x.k==="n"?[]:["e","t"]):["e","t","n"]){const b=mk("button","",names[n]);b.dataset.k=n;b.onclick=()=>{k=n;lay()};sg.append(b)}
 if(sg.children.length)f.append(sg);f.append(area,err,en);
 if(x){const rm=mk("button","rm","刪除");rm.onclick=()=>{if(rm.textContent==="刪除"){rm.textContent=x.r?"全部刪除？":"確定刪除";return}gone=true;list=list.filter(y=>y.id!==x.id);d.close();persist()};en.append(rm)}
 no.onclick=()=>{gone=true;d.close()};en.append(no,yes);
 const read=()=>k==="n"?{k,t:title.value.trim(),x:text.value.replace(/\s+$/,""),c,l:ls.checked?1:0,p:pin.checked?1:0,u:Date.now()}:{k,t:title.value.trim(),d:date.value,h:hour.value,r:rep.value,u:rep.value?until.value:"",n:note.value.trim(),al:al(),...(k==="e"?{y:extra(),z:endT.value}:{}),...(rep.value==="c"?{q:rule(q)||q}:{})};
 d.left=()=>{if(gone||old)return;const r=read();if(r.t||r.x||r.n)draft=r};
 function save(){const r=read(),say=(t,e)=>{err.textContent=t;e.focus();err.scrollIntoView({block:"nearest"})};
  if(k==="n"){if(!r.t&&!r.x.trim())return say("還沒寫內容。",text)}else{if(!r.t)return say("還沒寫名稱。",title);if(!isDay(r.d))return say("還沒選日期。",date);if(r.al==="?")return say("還沒填好提前多久，最多 30 天。",num);if(r.u&&r.u<r.d)return say("「重複到」的日期比開始早。",until);
   if(k==="e"){if(r.y<0)return say("結束日期比開始早。",endD);if(r.y>SPAN)return say("一個行程最多一年，請檢查結束日期。",endD);if(!r.y&&r.h&&r.z&&r.z<=r.h)return say("結束時間要比開始晚。如果是隔天，請改結束日期。",endT);
    if(r.r&&r.y){const l=coming({...r,q:rule(r.q)},r.d,14);if(l.some((d,i)=>i&&gapD(l[i-1],d)<r.y))return say("每次跨的天數比重複的間隔還長，會疊在一起。",endD)}}if(r.r==="c"){if(!rule(r.q))return say("重複的規則還沒選好，至少各點一個。",rep);if(!coming(r,r.d,1).length)return say("這段期間沒有符合的日子。",until)}}
  // 改了日期或重複方式，打過的勾就不算了；清單只留還在的那幾行
  let o=old&&old.o||[];if(k==="n")o=o.filter(s=>r.x.split("\n").includes(s));else if(old&&(old.d!==r.d||(old.r||"")!==r.r||JSON.stringify(old.q)!==JSON.stringify(r.q)||k!=="t"))o=[];
  const e={...r,id:old?old.id:uid()};if(!e.y)delete e.y;if(!e.z)delete e.z;if(o.length)e.o=o;gone=true;list=old?list.map(y=>y.id===old.id?e:y):[...list,e];
  if(k==="n"){if(page===1)page=2}else if(page===2)page=1;if(k!=="n"&&page===1&&!(old&&mine(sel).some(o=>o.x.id===e.id))){sel=r.r==="c"?coming(r,r.d,1)[0]:r.d;ym=sel.slice(0,7)}
  find=seek.value=k==="n"?"":find;d.close();persist()}
 lay()}

// ── 密碼 ──
// 忘了密碼：只清不忘島，其他島的資料都不碰
function forgot(){const[d,f]=sheet("忘記密碼",()=>{}),en=mk("div","en"),no=mk("button","","再想想"),yes=mk("button","go","清空不忘島");
 f.append(mk("p","","密碼找不回來，但可以把不忘島清空，重新開始用。"),mk("p","wn","會清掉：不忘島裡所有的行程、待辦、備忘、心情和月經紀錄，清了就救不回來。"),mk("p","","不受影響：記帳、"+(PETS.length?"寵物、":"")+"籤詩、遊戲進度，還有手機裡其他網頁。"),mk("p","","如果有上鎖前匯出的備份，清空後到「百萬富翁 → 設定」匯入，可以找回當時的內容。匯入時，記帳等其他紀錄也會照備份檔更新。"),en);en.append(no,yes);
 no.onclick=()=>d.close();yes.onclick=()=>{if(yes.textContent==="清空不忘島"){yes.textContent="確定清空？";return}try{localStorage.removeItem(KEY)}catch(e){}bad=broken=false;d.close();load();page=0;box.replaceChildren();draw();window.notifySync?.()}}
function locker(){
 if(!(window.crypto&&crypto.subtle))return;
 const[d,f]=sheet(key?"不忘島的密碼":"幫不忘島上鎖",ok),a=inp("password"),b=inp("password"),err=mk("p","err"),en=mk("div","en"),no=mk("button","","取消"),yes=mk("button","go",key?"更換密碼":"上鎖");a.autocomplete=b.autocomplete="new-password";yes.type="submit";no.onclick=()=>d.close();err.setAttribute("role","alert");
 if(key){const now_=mk("button","go","現在就鎖上"),off=mk("button","","取消密碼");now_.onclick=lock;off.onclick=()=>{if(off.textContent==="取消密碼"){off.textContent="確定不要密碼";return}key=salt=null;d.close();persist()};const w=mk("div","en");w.style.margin="0 0 16px";w.append(off,now_);f.append(w)}
 else f.append(mk("p","","只鎖這座島，抽籤、遊戲照常打開。首頁仍會顯示今天有幾件事，不會顯示內容。"));
 f.append(mk("p","wn","密碼忘了就打不開，也沒有人能幫你找回來。換手機匯入備份時，也要用同一組密碼。"),field(key?"新密碼（至少 6 個字）":"密碼（至少 6 個字）",a),field("再打一次",b),err,en);en.append(no,yes);
 let busy=false;async function ok(){if(busy)return;if(a.value.length<6){err.textContent="密碼至少要 6 個字。";return a.focus()}if(a.value!==b.value){err.textContent="兩次打的不一樣。";return b.focus()}
  busy=true;yes.textContent="上鎖中…";try{const s=crypto.getRandomValues(new Uint8Array(16)),k=await derive(a.value,s);key=k;salt=s;d.close();await persist()}catch(e){busy=false;yes.textContent="上鎖";err.textContent="沒有成功，請再試一次。"}}}

// ── 首頁那一行：只有件數 ──
const pc=mk("button");pc.id="pcount";pc.hidden=true;pc.onclick=()=>{page=0;tab("d");scrollTo(0,0)};{const dt=document.getElementById("dt");if(dt)dt.after(pc)}
function home(){const d=today_();let n;if(state==="locked"){const o=get(),c=o&&o.n||{};n=(c.o&&c.o[d]||0)+(c.late||0);for(const k in c.t||{})if(k<d)n+=c.t[k]}else n=mine(d).filter(x=>!x.done).length+late().length;
 n+=due(d);pc.hidden=!n;pc.textContent="今天 "+n+" 件事 ›"}

// ── 離開太久自動鎖上；另一個分頁改了就重新讀 ──
let left=0;document.addEventListener("visibilitychange",()=>{if(document.hidden)left=Date.now();else{if(key&&left&&Date.now()-left>IDLE)lock();else if(!form)draw()}});
addEventListener("storage",e=>{if(e.key===KEY||e.key===null){closeForm();load();draw()}});
const nav=document.querySelector("nav"),fit=()=>add.style.setProperty("--ph",nav.offsetHeight+"px");addEventListener("resize",fit);fit();
new MutationObserver(()=>{fit();draw()}).observe(box,{attributes:true,attributeFilter:["hidden"]});
const base=render;render=function(){base();fresh();home();if(!box.hidden&&page<2&&!form&&state==="open")draw()};
load();draw();
window.planBox={KEY,alarms,weigh};
})();
