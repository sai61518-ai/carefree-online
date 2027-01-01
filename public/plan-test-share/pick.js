// 幫我選：每日一籤頁裡的「選擇輪盤」和「數字抽籤」。資料存在 items.pick，跟著匯出備份走
(()=>{
const f=$("f");if(!f)return;
const MAXO=30,MAXG=30,MAXLEN=20,TOP=9999;
const DEF={k:"pk",cur:"g1",g:[
 {id:"g1",n:"早餐吃什麼",o:["蛋餅","飯糰","三明治","鐵板麵","蘿蔔糕","燒餅油條"],x:[]},
 {id:"g2",n:"晚餐吃什麼",o:["火鍋","便當","牛肉麵","壽司","水餃","咖哩飯","鹹酥雞"],x:[]},
 {id:"g3",n:"去哪玩",o:["海邊","爬山","逛夜市","看電影","動物園","在家耍廢"],x:[]}],ex:false,lo:1,hi:50,q:1,nex:false,nx:[]};
const data=()=>{const d=items.pick;return JSON.parse(JSON.stringify(d&&Array.isArray(d.g)?{...DEF,...d}:DEF))};
const put=d=>save("pick",d);
const group=d=>d.g.find(x=>x.id===d.cur)||d.g[0];
// 公平亂數 0..n-1
const rnd=n=>{const a=new Uint32Array(1),m=4294967296-4294967296%n;do crypto.getRandomValues(a);while(a[0]>=m);return a[0]%n};
const calm=()=>matchMedia("(prefers-reduced-motion: reduce)").matches;
const css=document.createElement("style");css.textContent=`
#pt{display:flex;gap:6px;margin:0 0 10px}
#pt button{flex:1 1 0;min-height:42px;padding:4px 0;white-space:nowrap;border-radius:99px;font-size:16px}
#pt button[aria-pressed=true]{background:#1f4c9a;color:#fff;border-color:#1f4c9a}
#pt #pq{flex:0 0 42px}
body.picking main{padding-bottom:calc(92px + env(safe-area-inset-bottom,0px))}
.pk [hidden]{display:none!important}
.pk .r1{display:flex;gap:6px;margin:0 0 8px}.pk .r1 select{flex:1 1 0;min-height:42px;border-radius:10px;font-size:17px}
.pk button{min-height:42px;border-radius:10px;white-space:nowrap}.pk button:disabled{opacity:.5}
.pk canvas{display:block;margin:0 auto;width:clamp(200px,calc(100dvh - 366px - env(safe-area-inset-bottom,0px) - env(safe-area-inset-top,0px)),min(100%,430px));aspect-ratio:1;cursor:pointer;-webkit-tap-highlight-color:transparent}
.pk .res{min-height:46px;display:flex;align-items:center;justify-content:center;line-height:1.25;margin:4px 0;font-size:16px;color:var(--mut);overflow-wrap:anywhere}
.pk .res.hit{font-size:28px;color:var(--red)}
.pk .big{display:block;width:100%;max-width:430px;margin:0 auto;min-height:50px;font-size:20px;border-radius:99px;letter-spacing:.1em}
.pk .r2{display:flex;justify-content:center;align-items:center;gap:12px;min-height:42px;margin-top:6px;font-size:15px}
.pk .r2 label{display:flex;align-items:center;gap:8px;min-height:42px}.pk .r2 input{width:20px;height:20px;margin:0;accent-color:#1f4c9a}
.pk .r2 button{padding:0 12px;min-height:36px;font-size:15px}
.pk .bx{background:var(--card);border-radius:18px;padding:14px;text-align:left;box-shadow:0 3px 0 #a9cfe8}
.pk .bx input{width:100%;min-height:44px;border-radius:10px;font-size:17px}
.pk .bx .ln{display:flex;gap:6px;margin:4px 0 10px}.pk .bx .ln input{flex:1}
.pk .chips{display:flex;flex-wrap:wrap;gap:8px;max-height:calc(100dvh - 440px);min-height:92px;overflow:auto;align-content:flex-start;padding:2px}
.pk .chip{display:flex;max-width:100%;background:#fff3cf;color:#4d3900;border-radius:99px;overflow:hidden}
.pk .chip button{background:none;border:0;color:inherit;min-height:40px;padding:0 4px 0 14px;overflow:hidden;text-overflow:ellipsis}
.pk .chip button+button{padding:0 14px 0 8px;flex:none;color:#a62a23}
.pk .chip.on{background:#f3c95c}
.pk .msg{min-height:26px;margin:6px 0;font-size:15px;color:var(--red)}
.pk .ft{display:flex;gap:6px}.pk .ft button{flex:1}
.pk .nr{display:flex;align-items:center;justify-content:center;gap:8px;font-size:17px;margin:0 0 10px;white-space:nowrap}
.pk .nr input{width:84px;min-height:44px;text-align:center;border-radius:10px;font-size:19px}
.pk .nr button{width:46px;font-size:22px;padding:0}.pk .nr b{min-width:34px;text-align:center;font-size:22px}
.pk .balls{display:flex;flex-wrap:wrap;justify-content:center;align-content:center;gap:10px;min-height:clamp(150px,calc(100dvh - 470px),300px);margin:6px 0}
.pk .ball{min-width:58px;height:58px;padding:0 10px;border-radius:99px;display:flex;align-items:center;justify-content:center;font-size:25px;background:#b4322a;color:#fff;border:3px solid #f3c95c;font-variant-numeric:tabular-nums}
.pk .balls.one .ball{min-width:130px;height:130px;font-size:52px}
.pk .balls.many .ball{min-width:44px;height:44px;font-size:18px;border-width:2px}
.pk .old{font-size:14px;color:var(--mut);max-height:44px;overflow:auto;overflow-wrap:anywhere}
#ph{border:0;border-radius:18px;padding:18px;max-width:min(92vw,420px);color:var(--ink);background:var(--card);line-height:1.6}
#ph::backdrop{background:#0b2036aa}#ph p{margin:0 0 10px}#ph button{width:100%;min-height:44px;border-radius:99px}`;
document.head.append(css);
const btn=(x,c,fn)=>{const b=el("button",x,c);b.type="button";b.onclick=fn;return b};
const inp=(t,a)=>{const i=document.createElement("input");i.type=t;i.setAttribute("aria-label",a);return i};
const div=(c,...k)=>{const d=el("div","",c);d.append(...k);return d};
const chk=(x,fn)=>{const l=el("label",""),i=inp("checkbox",x);i.onchange=()=>fn(i.checked);l.append(i,x);return[l,i]};

// 上方分頁
const daily=el("div","");daily.append(...f.childNodes);
const wheel=el("div","","pk"),num=el("div","","pk"),bar=el("div","");bar.id="pt";
const pages=[["每日一籤",daily],["選擇輪盤",wheel],["數字抽籤",num]];let page=0;
// 這兩頁盡量一個畫面看完：「資料只存在…」那行先收起來，存檔失敗的訊息照樣顯示
const mark=()=>{const on=page>0&&!f.hidden;document.body.classList.toggle("picking",on);$("st").hidden=on&&/^(資料|讀取)/.test($("st").textContent)};
function go(i){page=i;pages.forEach(([,p],j)=>{p.hidden=j!==i;bar.children[j].setAttribute("aria-pressed",j===i)});mark();if(i)refresh();scrollTo(0,0)}
pages.forEach(([n],i)=>bar.append(btn(n,"",()=>go(i))));
const help=document.createElement("dialog");help.id="ph";help.setAttribute("aria-label","說明");
for(const[a,b]of[["選擇輪盤","選一個組別，按「開始轉」或直接點輪盤。按「編輯」可以改名、加減選項，按「＋」建立自己的組別。"],["數字抽籤","填好範圍和一次要抽幾個，再按「抽」。同一次抽出的數字不會重複。"],["抽過的不再出現","打勾後，抽中的會先拿掉，適合排順序或分配工作。按「重來」就全部放回去。"],["資料","組別存在這台手機裡，「匯出備份」時會一起帶走。"]]){const p=el("p","");p.append(el("b",a),document.createElement("br"),b);help.append(p)}
help.append(btn("知道了","go",()=>help.close()));help.onclick=e=>{if(e.target===help)help.close()};
const q=btn("？","",()=>help.showModal());q.id="pq";q.setAttribute("aria-label","說明");bar.append(q);
f.append(bar,daily,wheel,num,help);

// ── 選擇輪盤 ──
const COL=[["#b4322a","#fff"],["#f3c95c","#3d2c00"],["#1f4c9a","#fff"],["#fff3cf","#4d3900"],["#2f7a4c","#fff"],["#f29a2e","#3d2200"],["#6a3fa0","#fff"],["#bfe2f7","#14324a"]];
const FONT="Huninn,'PingFang TC','Noto Sans TC',sans-serif",S=860,C=S/2,R=392;
let shown=[],rot=0,spin=false,edit=null,face=null,loaded="";
const sel=document.createElement("select");sel.setAttribute("aria-label","組別");
const bE=btn("編輯","",()=>open(group(data()))),bN=btn("＋","",()=>open(null));bN.setAttribute("aria-label","新增組別");
const cv=document.createElement("canvas");cv.width=cv.height=S;cv.setAttribute("role","img");
const res=el("div","","res");res.setAttribute("role","status");
const bGo=btn("開始轉","go big",turn);cv.onclick=()=>turn();
const[lx,cx]=chk("抽過的不再出現",async v=>{const d=data();d.ex=v;d.g.forEach(g=>g.x=[]);await put(d);reset()});
const left=el("span",""),bR=btn("重來","",async()=>{const d=data();group(d).x=[];await put(d);reset()});
const play=div("",div("r1",sel,bE,bN),cv,res,bGo,div("r2",lx,left,bR)),form=div("bx");form.hidden=true;
wheel.append(play,form);
const pool=(d,g)=>d.ex?g.o.filter(x=>!g.x.includes(x)):g.o;
function paint(){face=document.createElement("canvas");face.width=face.height=S;const c=face.getContext("2d"),n=shown.length,st=2*Math.PI/n;c.translate(C,C);
 for(let i=0;i<n;i++){const[bg,fg]=COL[n>1&&i===n-1&&i%8===0?3:i%8];
  c.beginPath();if(n>1)c.moveTo(0,0);c.arc(0,0,R,i*st-Math.PI/2,(i+1)*st-Math.PI/2);c.closePath();c.fillStyle=bg;c.fill();if(n>1){c.strokeStyle="#fffaf0";c.lineWidth=5;c.stroke()}
  // 字沿著半徑寫，太長先縮小，再不行才截短
  c.save();c.rotate((i+.5)*st-Math.PI/2);c.fillStyle=fg;c.textAlign="right";c.textBaseline="middle";const L=R-118;const arc=n<3?400:R*.62*st*.8,max=Math.min(58,Math.max(24,arc)),fit=t=>{c.font=max+"px "+FONT;return Math.min(max,max*L/c.measureText(t).width)};
  let ls=[shown[i]],z=fit(ls[0]);const a=[...shown[i]],m=Math.ceil(a.length/2);
  if(z<42&&a.length>5){const two=[a.slice(0,m).join(""),a.slice(m).join("")],y=Math.min(...two.map(fit),arc/2.1);if(y>z){ls=two;z=y}}
  z=Math.max(Math.min(32,max),z);c.font=z+"px "+FONT;
  ls=ls.map(t=>{if(c.measureText(t).width<=L+1)return t;while(t&&c.measureText(t+"…").width>L)t=[...t].slice(0,-1).join("");return t+"…"});
  ls.forEach((t,j)=>c.fillText(t,R-24,2+(j-(ls.length-1)/2)*z*1.1));c.restore()}
 c.beginPath();c.arc(0,0,R+9,0,7);c.strokeStyle="#c9962f";c.lineWidth=20;c.stroke();
 for(let i=0;i<24;i++){c.beginPath();c.arc(Math.cos(i*Math.PI/12)*(R+9),Math.sin(i*Math.PI/12)*(R+9),5,0,7);c.fillStyle="#fff3cf";c.fill()}}
function frame(){const c=cv.getContext("2d");c.clearRect(0,0,S,S);c.save();c.translate(C,C);c.rotate(rot);c.drawImage(face,-C,-C);c.restore();
 c.beginPath();c.arc(C,C,58,0,7);c.fillStyle="#fffaf0";c.fill();c.strokeStyle="#c9962f";c.lineWidth=9;c.stroke();
 c.fillStyle="#b4322a";c.beginPath();c.ellipse(C,C+14,21,17,0,0,7);c.fill();for(const[x,y]of[[-29,-6],[-11,-23],[11,-23],[29,-6]]){c.beginPath();c.ellipse(C+x,C+y,8,11,0,0,7);c.fill()}
 c.beginPath();c.moveTo(C-34,4);c.lineTo(C+34,4);c.lineTo(C,78);c.closePath();c.fillStyle="#b4322a";c.fill();c.strokeStyle="#fffaf0";c.lineWidth=7;c.lineJoin="round";c.stroke()}
function say(t,hit){res.textContent=t;res.classList.toggle("hit",!!hit)}
function state(){const d=data(),g=group(d),p=pool(d,g);sel.replaceChildren(...d.g.map(x=>{const o=el("option",x.n);o.value=x.id;return o}));sel.value=g.id;cx.checked=d.ex;
 left.hidden=bR.hidden=!d.ex||!g.x.length;left.textContent="剩 "+p.length+" 個";
 bGo.textContent=spin?"轉動中…":!p.length?"全部放回，重新開始":res.classList.contains("hit")?"再轉一次":"開始轉";
 for(const x of[sel,bE,bN,cx,bR,bGo])x.disabled=spin;cv.setAttribute("aria-label","輪盤，選項有："+shown.join("、"))}
function reset(){const d=data(),g=group(d);shown=pool(d,g);if(!shown.length)shown=g.o;rot=0;say("猶豫什麼，轉就對了");paint();frame();state();
 const t=shown.join("");if(t!==loaded&&document.fonts?.load){loaded=t;document.fonts.load("40px Huninn",t).then(()=>{if(!spin&&loaded===t){paint();frame()}},()=>{})}}
sel.onchange=async()=>{const d=data();d.cur=sel.value;await put(d);reset()};
async function turn(){if(spin||edit)return;const d=data(),g=group(d),p=pool(d,g);
 if(!p.length){g.x=[];await put(d);return reset()}
 spin=true;if(p.join("\n")!==shown.join("\n")){shown=p;rot=0;paint()}
 const n=shown.length,i=rnd(n),st=2*Math.PI/n,T=2*Math.PI,a=((rot%T)+T)%T,to=T*(5+rnd(2))-(i+.5+(rnd(701)-350)/1000)*st,ms=calm()?0:4200,t0=performance.now();
 say("…");state();
 await new Promise(ok=>{const step=t=>{const u=ms?Math.min(1,Math.max(0,(t-t0)/ms)):1;rot=a+(to-a)*(1-(1-u)**4);frame();u<1?requestAnimationFrame(step):ok()};requestAnimationFrame(step)});
 // 轉的時候資料可能變了（例如匯入），所以重新讀一次再記
 const e=data(),h=e.g.find(x=>x.id===g.id);if(e.ex&&h&&h.o.includes(shown[i])){h.x.push(shown[i]);await put(e)}
 spin=false;say("就決定是「"+shown[i]+"」",true);state()}

// 編輯組別
function open(g){const d=data();if(!g&&d.g.length>=MAXG)return say("最多 "+MAXG+" 組，先刪掉不用的");
 edit={id:g?g.id:null,o:g?[...g.o]:[],at:-1};play.hidden=true;form.hidden=false;
 const name=inp("text","組別名稱"),add=inp("text","選項"),chips=el("div","","chips"),msg=el("div","","msg"),bA=btn("加入","go",()=>{take();add.focus()}),cnt=el("b","");
 msg.setAttribute("role","status");name.maxLength=add.maxLength=MAXLEN;name.placeholder="例如：中午吃什麼";add.placeholder="打一個選項";add.enterKeyHint="done";name.value=name.defaultValue=g?g.n:"";
 // 一次貼好幾個也可以，用頓號、逗號或換行分開
 add.onpaste=e=>{const t=e.clipboardData?.getData("text")||"";if(/[、，,\n]/.test(t)){e.preventDefault();add.value="";take(t)}};
 function take(t=add.value){const w=[...new Set(t.split(/[、，,\n]/).map(x=>[...x.trim()].slice(0,MAXLEN).join("")).filter(Boolean))];msg.textContent="";if(!w.length)return true;
  const others=edit.o.filter((_,i)=>i!==edit.at),fresh=w.filter(x=>!others.includes(x));
  if(!fresh.length){msg.textContent="「"+w[0]+"」已經有了";return false}
  if(others.length+fresh.length>MAXO){msg.textContent="一組最多 "+MAXO+" 個選項";return false}
  if(edit.at>=0)edit.o.splice(edit.at,1,...fresh);else edit.o.push(...fresh);edit.at=-1;add.value="";list();return true}
 function list(){bA.textContent=edit.at>=0?"改好":"加入";cnt.textContent="選項（"+edit.o.length+" 個，點一下可以改字）";
  chips.replaceChildren(...edit.o.map((x,i)=>{const c=div("chip"+(i===edit.at?" on":""),btn(x,"",()=>{edit.at=i;add.value=x;msg.textContent="";list();add.focus()}),btn("✕","",()=>{edit.o.splice(i,1);if(edit.at>=0){edit.at=-1;add.value=""}list()}));c.lastChild.setAttribute("aria-label","刪除"+x);return c}))}
 const enter=(i,fn)=>i.onkeydown=e=>{if(e.key==="Enter"&&!e.isComposing&&e.keyCode!==229){e.preventDefault();fn()}};enter(add,()=>take());enter(name,()=>add.focus());
 const close=()=>{edit=null;form.hidden=true;form.replaceChildren();play.hidden=false;reset();scrollTo(0,0)};
 const ok=btn("儲存","go",async()=>{const n=name.value.trim();if(!take())return;if(!n){msg.textContent="幫這一組取個名字";return name.focus()}
  if(edit.o.length<2){msg.textContent="至少要有 2 個選項";return add.focus()}
  const d=data(),h=d.g.find(x=>x.id===edit.id);if(h){h.n=n;h.o=edit.o;h.x=h.x.filter(x=>h.o.includes(x));d.cur=h.id}else{const id=uid();d.g.push({id,n,o:edit.o,x:[]});d.cur=id}
  if(await put(d))close();else msg.textContent="儲存失敗，請再試一次"});
 const ft=div("ft",btn("取消","",close));
 if(g)ft.append(btn("刪除這組","",async e=>{const b=e.currentTarget,d=data();if(d.g.length<2)return msg.textContent="至少要留一組";if(b.textContent!=="確定刪除")return b.textContent="確定刪除";d.g=d.g.filter(x=>x.id!==g.id);d.cur=d.g[0].id;if(await put(d))close()}));
 ft.append(ok);form.replaceChildren(el("b","組別名稱"),div("ln",name),cnt,div("ln",add,bA),chips,msg,ft);list();scrollTo(0,0)}

// ── 數字抽籤 ──
let roll=false,out=[];
const lo=inp("number","從幾號"),hi=inp("number","到幾號");for(const i of[lo,hi]){i.inputMode="numeric";i.min=0;i.max=TOP}
const qn=el("b",""),bm=btn("−","",()=>step(-1)),bp=btn("＋","",()=>step(1));bm.setAttribute("aria-label","少抽一個");bp.setAttribute("aria-label","多抽一個");
const balls=el("div","","balls"),nm=el("div","","msg c");nm.setAttribute("role","status");
const bD=btn("抽","go big",draw),old=el("div","","old");
const[ln,cn]=chk("抽過的不再出現",async v=>{const d=data();d.nex=v;d.nx=[];await put(d);nstate()});
const nl=el("span",""),nR=btn("重來","",async()=>{const d=data();d.nx=[];await put(d);out=[];show();nstate()});
num.append(div("nr","從",lo,"到",hi),div("nr","一次抽",bm,qn,bp,"個"),balls,nm,bD,div("r2",ln,nl,nR),old);
const free=d=>{const u=new Set(d.nex?d.nx:[]),a=[];for(let i=d.lo;i<=d.hi;i++)if(!u.has(i))a.push(i);return a};
function show(v=out){balls.className="balls"+(v.length<2?" one":v.length>9?" many":"");balls.replaceChildren(...(v.length?v:["？"]).map(x=>el("span",String(x),"ball")))}
function nstate(){const d=data(),r=free(d).length;if(document.activeElement!==lo)lo.value=lo.defaultValue=d.lo;if(document.activeElement!==hi)hi.value=hi.defaultValue=d.hi;qn.textContent=d.q;cn.checked=d.nex;
 const u=d.nex&&d.nx.length>0;nl.hidden=nR.hidden=!u;nl.textContent="剩 "+r+" 個";old.textContent=u?"抽過："+d.nx.join("、"):"";
 bD.textContent=roll?"抽籤中…":!r?"全部放回，重新開始":out.length?"再抽一次":"抽";for(const x of[lo,hi,bm,bp,cn,nR,bD])x.disabled=roll}
async function step(n){const d=data(),v=d.q+n;nm.textContent="";if(v<1)return;if(v>20||v>d.hi-d.lo+1)return nm.textContent=v>20?"一次最多抽 20 個":"範圍裡沒有那麼多數字";d.q=v;await put(d);nstate()}
// 回傳 false 代表範圍填錯
async function range(){const a=lo.value===""?NaN:+lo.value,b=hi.value===""?NaN:+hi.value,ok=x=>Number.isInteger(x)&&x>=0&&x<=TOP;nm.textContent="";
 if(!ok(a)||!ok(b)){nm.textContent="請填 0 到 "+TOP+" 的整數";return false}if(a>=b){nm.textContent="後面的數字要比前面大";return false}
 const d=data();if(a===d.lo&&b===d.hi)return true;d.lo=a;d.hi=b;d.nx=[];d.q=Math.min(d.q,b-a+1);await put(d);out=[];show();nstate();return true}
lo.onchange=hi.onchange=range;
async function draw(){if(roll||!await range()||roll)return;const d=data(),a=free(d);
 if(!a.length){d.nx=[];await put(d);out=[];show();return nstate()}
 if(a.length<d.q)return nm.textContent="只剩 "+a.length+" 個，請把一次抽的個數調少";
 roll=true;nstate();const src=[...a],v=[];for(let i=0;i<d.q;i++)v.push(a.splice(rnd(a.length),1)[0]);
 if(!calm())for(let i=0;i<12;i++){show(v.map(()=>src[rnd(src.length)]));await new Promise(r=>setTimeout(r,50+i*9))}
 const e=data();if(e.nex){e.nx.push(...v);await put(e)}
 roll=false;out=v;show();nm.textContent="";nstate()}

function refresh(){mark();if(page===1&&!spin&&!edit){const d=data(),g=group(d);if(shown.length&&g.id===sel.value&&shown.every(x=>g.o.includes(x)))state();else reset()}if(page===2&&!roll){if(!balls.children.length)show();nstate()}}
const r0=render;render=function(){r0();refresh()};
// 從島嶼或下方選單進來先看每日一籤；正在編輯組別時留在原頁
const t0=tab;tab=t=>{t0(t);if(t==="f"&&!edit&&!spin&&!roll)go(0);else mark()};
go(0);
})();
