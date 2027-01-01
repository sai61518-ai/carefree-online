// 連線對戰的共用畫面：大廳（暱稱、開房、加入）、等人、玩家名單、再來一局、離開，以及「？」教學。
// 傳進來的文字一律用 textContent 顯示。
(()=>{
const css=document.createElement("style");css.textContent=`
.netp{background:#fffdf5;color:#43200a;border-radius:12px;padding:12px;font-size:15px;line-height:1.5;text-align:left}
.netp[hidden],.netp [hidden]{display:none!important}
.netp p{margin:0 0 8px}.netp .nm{color:#a81f0a}.netp .nm:empty{display:none}
.netp label{display:block;font-size:14px}
.netp input{font:inherit;font-size:16px;width:100%;min-width:0;min-height:44px;border:1px solid #43200a55;border-radius:8px;padding:0 12px;background:#fff;color:inherit}
.netp .nb{display:flex;flex-wrap:wrap;gap:8px;margin-top:8px}.netp .nb input{flex:1}
.netp button{min-height:44px;padding:0 16px;border:0;border-radius:8px;font:inherit;font-weight:700;background:#fbe39a;color:#43200a;cursor:pointer}
.netp button.r{background:#d9381e;color:#fff}.netp button:disabled{opacity:.45}
.netp .nc{font-size:34px;font-weight:800;letter-spacing:.16em;line-height:1.3;font-variant-numeric:tabular-nums}
.netp .nw{display:flex;align-items:center;gap:8px;line-height:1.9}.netp .nw i{width:14px;height:14px;border-radius:50%;border:1px solid #43200a55;flex:none}
.netp .nw b{overflow-wrap:anywhere}.netp .nw small{margin-left:auto;flex:none;font-size:13px;opacity:.75}
.nethelp{position:fixed;inset:0;z-index:99;background:#0009;display:grid;place-items:center;padding:16px;overflow:auto}
.nethelp>div{background:var(--nh-bg,#fffdf5);color:var(--nh-ink,#43200a);border-radius:16px;padding:18px;max-width:420px;width:100%;max-height:100%;overflow:auto;font-size:16px;line-height:1.6;text-align:left}
.nethelp h2{margin:0 0 8px;font-size:20px}.nethelp h3{margin:12px 0 2px;font-size:16px}.nethelp ol,.nethelp ul{margin:0;padding-left:22px}
.nethelp button{display:block;width:100%;min-height:44px;margin-top:14px;border:0;border-radius:10px;background:var(--nh-go,#d9381e);color:var(--nh-on,#fff);font:inherit;font-weight:700;cursor:pointer}
button.netq{width:32px;height:32px;min-width:32px;min-height:32px;padding:0;border:0;border-radius:50%;background:var(--nh-go,#d9381e);color:var(--nh-on,#fff);font:700 18px/32px sans-serif;cursor:pointer;flex:none}`;
document.head.append(css);
const el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!==undefined)e.textContent=x;return e};
const plain=s=>String(s).replace(/\p{C}/gu,"").slice(0,24);

// 小問號。where＝去哪裡切換到連線對戰；more＝這款遊戲的補充說明
window.NetHelp=(where,more=[])=>{
 const q=el("button","netq","?");q.type="button";q.setAttribute("aria-label","連線對戰怎麼玩");
 q.onclick=e=>{e.preventDefault();e.stopPropagation();
  const o=el("div","nethelp"),d=el("div");o.setAttribute("role","dialog");o.setAttribute("aria-label","連線對戰怎麼玩");
  const list=(t,h,a)=>{d.append(el("h3","",h));const l=el(t);for(const x of a)l.append(el("li","",x));d.append(l)};
  d.append(el("h2","","連線對戰怎麼玩"));
  list("ol","開房間的人",[where,"填暱稱，按「開房間」。","按「傳連結給朋友」，或把 6 位數房號告訴對方。","人到齊就自動開始。"]);
  list("ol","被邀請的人",["點朋友傳的連結。沒有連結的話，一樣切到「連線對戰」，輸入房號。","填暱稱，按「加入」。"]);
  list("ul","小提醒",["不小心關掉或斷線，再打開就會回到同一盤。",...more,"24 小時沒人動，房間會自動關閉。"]);
  const b=el("button","","知道了");b.type="button";const close=()=>{o.remove();q.focus({preventScroll:true})};b.onclick=close;o.onclick=e=>{if(e.target===o)close()};o.onkeydown=e=>{if(e.key==="Escape")close()};
  d.append(b);o.append(d);document.body.append(o);b.focus({preventScroll:true})};
 return q};

