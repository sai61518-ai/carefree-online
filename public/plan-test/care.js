// 餵食紀錄：餵食、脫皮、拉屎、拒食。每隻每天一筆，存成 v-名字-日期 {k:"v",pet,d,x:"f,p"}，跟著原本的備份一起匯出
(()=>{
// 符號照主人原本的記法：打圈、打星、打勾、打叉
const T=[["f","○","餵食"],["s","★","脫皮"],["p","✓","拉屎"],["r","✕","拒食"]];
const css=el("style",`
#care .bar2{display:flex;gap:6px;align-items:center;margin:8px 0}#care .bar2 input,#care .bar2 b{flex:1;text-align:center}#care .bar2 button{min-width:44px;min-height:44px}#care .bar2 input{min-height:44px}
#care .pr{display:flex;gap:6px;align-items:center;border-bottom:1px solid var(--line);padding:7px 0}
#care .pn{flex:1;text-align:left;border:0;background:none;padding:4px 0;line-height:1.35;min-height:44px}#care .pn b{text-decoration:underline;text-decoration-color:var(--line);text-underline-offset:4px}#care .pn small{display:block;font-size:12px}
#care .pn .lk{color:var(--red);white-space:nowrap}
#care .rec b{color:var(--red);margin-right:3px}#care .rec span+span{white-space:normal}#care .rec i{font-style:normal;margin-left:10px;white-space:nowrap}
#care .tg{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;width:46px;height:50px;flex:none;padding:0;border-radius:12px;font-size:20px;line-height:1.1;touch-action:manipulation}
#care .tg small{font-size:11px;line-height:1;color:inherit}#care .tg span{font-weight:700}#care .tg[aria-pressed=false] span{opacity:.4}#care .tg[aria-pressed=true]{background:#f3c95c;color:#17397c;border-color:#b0801f;font-weight:700}
#care .four{display:flex;gap:8px}#care .four .tg{flex:1;height:60px;font-size:24px}
#care .cal{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:3px;text-align:center}#care .cal small{font-size:12px}
#care .day{height:58px;padding:3px 0;display:flex;flex-direction:column;align-items:center;justify-content:flex-start;font-size:12px;line-height:1.2;border-radius:8px}#care .day span{font-size:14px;font-weight:700;color:var(--red);line-height:1.3;width:34px;letter-spacing:0;overflow-wrap:anywhere}#care .bar2 button:disabled{opacity:.35}
#care .day[aria-pressed=true]{background:var(--card);color:var(--ink);border:2px solid var(--red)}#care .day:disabled{opacity:.35}
#ptabs button{min-height:46px;border-radius:99px;font-weight:700}`);document.head.append(css);
const str=t=>t.getFullYear()+"-"+p2(t.getMonth()+1)+"-"+p2(t.getDate()),real=()=>str(new Date());
const shift=(d,n)=>{const[y,m,x]=d.split("-").map(Number);return str(new Date(y,m-1,x+n,12))};
const gap=d=>Math.round((new Date(real())-new Date(d))/864e5);
const S={on:false,d:real()};
const id=(n,d)=>"v-"+n+"-"+d,got=(n,d)=>(items[id(n,d)]?.x||"").split(",").filter(Boolean);
const ago=d=>{const n=gap(d);return n<=0?"今天":n===1?"昨天":n+" 天前"};
const last=(n,k)=>all("v").filter(v=>v.pet===n&&v.x.split(",").includes(k)).map(v=>v.d).sort().at(-1);
const ready=()=>!/讀取/.test($("st").textContent);
function toggle(n,k){if(!ready())return;const h=got(n,S.d),x=T.map(t=>t[0]).filter(t=>t===k?!h.includes(t):h.includes(t));return save(id(n,S.d),x.length?{k:"v",pet:n,d:S.d,x:x.join(",")}:null)}
const btns=n=>{const h=got(n,S.d);return T.map(([k,e,t])=>{const b=el("button","","tg");b.append(el("span",e),el("small",t));b.setAttribute("aria-label",n+" "+t);b.setAttribute("aria-pressed",h.includes(k));b.onclick=()=>toggle(n,k);return b})};
const act=(t,f,c,a)=>{const b=el("button",t,c);if(a)b.setAttribute("aria-label",a);b.onclick=f;return b};
const go=d=>{if(d&&d<=real())S.d=d;render()};
const label=d=>+d.slice(5,7)+"/"+ +d.slice(8)+(d===real()?"（今天）":"（週"+"日一二三四五六"[new Date(d+"T12:00").getDay()]+"）");

const box=el("div","");box.id="care";box.hidden=true;$("p").append(box);
function list(){
 const inp=el("input","");inp.type="date";inp.max=real();inp.value=S.d;inp.setAttribute("aria-label","紀錄日期");inp.onchange=()=>go(inp.value);
 const next=act("▶",()=>go(shift(S.d,1)),"","後一天");next.disabled=S.d>=real();
 const bar=el("div","","bar2");bar.append(act("◀",()=>go(shift(S.d,-1)),"","前一天"),inp,next);
 const ps=pets().filter(p=>p.s==="在養"),b=el("div","","box");
 b.append(el("h3",label(S.d)+"的紀錄"),el("small","點符號就記下來，再點一次取消。點名字看那隻的所有紀錄。"),...ps.map(p=>{
  const r=el("div","","pr"),n=act("",()=>{cur=p;S.more=false;render();scrollTo(0,0)},"pn"),f=last(p.n,"f");
  n.append(el("b",p.n),el("small",f?"吃："+ago(f):"還沒記過"),el("small","看紀錄 ›","lk"));r.append(n,...btns(p.n));return r}));
 return[bar,b]}
function one(){
 const n=cur.n,[y,m]=S.d.split("-").map(Number),mon=k=>{const e=dim(y,m-1+k),d=str(new Date(y,m-1+k,Math.min(+S.d.slice(8),e),12));go(d>real()?real():d)};
 const four=el("div","","four");four.append(...btns(n));
 const day=el("div","","box");day.append(el("h3",label(S.d)),four);
 const next=act("▶",()=>mon(1),"","下個月");next.disabled=S.d.slice(0,7)>=real().slice(0,7);
 const bar=el("div","","bar2");bar.append(act("◀",()=>mon(-1),"","上個月"),el("b",y+" 年 "+m+" 月"),next);
 const cal=el("div","","cal");cal.append(...[..."日一二三四五六"].map(t=>el("small",t)));
 for(let i=new Date(y,m-1,1).getDay();i--;)cal.append(el("i",""));
 for(let i=1;i<=dim(y,m-1);i++){const d=y+"-"+p2(m)+"-"+p2(i),h=got(n,d),b=act(i,()=>go(d),"day",[d,...T.filter(t=>h.includes(t[0])).map(t=>t[2])].join(" "));b.append(el("span",T.filter(t=>h.includes(t[0])).map(t=>t[1]).join("")));b.setAttribute("aria-pressed",d===S.d);b.disabled=d>real();cal.append(b)}
 const c=el("div","","box");c.append(bar,cal);
 const s=el("div","","box");s.append(el("h3","上一次"),...T.map(([k,e,t])=>{const d=last(n,k);return line(e+" "+t,d?label(d).replace(/（.*/,"")+"，"+ago(d):"還沒記過")}));
 const vs=all("v").filter(v=>v.pet===n).sort((a,b)=>b.d.localeCompare(a.d)),rec=el("div","","box");
 rec.append(el("h3","所有紀錄"+(vs.length?"（"+vs.length+" 天）":"")),...(S.more?vs:vs.slice(0,10)).map(v=>{const h=v.x.split(","),r=el("div","","it rec"),w=el("span","");
  w.append(...T.filter(t=>h.includes(t[0])).map(t=>{const i=el("i","");i.append(el("b",t[1]),t[2]);return i}));r.append(el("span",v.d.replaceAll("-","/")),w);return r}));
 if(!vs.length)rec.append(el("p","還沒有紀錄，點上面的符號記第一筆。"));
 if(vs.length>10&&!S.more){const b=act("顯示全部 "+vs.length+" 天",()=>{S.more=true;render()});b.style.cssText="width:100%;min-height:44px;margin-top:8px";rec.append(b)}
 return[act("回總覽",()=>{cur=null;render();scrollTo(0,0)}),el("h2",n),day,rec,c,s]}

// 忘憂林分兩頁：體重紀錄、餵食紀錄。選了哪隻寵物，兩頁共用（cur）
const tabs=el("div","","row");tabs.id="ptabs";
const tb=[["體重紀錄",false],["餵食紀錄",true]].map(([t,v])=>{const b=act(t,()=>{if(v&&!S.on)S.d=real();S.on=v;S.more=false;render();scrollTo(0,0)});tabs.append(b);return b});
$("p").prepend(tabs);
const base=render;render=function(){base();tb.forEach((b,i)=>b.setAttribute("aria-pressed",S.on===!!i));box.hidden=!S.on;if(S.on){$("po").hidden=$("pd").hidden=true;box.replaceChildren(...(cur?one():list()))}};
render();
})();
