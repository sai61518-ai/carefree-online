// 每日報島：讀每天的新聞檔。內容一律當文字放入，不當網頁程式執行
(()=>{
const URL_="https://raw.githubusercontent.com/sai61518-ai/daily-news/main/news.json",SRC=window.NEWS_URL||URL_,KEY="daily-news-last",OFF="daily-news-off";
const box=document.getElementById("n");if(!box)return;
const css=document.createElement("style");css.textContent=`
#n h2{font-size:30px;margin:4px 0 0;color:#17397c;text-align:center;font-weight:400}
#n .nd{text-align:center;margin:2px 0 12px;color:var(--mut)}
#n .nw,#n .nn{background:#fff3cf;color:#4d3900;border-radius:12px;padding:8px 12px;font-size:15px;line-height:1.6;margin:10px 0 0}
#n .nw{margin:0 0 12px;text-align:center}
#n .nj{display:flex;flex-wrap:wrap;justify-content:center;gap:8px;margin:0 0 4px}
#n .nj button{background:#17397c;color:#fff;border:0;border-radius:99px;padding:8px 16px;font-size:16px;min-height:40px}
#n .np{text-align:center;margin:0 0 12px}
#n .np>button{background:#fbfdff;color:#17397c;border:2px solid #17397c;border-radius:99px;padding:6px 18px;font-size:16px;min-height:44px}
#n .nb{background:#fbfdff;border-radius:18px;padding:14px 14px 16px;margin:10px 0 0;box-shadow:0 3px 0 #a9cfe8}
#n .nb p{margin:0 0 10px;font-size:15px;color:var(--mut)}
#n .ng{display:flex;flex-wrap:wrap;justify-content:center;gap:8px}
#n .ng button{background:#e4edf5;color:#46657c;border:2px solid transparent;border-radius:99px;padding:6px 14px;font-size:16px;min-height:44px}
#n .ng button[aria-pressed=true]{background:#17397c;color:#fff}
#n .ng button[aria-pressed=true]::before{content:"✓ "}
#n .nb .na{background:none;border:0;color:#1f4f9e;text-decoration:underline;font-size:15px;min-height:44px;margin-top:8px;padding:0 12px}
#n h3{font-size:24px;font-weight:400;color:#17397c;margin:0;padding:16px 2px 8px;scroll-margin-top:calc(env(safe-area-inset-top,0px) + 58px)}
#n article{background:#fbfdff;border-radius:18px;padding:14px 16px 10px;margin:0 0 12px;box-shadow:0 3px 0 #a9cfe8}
#n h4{font-size:20px;line-height:1.35;font-weight:400;color:#17397c;margin:6px 0}
#n article p{margin:0;line-height:1.7;overflow-wrap:anywhere}
#n article .nn{margin-top:10px}
#n .nt{display:inline-block;border-radius:99px;padding:1px 12px;font-size:14px;color:#fff;background:#a62a23}
#n .c1 .nt{background:#f3c95c;color:#3d2c00}#n .c2 .nt{background:#6a3fa0}#n .c3 .nt{background:#2f7a4c}
#n .ns{display:flex;flex-wrap:wrap;gap:0 16px;margin-top:4px;font-size:14px}
#n .ns a{color:#1f4f9e;padding:9px 0;text-underline-offset:3px}
#n .nf{font-size:14px;color:var(--mut);text-align:center}`;document.head.append(css);
const mk=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x)e.textContent=x;return e};
const str=(x,n)=>typeof x==="string"?x.trim().slice(0,n):"";
const link=u=>{try{const x=new URL(u);return x.protocol==="https:"&&!x.username&&!x.password?x.href:""}catch(e){return""}};
// 只留下認得的欄位；格式不對就回傳 null
function clean(d){
 if(!d||d.version!==1||!/^\d{4}-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/.test(d.date)||!Array.isArray(d.sections))return null;
 const sections=d.sections.slice(0,12).map(s=>({title:str(s&&s.title,30),items:(s&&Array.isArray(s.items)?s.items:[]).slice(0,20).map(i=>({tag:str(i&&i.tag,12),title:str(i&&i.title,120),text:str(i&&i.text,1500),note:str(i&&i.note,600),
  sources:(i&&Array.isArray(i.sources)?i.sources:[]).slice(0,8).map(o=>({name:str(o&&o.name,60),url:link(o&&o.url)})).filter(o=>o.name&&o.url)})).filter(i=>i.title&&i.text)})).filter(s=>s.title&&s.items.length);
 // topics：可以勾選的主題，今天沒有新消息的也列出來
 const topics=[...new Set([...(Array.isArray(d.topics)?d.topics:[]).slice(0,16).map(t=>str(t,30)),...sections.map(s=>s.title)])].filter(Boolean);
 return sections.length?{version:1,date:d.date,updated:str(d.updated,40),topics,sections}:null}
