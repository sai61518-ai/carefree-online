(()=>{
const css=document.createElement("style");css.textContent=`
#view{position:fixed;left:0;right:0;top:0;bottom:var(--nh,80px);z-index:3;overflow:hidden;touch-action:none;background:linear-gradient(#7fc3f3,#bfe2f7 45%,#fbead3 80%,#fdf1e0)}
#view .map{position:absolute;left:0;top:0;width:1680px;height:1434px;max-width:none;transform-origin:0 0}
#view.live .map{transition:transform .7s cubic-bezier(.4,0,.2,1)}
#view .pad{transition:opacity .4s}#view.intro .pad{opacity:0;pointer-events:none}
#view .top{position:absolute;left:14px;right:14px;top:calc(env(safe-area-inset-top,0px) + 10px);display:flex;justify-content:space-between;align-items:flex-start;gap:8px;color:#12385c;line-height:1.3;text-shadow:0 0 6px #fff,0 0 3px #fff;pointer-events:none}
#view .name{font-size:28px;line-height:1.1;white-space:nowrap;color:#a62a23;letter-spacing:.08em}
#view #ck{font-size:34px}#view #dt{font-size:13px}
#view #gl{flex:none;white-space:nowrap;position:static!important;margin:0!important;padding:6px 10px!important;border-radius:12px!important;background:#ffffffb8!important;font-size:13px!important;text-align:right}
#view .pad{position:absolute;left:0;right:0;bottom:12px;display:grid;grid-template-columns:90px minmax(124px,180px) 90px;grid-template-rows:38px 58px 38px;gap:8px 6px;justify-content:center;align-items:center;justify-items:center}
#view .pad button{white-space:nowrap;display:flex;align-items:center;justify-content:center;gap:2px;height:36px;min-width:76px;padding:0 6px;border-radius:12px;border:1.5px solid #c99a3c;background:#fffaeccc;color:#7a3b1d;font-size:14px;box-shadow:0 3px 10px #7a4a1c33;-webkit-backdrop-filter:blur(6px);backdrop-filter:blur(6px)}
#view .pad svg{background:none;border:0;width:16px;height:16px;fill:none;stroke:#b4322a;stroke-width:3;stroke-linecap:round;stroke-linejoin:round}
#view .pad [aria-label^="往右"] svg{order:2}
#view .pad .go2{width:100%;height:56px;border-radius:99px;font-size:22px;letter-spacing:.14em;text-indent:.14em;color:#fff8e0;border:3px solid #f3c95c;background:linear-gradient(#e2574a,#b4322a 60%,#9a2620);box-shadow:inset 0 0 0 2px #fff4,0 5px 0 #7a1c17,0 9px 18px #0004;text-shadow:0 2px 2px #0005}
#view .pad button:active{transform:scale(.95)}
#view .pad button:disabled{visibility:hidden}
body.home{overflow:hidden}
header{display:none}
body:not(.home) main{padding-top:0}
.isle{position:sticky;top:0;z-index:3;display:grid;grid-template-columns:88px minmax(0,1fr) 88px;align-items:center;margin:0 -16px 8px;padding:calc(env(safe-area-inset-top,0px) + 7px) 12px 7px;background:#79c1f7f5}
body.home .isle{display:none}
.isle button{justify-self:start;display:flex;align-items:center;gap:2px;height:44px;padding:0 14px 0 8px;border:2px solid #17397c;border-radius:99px;background:#fbfdff;color:#17397c;font-size:16px;white-space:nowrap}
.isle svg{width:20px;height:20px;background:none;border:0;fill:none;stroke:currentColor;stroke-width:2.6;stroke-linecap:round;stroke-linejoin:round}
.isle #st{margin:0;font-size:13px;line-height:1.35}
#view .brand{display:flex;align-items:center;gap:6px}
#view .logo{width:66px!important;height:auto;flex:none;background:none;border:0;filter:drop-shadow(0 0 4px #fff)}
@media(prefers-reduced-motion:reduce){#view.live .map{transition:none}}`;
document.head.append(css);
const I={f:{x:835,y:805,name:"籤挑萬選",left:"p",right:"m",down:"g",ul:"d",ur:"n"},d:{x:545,y:345,name:"不忘島",right:"n",dr:"f"},n:{x:1108,y:345,name:"每日報島",left:"d",dl:"f"},p:{x:268,y:945,name:"忘憂林",right:"f"},m:{x:1390,y:895,name:"百萬富翁",left:"f"},g:{x:835,y:1210,name:"遊戲島",up:"f"}};
const SHORT={f:"籤挑萬選",p:"忘憂林",m:"百萬富翁",g:"遊戲",n:"每日報島",d:"不忘島"};
for(const [t,o,n] of [["f","抽籤","籤挑萬選"],["p","寵物","忘憂林"],["m","記帳","百萬富翁"]]){const b=document.querySelector(`[data-t="${t}"]`);if(!b)continue;const w=document.createTreeWalker(b,NodeFilter.SHOW_TEXT);let x;while(x=w.nextNode())x.nodeValue=x.nodeValue.replace(o,n)}
const h=document.getElementById("h"),ck=document.getElementById("ck"),dt=document.getElementById("dt"),gl=document.getElementById("gl");
const mk=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x)e.textContent=x;return e};
const view=mk("div");view.id="view";const map=mk("img","map");map.src="islands-2.webp";map.alt="六座浮島";map.draggable=false;
const top=mk("div","top"),left=mk("div");const brand=mk("div","brand"),logo=document.querySelector("header svg");
if(logo)logo.classList.add("logo");
brand.append(mk("div","name","忘憂園"));if(logo)brand.append(logo);left.append(brand,ck,dt);top.append(left,gl);
const pad=mk("div","pad");let cur="f";
const btn=(label,aria,col,row,c)=>{const b=mk("button",c,label);b.setAttribute("aria-label",aria);b.style.gridColumn=col;b.style.gridRow=row;pad.append(b);return b};
const dirs={up:btn("▲","往上",2,1),left:btn("◀","往左",1,2),right:btn("▶","往右",3,2),down:btn("▼","往下",2,3),ul:btn("","往左上",1,1),ur:btn("","往右上",3,1),dl:btn("","往左下",1,3),dr:btn("","往右下",3,3)};
const go=btn("","進入",2,2,"go2");
const P={up:"M6 15l6-6 6 6",down:"M6 9l6 6 6-6",left:"M15 6l-6 6 6 6",right:"M9 6l6 6-6 6",ul:"M7 16V7h9M7 7l10 10",ur:"M8 7h9v9M17 7L7 17",dl:"M7 8v9h9M7 17L17 7",dr:"M8 17h9V8M17 17L7 7"};
for(const d in dirs)dirs[d].innerHTML=`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${P[d]}"/></svg><span></span>`;
// 開場：先看全景，再拉近到中央的島。圖解好碼才開始；每一格先算好交給瀏覽器播，載入其他程式時也不會卡
let at=null,zoom=null,end0="";
const css3=([x,y,k])=>`translate(${x}px,${y}px) scale(${k})`;
const wide=()=>{const W=view.clientWidth,H=view.clientHeight,w=map.offsetWidth,h=map.offsetHeight,k=Math.min(W/w,H*.86/h);return[(W-w*k)/2,(H-h*k)/2,k]};
function frames(){const a=wide(),n=30,out=[];for(let i=0;i<=n;i++){const t=i/n,e=t*t*t*(t*(6*t-15)+10),k=a[2]*(at[2]/a[2])**e,f=(k-a[2])/(at[2]-a[2]);out.push({transform:css3([a[0]+(at[0]-a[0])*f,a[1]+(at[1]-a[1])*f,k])})}return out}
async function intro(){let skip=false;try{skip=sessionStorage.getItem("app-skip");sessionStorage.removeItem("app-skip")}catch(e){}
let seen=0;try{seen=+sessionStorage.getItem("app-intro");sessionStorage.setItem("app-intro",Date.now())}catch(e){}
// 剛播過又被重新載入，就不再播一次
if(skip||Date.now()-seen<2e4||!at||h.hidden||!map.animate||matchMedia("(prefers-reduced-motion: reduce)").matches||wide()[2]>=at[2]*.95)return;
view.classList.add("intro");map.style.opacity=0;let stop=false;const end=()=>{stop=true;if(zoom)zoom.finish()};view.addEventListener("pointerdown",end);
try{const quit=new Promise(r=>setTimeout(r,2500)),ok=await Promise.race([map.decode().then(()=>true),quit]);
// 等其他程式和字型都就位、畫面大小定下來再開始播
if(ok){await Promise.race([quit,Promise.all([document.fonts?.ready,document.readyState==="complete"||new Promise(r=>addEventListener("load",r,{once:true}))])]);await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))}
if(ok&&!stop&&!h.hidden){end0=css3(at);zoom=map.animate(frames(),{delay:900,duration:1800,fill:"both"});map.animate([{opacity:0},{opacity:1}],300);map.style.opacity="";await zoom.finished}}
catch(e){}
// 播到一半畫面高度變了（網址列收起來等），播完再慢慢移到新位置，不在中途跳
if(zoom){const z=zoom;zoom=null;const to=css3(at);map.style.transform=end0;z.cancel();if(to!==end0){map.getBoundingClientRect();view.classList.add("live");map.style.transform=to}}
map.style.opacity="";view.removeEventListener("pointerdown",end);view.classList.remove("intro")}
function draw(){const s=I[cur],W=view.clientWidth,H=view.clientHeight;if(!W)return;const k=Math.min(W/470,H/600);
at=[W/2-s.x*k,H*.47-s.y*k,k];if(!zoom)map.style.transform=css3(at);

go.textContent=s.name;for(const d in dirs){dirs[d].disabled=!s[d];if(s[d])dirs[d].querySelector("span").textContent=SHORT[s[d]]}}

