(()=>{
// 汽車：百萬富翁的「汽車」分頁。加油算油耗，保養、停車等花費另外統計，不跟日常記帳混在一起看。
// 每筆存成 k:"car"：{t 項目,d,a 金額,km 里程表,l 公升,full 加滿,miss 上次漏記,n 備註,m 記帳那筆的 id}
// 勾「也記到記帳」時，另外產生一筆「支出・交通」（m），付款方式只存在那一筆；兩邊改金額、日期都會跟著改。
const TYPES=["保養","維修","停車","過路費","洗車","保險","稅金","其他"],FUEL="加油";
const num=(n,d=1)=>n.toLocaleString("zh-TW",{minimumFractionDigits:d,maximumFractionDigits:d}),km0=n=>Math.round(n).toLocaleString("zh-TW");
const md=d=>+d.slice(5,7)+"/"+ +d.slice(8);
const byDate=(a,b)=>a.d.localeCompare(b.d)||(a.km||1e9)-(b.km||1e9)||(a.at||0)-(b.at||0);
const cars=()=>all("car").sort(byDate);
// 油耗用「加滿到加滿」：兩次加滿之間跑的公里，除以這段期間加進去的油（含中間沒加滿的）
function segments(list){const out=[];let from=null,l=0,a=0;
 for(const x of list){if(x.t!==FUEL)continue;
  if(x.miss){from=null}
  if(from){l+=x.l;a+=x.a}
  if(x.full&&x.km){if(from&&x.km>from.km)out.push({id:x.id,d:x.d,km:x.km-from.km,l,a,v:(x.km-from.km)/l});from=x;l=a=0}}
 return out}
const total=s=>s.reduce((o,x)=>({km:o.km+x.km,l:o.l+x.l,a:o.a+x.a}),{km:0,l:0,a:0});
window.carCalc={segments,total};

document.head.append(el("style",`
#car .sum b{white-space:nowrap}#car .sum small{display:block;font-size:12px;line-height:1.3}
#car .two{display:flex;gap:6px;margin:4px 0 10px}#car .two button{flex:1;min-height:44px}
#car .on{background:#1f4c9a;border-color:#1f4c9a;color:#fff}
#car .fm{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}#car .fm label{display:block;font-size:14px;color:var(--mut)}#car .fm [hidden]{display:none}
#car .fm input,#car .fm select{display:block;width:100%;min-height:44px;font-size:16px;color:var(--ink)}#car .wide{grid-column:1/-1}
#car .fm label.ck{display:flex;align-items:center;gap:8px;min-height:40px;font-size:15px;line-height:1.35;color:var(--ink)}#car .fm .ck input{width:20px;height:20px;min-height:0;flex:none;margin:0}
#car .fm .go{min-height:46px}#car .say{margin:8px 0 0;min-height:1.6em}#car .say.bad{color:var(--red)}
#car .plot{position:relative}#car .plot svg{display:block;background:none;border:0;height:auto}#car .plot button{position:absolute;top:0;bottom:0;padding:0;border:0;border-radius:6px;background:transparent}
#car .yr{display:flex;align-items:center;gap:6px;margin-bottom:6px}#car .yr b{flex:1;text-align:center;font-size:18px}#car .yr button{min-width:44px;min-height:44px}#car .yr button:disabled{opacity:.35}
#car .bar{background:#2a78d6;border-radius:0 4px 4px 0;min-width:2px}#car .kind{padding:6px 0}#car .kind .it{border:0;padding:2px}
#car .rec{align-items:center}#car .rec>span:first-child{min-width:0;overflow-wrap:anywhere}#car .rec small{display:block;line-height:1.4}#car .rec .rt{text-align:right;flex:none}#car .rec .rt button{margin-left:4px;padding:5px 8px;font-size:13px;min-height:36px}#car .more{width:100%;min-height:44px;margin-top:8px}`));

const box=el("div","");box.id="car";window.carBox=box;
const tiles=el("div","","box sum"),form=el("div","","box"),chart=el("div","","box"),year=el("div","","box"),list=el("div","","box");
form.innerHTML=`<h3>記一筆</h3><div class="two"><button type="button" data-f="1">加油</button><button type="button" data-f="0">其他花費</button></div>
<div class="fm"><label>日期<input type="date" id="vd"></label><label data-o>項目<select id="vt"></select></label><label data-k><span id="vkl"></span><input id="vk" type="number" inputmode="numeric" min="0" step="1"></label><label data-u>加了幾公升<input id="vl" type="number" inputmode="decimal" min="0" step="0.01"></label><label>金額<input id="va" type="number" inputmode="decimal" min="0"></label><label class="wide">備註（選填）<input id="vn"></label>
<label class="ck" data-u><input type="checkbox" id="vf" checked>這次有加滿</label><label class="ck" data-u><input type="checkbox" id="vx">上次忘了記</label>
<label class="ck wide"><input type="checkbox" id="vb" checked>也記到記帳（支出・交通）</label><label class="wide" id="vpl">付款方式<select id="vp"></select></label>
<button type="button" class="go wide" id="vadd">記一筆</button><button type="button" class="wide" id="vno" hidden>取消修改</button></div><p class="say" role="status"></p>`;
box.append(tiles,form,chart,year,list);
const q=s=>form.querySelector(s),f=Object.fromEntries("d t k l a n f x b p".split(" ").map(k=>[k,q("#v"+k)])),say=q(".say");
f.t.append(...TYPES.map(t=>new Option(t,t)));f.d.value=f.d.max=today;
let fuel=true,editing=null,Y=+today.slice(0,4),sel=null,more=false;

const linked=x=>x.m&&items[x.m]?items[x.m]:null;
const noteOf=x=>x.t+(x.n?" "+x.n:"");
function mode(v){fuel=v;form.querySelectorAll(".two button").forEach(b=>{const on=(b.dataset.f==="1")===v;b.setAttribute("aria-pressed",on);b.className=on?"on":""});
 form.querySelectorAll("[data-u]").forEach(x=>x.hidden=!v);form.querySelectorAll("[data-o]").forEach(x=>x.hidden=v);
 // 加油時里程排在公升前面；其他花費里程可以不填
 q("#vkl").textContent=v?"里程表（公里）":"里程表（選填）";hint()}
const val=i=>i.value===""?0:+i.value;
function draft(){const x={k:"car",t:fuel?FUEL:f.t.value,d:f.d.value,a:val(f.a),n:f.n.value.trim()};if(f.k.value!=="")x.km=val(f.k);
 if(fuel){x.l=val(f.l);if(f.f.checked)x.full=1;if(f.x.checked)x.miss=1}return x}
// 里程表只會越來越大，跟前後日期的紀錄對不上就是打錯
function kmBad(x){if(!x.km)return"";for(const y of cars()){if(y.id===editing||!y.km||y.d===x.d)continue;
  if(y.d<x.d&&y.km>x.km)return`里程比 ${md(y.d)} 的 ${km0(y.km)} 公里還少，請再看一下里程表。`;
  if(y.d>x.d&&y.km<x.km)return`里程比 ${md(y.d)} 的 ${km0(y.km)} 公里還多，請再看一下里程表。`}return""}
const withDraft=x=>{const id=editing||"~";return[...cars().filter(y=>y.id!==id),{...x,id,at:editing?items[id]?.at:Date.now()}].sort(byDate)};
const tell=(t,bad)=>{say.textContent=t;say.className="say"+(bad?" bad":"")};
function hint(){q("#vpl").hidden=!f.b.checked;const last=cars().filter(x=>x.km&&x.id!==editing&&x.d<=(f.d.value||today)).at(-1);f.k.placeholder=last?"上次 "+km0(last.km):"";
 const x=draft(),bad=kmBad(x);if(bad)return tell(bad,true);if(!fuel||!(x.l>0))return tell("");
 const o=[];if(x.a>0)o.push("每公升 "+money(Math.round(x.a/x.l*10)/10));
 const s=x.km&&x.full&&segments(withDraft(x)).find(z=>z.id===(editing||"~"));if(s)o.push(`跑了 ${km0(s.km)} 公里，油耗 ${num(s.v)} km/L`);
 tell(o.join("，"))}
function reset(){editing=null;f.d.value=today;for(const k of["k","l","a","n"])f[k].value="";f.f.checked=true;f.x.checked=false;const z=cars().sort((a,b)=>(a.at||0)-(b.at||0)).at(-1);f.b.checked=!z||!z.off;
 q("h3").textContent=q("#vadd").textContent="記一筆";q("#vno").hidden=true;hint()}
function edit(x){editing=x.id;const m=linked(x);f.d.value=x.d;f.a.value=x.a;f.k.value=x.km||"";f.l.value=x.l||"";f.n.value=x.n||"";f.f.checked=!!x.full;f.x.checked=!!x.miss;f.b.checked=!!m;if(x.t!==FUEL)f.t.value=x.t;
 const p=m?.p||"";if(p&&![...f.p.options].some(o=>o.value===p))f.p.add(new Option("已移除的卡",p));f.p.value=p;
 mode(x.t===FUEL);q("h3").textContent="修改這筆";q("#vadd").textContent="儲存修改";q("#vno").hidden=false;form.scrollIntoView({behavior:"smooth",block:"start"})}
// 記帳那一筆：已經有就只改有變的地方，分類、延到下期、分期等在記帳改過的都留著
function book(x,old){const was=old&&linked(old),p=f.p.value;
 if(was){const n=was.n===noteOf(old)?noteOf(x):was.n,v={...was,d:x.d,n,p};
  if(was.k==="i"){v.t=x.a;if(!p||x.a<v.q)return{k:"m",d:x.d,a:x.a,io:"支出",c:was.c,s:was.s||"",n,p};if(v.f>=x.a)delete v.f}else v.a=x.a;
  if(was.d!==x.d||(was.p||"")!==p)delete v.be;return v}
 const s=all("sub").some(z=>z.io==="支出"&&z.c==="交通"&&z.n===x.t)?x.t:"";return{k:"m",d:x.d,a:x.a,io:"支出",c:"交通",s,n:noteOf(x),p}}
const put=save; // 原本的存檔
let busy=false;
q("#vadd").onclick=async()=>{if(busy)return;if($("madd").disabled)return tell("紀錄還在讀取，請稍後再試。",true);
 const old=editing?{id:editing,...items[editing]}:null;if(old&&!old.k){reset();return tell("這筆已經被刪除了。",true)}
 const x=draft(),no=(t,i)=>{tell(t,true);i.focus()};
 if(!x.d||x.d>today)return no("請選日期，不能是以後的日子。",f.d);
 if(x.km!==undefined&&!(x.km>0))return no("里程表請填大於 0 的數字。",f.k);
 if(fuel&&!(x.l>0))return no("請填加了幾公升，發票上有。",f.l);
 if(!(x.a>0))return no("請填金額。",f.a);
 const bad=kmBad(x);if(bad)return no(bad,f.k);
 busy=true;try{
  const id=old?.id||"car-"+uid();x.at=old?.at||Date.now();
  if(f.b.checked){x.m=old&&linked(old)?old.m:"m-"+uid();if(!await put(x.m,book(x,old)))return tell("儲存失敗，請再試一次。",true)}
  else{x.off=1;if(old&&linked(old)&&!await put(old.m,null))return tell("儲存失敗，請再試一次。",true)}
  if(!await put(id,x))return tell("儲存失敗，請再試一次。",true);
  Y=+x.d.slice(0,4);sel=null;reset();const ss=segments(cars()),s=ss.find(z=>z.id===id),T=total(ss),c=x.t+" "+money(x.a);
  tell((old?"已儲存：":"已記下：")+c+(s?`，油耗 ${num(s.v)} km/L`+(ss.length>1?`（平均 ${num(T.km/T.l)}）`:""):x.t!==FUEL?"":!x.km?"。沒填里程，這次算不出油耗":!x.full?"。下次加滿時一起算油耗":"。下次加滿就會算出油耗"));draw()
 }finally{busy=false}};
q("#vno").onclick=()=>{reset();tell("")};
form.querySelectorAll(".two button").forEach(b=>b.onclick=()=>mode(b.dataset.f==="1"));
for(const k in f)f[k].addEventListener("input",hint);f.b.addEventListener("change",hint);

// 在「明細」改了或刪了記帳那一筆，這裡跟著走：改日期金額就同步，刪掉只是不再列入記帳，汽車紀錄還在
save=async(id,v)=>{const ok=await put(id,v);if(!ok)return ok;const c=all("car").find(x=>x.m===id);if(!c)return ok;const{id:cid,...x}=c;
 if(!v||v.io==="收入"){delete x.m;await put(cid,{...x,off:1})}
 else{const a=v.k==="i"?v.t:v.a;if(a!==x.a||v.d!==x.d)await put(cid,{...x,a,d:v.d})}return ok};

function drawTiles(ss){const T=total(ss),z=ss.at(-1),t=(n,v,u)=>{const d=el("div",n);d.append(el("b",v),el("small",u));return d};
 tiles.replaceChildren(t("最近油耗",z?num(z.v):"—","km/L"),t("平均油耗",z?num(T.km/T.l):"—","km/L"),t("油錢",z?"$"+num(T.a/T.km):"—","每公里"));
 if(!z){const p=el("small","加滿兩次、都填里程，就會算出油耗。");p.style.gridColumn="1/-1";tiles.append(p)}}
function drawChart(all){const ss=all.slice(-12);chart.hidden=ss.length<2;if(chart.hidden)return;
 const W=320,H=140,T=total(all),avg=T.km/T.l,vs=[...ss.map(s=>s.v),avg],lo=Math.min(...vs),hi=Math.max(...vs),g=Math.max(hi-lo,1),y=v=>112-(v-lo)/g*84,x=i=>20+i*(W-52)/(ss.length-1),cur=ss.find(s=>s.id===sel)||ss.at(-1),ci=ss.indexOf(cur);
 const wrap=el("div","","plot");wrap.innerHTML=`<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="最近 ${ss.length} 次的油耗變化">
<line x1="8" x2="${W-8}" y1="${y(avg)}" y2="${y(avg)}" stroke="#8aa4c0" stroke-dasharray="4 4"/>
<polyline points="${ss.map((s,i)=>x(i)+","+y(s.v)).join(" ")}" fill="none" stroke="#2a78d6" stroke-width="2" stroke-linejoin="round"/>
${ss.map((s,i)=>`<circle cx="${x(i)}" cy="${y(s.v)}" r="${s===cur?6:4}" fill="#2a78d6" stroke="#fbfdff" stroke-width="2"/>`).join("")}
<text x="${Math.min(Math.max(x(ci),20),W-26)}" y="${y(cur.v)-11}" text-anchor="middle" style="font-size:14px;font-weight:700;fill:#14324a">${num(cur.v)}</text>
<text x="8" y="135">${md(ss[0].d)}</text><text x="${W-8}" y="135" text-anchor="end">${md(ss.at(-1).d)}</text></svg>`;
 const step=(W-52)/(ss.length-1);ss.forEach((s,i)=>{const b=el("button","");b.type="button";const l=Math.max(0,x(i)-step/2),e=Math.min(W,x(i)+step/2);b.style.left=l/W*100+"%";b.style.width=(e-l)/W*100+"%";b.setAttribute("aria-label",`${md(s.d)}，${num(s.v)} km/L`);b.setAttribute("aria-pressed",false);b.onclick=()=>{sel=s.id;drawChart(all)};wrap.append(b)});
 chart.replaceChildren(el("h3","油耗變化（km/L）"),el("small","越高越省油，虛線是平均。點圖上的點看那一次。"),wrap,el("div",`${cur.d.replaceAll("-","/")}：跑 ${km0(cur.km)} 公里，用 ${num(cur.l)} 公升，油錢 ${money(cur.a)}`))}
function drawYear(rows){const ys=rows.map(x=>+x.d.slice(0,4)),now=+today.slice(0,4),min=Math.min(now,...ys),r=rows.filter(x=>+x.d.slice(0,4)===Y),sum=r.reduce((s,x)=>s+x.a,0),mo=rows.filter(x=>x.d.startsWith(today.slice(0,7))).reduce((s,x)=>s+x.a,0);
 const bar=el("div","","yr"),btn=(t,n,l,off)=>{const b=el("button",t);b.setAttribute("aria-label",l);b.disabled=off;b.onclick=()=>{Y+=n;drawYear(rows)};return b};bar.append(btn("◀",-1,"前一年",Y<=min),el("b",Y+" 年"),btn("▶",1,"後一年",Y>=now));
 const g={};for(const x of r)g[x.t]=(g[x.t]||0)+x.a;
 const top=line("全年合計",money(sum));top.style.fontWeight="700";
 year.replaceChildren(el("h3","養車花費"),bar,top,...(Y===now?[line("這個月",money(mo))]:[]),...Object.entries(g).sort((a,b)=>b[1]-a[1]).map(([t,a])=>{const d=el("div","","kind"),b=el("div","","bar");b.style.width=a/sum*100+"%";d.append(line(t,money(a)),b);return d}),...(r.length?[]:[el("p","這一年還沒有紀錄。")]))}
function drawList(rows,ss){const by=new Map(ss.map(s=>[s.id,s])),rs=[...rows].reverse();
 list.replaceChildren(el("h3","汽車紀錄"+(rs.length?`（${rs.length} 筆）`:"")),...(more?rs:rs.slice(0,10)).map(x=>{const s=by.get(x.id),row=el("div","","it rec"),l=el("span",""),r=el("span","","rt"),m=linked(x);
  l.append(el("b",(x.d.slice(0,4)===today.slice(0,4)?"":x.d.slice(0,4)+"/")+md(x.d)+" "+x.t));
  const info=[s?num(s.v)+" km/L":"",x.l?num(x.l,2)+" 公升"+(x.full?"":"（沒加滿）"):"",x.km?km0(x.km)+" 公里":"",x.n].filter(Boolean);if(info.length){const w=el("small","");info.forEach((t,i)=>{const p=el("span",(i?"・":"")+t);if(i<info.length-1||!x.n)p.style.whiteSpace="nowrap";w.append(p,document.createElement("wbr"))});l.append(w)}
  l.append(el("small",m?"已列入記帳"+(m.p?"・"+(items[m.p]?.name||"已移除的卡"):""):"沒有列入記帳"));
  const ed=el("button","修改"),del=el("button","刪除");ed.onclick=()=>edit(x);
  del.onclick=async()=>{if(del.textContent==="刪除"){del.textContent=m?"連記帳一起刪":"確定刪除";return}if(m&&!await put(x.m,null))return;await put(x.id,null);if(editing===x.id)reset()};
  const bs=el("div","");bs.append(ed,del);r.append(el("span",money(x.a)),bs);row.append(l,r);return row}));
 if(!rs.length)list.append(el("p","還沒有紀錄。下次加油把里程表、公升數和金額記下來就開始了。"));
 if(rs.length>10&&!more){const b=el("button",`顯示全部 ${rs.length} 筆`,"more");b.onclick=()=>{more=true;drawList(rows,ss)};list.append(b)}}
function draw(){const p=f.p.value;f.p.replaceChildren(new Option("現金",""),...all("c").map(c=>new Option(c.name,c.id)));f.p.value=items[p]?p:"";
 const rows=cars(),ss=segments(rows);drawTiles(ss);drawChart(ss);drawYear(rows);drawList(rows,ss)}
const base=money_page;money_page=function(){base();draw();if(!editing&&!f.a.value&&!f.l.value&&!f.k.value){const t=say.textContent,c=say.className;hint();if(t){say.textContent=t;say.className=c}}};
// 分享版：不是每個人都有車，所以分頁預設不顯示，在「設定」打開。只是藏起來，紀錄都還在。自己用的版本一直顯示，沒有這個開關
if(window.bk.KEY!=="temple"){const on=()=>!!items["car-tab"]?.on,set=el("div","","box"),lb=el("label",""),ck=el("input","");
 ck.type="checkbox";ck.id="vtab";ck.style.cssText="width:22px;height:22px;flex:none;margin:0";lb.style.cssText="display:flex;align-items:center;gap:10px;min-height:44px";lb.append(ck,el("span","顯示「汽車」分頁"));
 set.append(el("h3","汽車"),el("small","記加油、自動算油耗，也統計保養、停車等養車花費。關掉只是藏起來，記過的都還在。"),lb);window.carSet=set;
 const sync=window.carTab=()=>{ck.checked=on();const b=[...document.querySelectorAll("#mtabs button")].find(b=>b.textContent==="汽車");if(b)b.hidden=!on()};
 ck.onchange=async()=>{if($("madd").disabled)return sync();await put("car-tab",ck.checked?{k:"set",on:1}:null);sync()};
 const page=money_page;money_page=function(){page();sync()}}
mode(true);reset();draw();
})();