let last=null,busy=false,at=0,failed=false,picking=false;
// 只記「不看」的主題，之後新增的主題會自動出現
let off=new Set();try{const o=JSON.parse(localStorage.getItem(OFF));if(Array.isArray(o))off=new Set(o.filter(x=>typeof x==="string").slice(0,40))}catch(e){}
const saveOff=()=>{try{localStorage.setItem(OFF,JSON.stringify([...off]))}catch(e){}};
function picker(){
 const w=mk("div","np"),on=last.topics.filter(t=>!off.has(t)).length,b=mk("button","",picking?"完成":on===last.topics.length?"挑選主題":`挑選主題（${on}/${last.topics.length}）`);
 b.setAttribute("aria-expanded",picking);b.onclick=()=>{picking=!picking;show();box.querySelector(".np>button").focus({preventScroll:true})};w.append(b);
 if(!picking)return w;
 const p=mk("div","nb"),g=mk("div","ng"),has=new Set(last.sections.map(s=>s.title));p.append(mk("p","","點一下，選擇要不要看。只會記在這支手機。"));
 last.topics.forEach((t,i)=>{const c=mk("button","",t+(has.has(t)?"":"（今天沒有）"));c.setAttribute("aria-pressed",!off.has(t));
  c.onclick=()=>{off.has(t)?off.delete(t):off.add(t);saveOff();show();box.querySelectorAll(".ng button")[i].focus({preventScroll:true})};g.append(c)});
 p.append(g);if(on<last.topics.length){const a=mk("button","na","全部都看");a.onclick=()=>{off.clear();saveOff();show()};p.append(a)}
 w.append(p);return w}
try{last=clean(JSON.parse(localStorage.getItem(KEY)))}catch(e){}
const taipei=()=>new Date().toLocaleDateString("en-CA",{timeZone:"Asia/Taipei"});
function show(){
 const out=[mk("h2","","每日報島")];
 const again=()=>{const r=mk("p","c"),b=mk("button","go","再試一次");b.onclick=()=>load(true);r.style.textAlign="center";r.append(b);return r};
 if(!last){
  if(busy)out.push(mk("p","nd","讀取新聞中…"));else out.push(mk("p","nw","今天的新聞還沒送到，請晚點再來看。"),again());
  box.replaceChildren(...out);return}
 const [y,m,d]=last.date.split("-").map(Number),secs=last.sections.filter(s=>!off.has(s.title)),n=secs.reduce((a,s)=>a+s.items.length,0);
 out.push(mk("p","nd",`${y} 年 ${m} 月 ${d} 日（${"日一二三四五六"[new Date(Date.UTC(y,m-1,d)).getUTCDay()]}）・共 ${n} 則`));
 const w=[];if(failed)w.push("現在連不到新聞，先顯示上次讀到的內容。");if(last.date!==taipei())w.push(`今天還沒更新，這是 ${m} 月 ${d} 日的內容。`);
 if(w.length)out.push(mk("p","nw",w.join("")));if(failed)out.push(again());
 if(last.topics.length>1)out.push(picker());
 const jump=mk("div","nj");if(secs.length>1&&!picking)out.push(jump);
 if(!secs.length)out.push(mk("p","nw",last.topics.every(t=>off.has(t))?"還沒選主題。按「挑選主題」選幾個想看的。":"你選的主題今天沒有新消息。"));
 secs.forEach((s,i)=>{const h=mk("h3","",s.title),b=mk("button","",s.title);b.onclick=()=>h.scrollIntoView({behavior:"smooth"});jump.append(b);out.push(h);
  for(const t of s.items){const a=mk("article","c"+last.sections.indexOf(s)%4);if(t.tag)a.append(mk("span","nt",t.tag));a.append(mk("h4","",t.title),mk("p","",t.text));if(t.note)a.append(mk("p","nn",t.note));
   if(t.sources.length){const r=mk("div","ns");for(const o of t.sources){const l=mk("a","",o.name);l.href=o.url;l.target="_blank";l.rel="noopener noreferrer";r.append(l)}a.append(r)}out.push(a)}});
 const u=new Date(last.updated);
 out.push(mk("p","nf",(isNaN(u)?"":"整理到 "+u.toLocaleString("zh-TW",{timeZone:"Asia/Taipei",month:"numeric",day:"numeric",hour:"2-digit",minute:"2-digit",hour12:false})+"（台灣時間）。")+"由 AI 依上列報導改寫，重要的事請點來源確認。"));
 box.replaceChildren(...out)}
async function load(force){
 if(busy||(!force&&Date.now()-at<6e5))return;
 busy=true;if(!last)show();const c=new AbortController(),t=setTimeout(()=>c.abort(),12000);let got=null;
 try{const r=await fetch(SRC,{signal:c.signal,cache:"no-cache",credentials:"same-origin"});if(r.ok){const x=await r.text();if(x.length<4e5)got=clean(JSON.parse(x))}}catch(e){}
 clearTimeout(t);busy=false;failed=!got;
 if(got){at=Date.now();last=got;try{localStorage.setItem(KEY,JSON.stringify(got))}catch(e){}}
 show()}
const open=()=>{if(!box.hidden){show();load()}};
new MutationObserver(open).observe(box,{attributes:true,attributeFilter:["hidden"]});
document.addEventListener("visibilitychange",()=>{if(!document.hidden)open()});
show();open();
})();