const WHY={full:"這間房已經滿了",none:"找不到這間房，可能已經關閉",expired:"房間太久沒人動，已經關閉",busy:"現在太多人連線，請等一分鐘再試",net:"連不上，請確認網路後再試一次",moved:"這盤棋已經在別的分頁或視窗打開",bad:"連線出了問題，請重新加入",left:""};
// o：game、title、page（邀請連結要開的檔名）、opt()（目前選的玩法）、optName(r)、dot(座位)（顏色）、over()、done(座位)、onRoom(r)、onReset()、onLine()
window.NetUI=(box,o)=>{
 const ui={r:null,line:"",sent:false};let ask="",askT=0;
 box.classList.add("netp");
 const msg=el("p","nm"),now=el("p"),lob=el("div"),lab=el("label","","你的暱稱（對方看得到）"),nm=el("input"),mk=el("button","r","開房間"),code=el("input"),join=el("button","r","加入");
 msg.setAttribute("role","status");nm.maxLength=12;nm.placeholder="玩家";nm.autocomplete="off";nm.className="nname";
 code.maxLength=6;code.inputMode="numeric";code.placeholder="輸入 6 位數房號";code.autocomplete="off";code.setAttribute("aria-label","房號");code.className="ncode";mk.className="r nnew";join.className="r njoin";
 lab.append(nm);const b1=el("div","nb"),b2=el("div","nb");b1.append(mk);b2.append(code,join);lob.append(lab,b1,b2);
 const wait=el("div"),wt=el("p"),big=el("div","nc"),share=el("button","r nshare","傳連結給朋友"),b3=el("div","nb");fill=el("button","nfill","用電腦補滿"),ft=el("p","nf");ft.style.margin="8px 0 0";b3.append(share,fill);wait.append(wt,big,b3,ft);
 const who=el("div"),bar=el("div","nb"),again=el("button","r nagain"),skip=el("button","nskip","跳過離線的人"),res=el("button","nres"),leave=el("button","nleave");bar.append(again,skip,res,leave);
 for(const b of [mk,join,share,fill,again,skip,res,leave])b.type="button";
 box.append(msg,now,lob,wait,who,bar);
 const setName=()=>{Net.name=[...plain(nm.value).trim()].slice(0,12).join("")};
 ui.full=()=>!!ui.r&&ui.r.seats.every(Boolean);
 ui.ready=()=>ui.full()&&ui.line==="on"&&!ui.sent;
 ui.nameOf=i=>plain(ui.r?.seats[i]?.name??"");
 // 目前該顯示的連線狀況；空字串代表正常進行，由遊戲自己顯示輪到誰
 ui.status=()=>ui.line==="off"?(ui.r?"連線中斷，正在重新連線…":"連不上，正在重試…"):ui.line==="wait"?"連線中…":!ui.r?"開房間，或輸入朋友的房號":!ui.full()?"等朋友加入…":"";
 ui.off=i=>ui.full()&&!ui.r.seats[i].on;
 ui.act=m=>{if(ui.ready()&&room.send({t:"act",round:ui.r.round,...m})){ui.sent=true;return true}return false};
 ui.again=()=>{if(ui.r)room.send({t:"again",round:ui.r.round})};
 ui.voted=()=>!!ui.r&&ui.r.again.includes(ui.r.you);
 ui.draw=t=>{
  o.place?.(ui.full()); // 開房、等人時放在棋盤上面；開始後移到下面
  if(t!==undefined)msg.textContent=t;
  const r=ui.r,full=ui.full(),over=full&&o.over(),on=ui.line==="on",idle=!r&&!ui.line;
  lob.hidden=!idle;wait.hidden=!r||full;bar.hidden=idle;who.hidden=!r;
  now.hidden=idle||!!r;now.textContent=ui.status(); // 還沒進房間：說明現在連到哪了
  who.textContent="";
  if(r){const n=r.seats.filter(Boolean).length;
   if(!full){wt.textContent=(o.optName?o.optName(r)+"。":"")+"把房號或連結傳給朋友，"+(r.seats.length>2?`到齊就會開始（${n}／${r.seats.length} 人）。`:"對方進來就會開始。");big.textContent=r.code;
    // 有電腦可以補位的遊戲：由最先進來的人決定
    const host=r.seats.findIndex(Boolean)===r.you,least=o.solo?1:2;fill.hidden=!o.fill||(r.seats.length<3&&!o.solo)||!host;fill.disabled=n<least||!on;fill.textContent=`用電腦補滿（缺 ${r.seats.length-n} 位）`;
    ft.hidden=!o.fill||(r.seats.length<3&&!o.solo);ft.textContent=!host?"人不夠的話，開房間的人可以用電腦補滿。":n<least?"等至少一位朋友進來，不夠的人數就能用電腦補。":`電腦棋力：${o.fillName()}。補滿後馬上開始。`}
   r.seats.forEach((s,i)=>{if(!s||(!full&&r.seats.length===2))return;const d=el("div","nw"),c=el("i"),me=i===r.you;c.style.background=o.dot(i)||"transparent";
    d.append(c,el("b","",plain(s.name)+(me?"（你）":"")),el("small","",s.bot?"電腦":s.gone?"已離開":o.out?.(i)?o.outText||"已退出":me?(on?"在線":"重新連線中"):r.again.includes(i)?"想再來一局":s.on?"在線":"離線"));who.append(d)})}
  again.hidden=!over;again.disabled=ui.voted()||!on;again.textContent=ui.voted()?"等其他人按再來一局":"再來一局";
  res.hidden=!full||over||!!o.out?.(r.you)||!!o.done?.(r.you);res.disabled=!on;res.textContent=ask==="res"?"確定認輸？":"認輸";
  const t2=full&&!over&&r.seats.length>2&&o.turnSeat?o.turnSeat():-1;skip.hidden=!(t2>=0&&t2!==r.you&&!r.seats[t2].on);skip.disabled=!on;
  leave.textContent=ask==="leave"?"確定離開？":r?"離開房間":"取消"};
 const reset=()=>{ui.r=null;ui.line="";ui.sent=false;ask=""};
 // 即時遊戲：送出自己的畫面、對手太久沒消息時請中間站判定
 ui.live=m=>ui.full()&&ui.line==="on"&&room.send({t:"live",round:ui.r.round,...m});
 // 整場在中間站計算的遊戲：送出一個動作
 ui.cmd=m=>ui.full()&&ui.line==="on"&&room.send({t:"cmd",round:ui.r.round,...m});
 ui.claim=()=>ui.r&&room.send({t:"claim",round:ui.r.round});
 const room=Net.open(o.game,{
  onLive(m){if(ui.r&&m.round===ui.r.round)o.onLive?.(m)},
  onLine(s){ui.line=s;if(s!=="on")ui.sent=false;ui.draw();o.onLine()},
  onEnd(w){reset();o.onReset();ui.draw(WHY[w]??WHY.net)},
  onRoom(r,c){r.code=c;const first=!ui.r;ui.r=r;ui.sent=false;if(/room=/.test(location.hash))history.replaceState(null,"",location.pathname+location.search);if(first)msg.textContent="";o.onRoom(r);ui.draw()}});
 const twice=(k,f)=>{clearTimeout(askT);if(ask===k){ask="";f();ui.draw()}else{ask=k;askT=setTimeout(()=>{ask="";ui.draw()},4000);ui.draw()}};
 const out=()=>{room.leave();reset();o.onReset();ui.draw("")};
 ui.pause=()=>{room.pause();reset()};
 ui.enter=()=>{if(!box.contains(document.activeElement))box.scrollIntoView({block:"nearest"});nm.value=Net.name;ui.draw("");const c=(location.hash.match(/room=(\d{6})/)||[])[1];
  if(c&&c!==Net.saved(o.game)){code.value=c;msg.textContent="朋友邀你一起玩！填好暱稱，按「加入」。"}else room.resume()};
 nm.onchange=setName;
 mk.onclick=()=>{setName();msg.textContent="";room.create(o.opt?.())};
 join.onclick=()=>{const c=code.value.replace(/[０-９]/g,d=>String.fromCharCode(d.charCodeAt(0)-65248)).replace(/\D/g,"");if(c.length!==6){msg.textContent="房號是 6 位數字";return}setName();msg.textContent="";room.join(c)};
 code.onkeydown=e=>{if(e.key==="Enter")join.click()};
 again.onclick=ui.again;
 res.onclick=()=>twice("res",()=>room.send({t:"act",a:"resign",round:ui.r.round}));
 leave.onclick=()=>ui.r?twice("leave",out):out();
 fill.onclick=()=>room.send({t:"fill",...o.fill()});
 skip.onclick=()=>{room.send({t:"skip",round:ui.r.round});msg.textContent="對方離線滿 1 分鐘才能跳過，還沒跳過的話請晚點再按";setTimeout(()=>{if(msg.textContent.startsWith("對方離線滿"))msg.textContent=""},6000)};
 share.onclick=async()=>{const url=new URL(o.page,window.NET_INVITE).href.replace(/#.*/,"")+"#room="+ui.r.code,text="來玩"+o.title+"！房號 "+ui.r.code;
  if(navigator.share)try{await navigator.share({title:o.title,text,url});return}catch(e){if(e.name==="AbortError")return}
  try{await navigator.clipboard.writeText(text+"\n"+url);msg.textContent="已複製，貼給朋友就可以了"}catch(e){msg.textContent="請把房號 "+ui.r.code+" 告訴朋友"}};
 addEventListener("hashchange",()=>{if(/room=\d{6}/.test(location.hash)&&!ui.r)o.onInvite?.()});
 ui.draw();return ui};
window.NetUI.on=!!(window.Net&&Net.url());
window.NetUI.invited=()=>/room=\d{6}/.test(location.hash);
})();