const move=d=>{if(I[cur][d]&&!view.classList.contains("intro")){view.classList.add("live");cur=I[cur][d];draw()}};
for(const d in dirs)dirs[d].onclick=()=>move(d);
go.onclick=()=>{tab(cur);scrollTo(0,0)};
let p=null;view.onpointerdown=e=>p=e.target.closest("button")?null:[e.clientX,e.clientY];
view.onpointerup=e=>{if(!p)return;const x=e.clientX-p[0],y=e.clientY-p[1];p=null;if(Math.max(Math.abs(x),Math.abs(y))<40)return;const s=I[cur],side=Math.abs(x)>Math.abs(y);
// 後排兩座島在斜角：往下滑看手指偏哪邊，往上滑就回到籤挑萬選
move(side?(x<0?"right":"left"):y<0?(s.down?"down":s.dr?"dr":"dl"):(s.up?"up":x>=0?"ul":"ur"))};
// 每一頁左上角的「島嶼」：跟原本最上面那行字放在同一列，往下捲也看得到
const bar=mk("div","isle"),home=mk("button","","島嶼");home.type="button";home.insertAdjacentHTML("afterbegin",'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>');home.setAttribute("aria-label","回到島嶼");
home.onclick=()=>{tab("h");scrollTo(0,0)};const note=document.getElementById("st");document.querySelector("main").prepend(bar);bar.append(home);if(note)bar.append(note);
view.append(map,top,pad);h.replaceChildren(view);
const nav=document.querySelector("nav"),header=document.querySelector("header");
function fit(){document.body.classList.toggle("home",!h.hidden);view.style.setProperty("--nh",nav.offsetHeight+"px");draw()}
new ResizeObserver(fit).observe(view);
new MutationObserver(fit).observe(h,{attributes:true,attributeFilter:["hidden"]});
addEventListener("resize",()=>{if(!zoom)view.classList.remove("live");fit()});fit();
document.getElementById("boot")?.remove();window.introDone=intro();
// 遊戲全螢幕：選了遊戲就鋪滿畫面，只留底部按鈕；再點一次「遊戲」回選單
const fr=document.getElementById("gf");
if(fr){const st=document.createElement("style");st.textContent=`
nav svg{background:none!important;border:0!important}
body.gaming{overflow:hidden;-webkit-user-select:none;user-select:none;-webkit-touch-callout:none}
body.gaming #gf{position:fixed;left:0;top:env(safe-area-inset-top,0px);width:100%;height:calc(100% - var(--nh,80px) - env(safe-area-inset-top,0px))!important;min-height:0!important;border:0;border-radius:0;z-index:4}`;document.head.append(st);
const full=()=>{document.body.style.setProperty("--nh",nav.offsetHeight+"px");document.body.classList.toggle("gaming",!fr.hidden)};
new MutationObserver(full).observe(fr,{attributes:true,attributeFilter:["hidden"]});addEventListener("resize",full);
fr.addEventListener("load",()=>{const d=fr.contentDocument;if(!d||!d.body)return;const c=d.createElement("style");
c.textContent="*{-webkit-user-select:none!important;user-select:none!important;-webkit-touch-callout:none!important;-webkit-tap-highlight-color:transparent}input,textarea{-webkit-user-select:text!important;user-select:text!important}";d.head.append(c);
const stop=e=>{if(!e.target.closest?.("input,select,textarea"))e.preventDefault()};d.addEventListener("selectstart",stop);d.addEventListener("contextmenu",stop);d.addEventListener("dblclick",stop)});
document.querySelector('nav [data-t="g"]').addEventListener("click",()=>{if(!fr.hidden){tab("h");tab("g")}});full()}
})();
