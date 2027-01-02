(()=>{
// 園史：入口在「設定」最下面。每次上線新東西，在最後一個時期多記一筆：[日期,標題,一句說明]
// 自己用、分享用兩版的內容不同，不要互相覆蓋
const DATA=[
["🌱 萌芽",[
 ["2026/11/5","🐱 第一款解謎遊戲","從一題「貓咪在哪」開始，現在叫「狗狗在哪」"],
 ["2026/11/9","🚌 疏通停車場","把擋路的車移開，讓公車開出去"],
 ["2026/12/15","⚫ 五子棋","電腦有三種棋力"]]],
["🏯 建園",[
 ["2026/12/29","🏝️ 忘憂園誕生","浮島畫好，正式定名"],
 ["2026/12/29","🧧 每日一籤、百萬富翁","抽籤和記帳"],
 ["2026/12/29","🎮 遊戲島","Rhui 的六款遊戲加入"],
 ["2026/12/29","🐻 黑熊報天氣","看天氣換造型"],
 ["2026/12/29","🌏 第一次上傳","有了自己的網址"]]],
["🚀 擴建",[
 ["2026/12/30","📰 每日報島","每天早上更新世界新聞"],
 ["2026/12/30","⚔️ 五子棋連線","可以跟朋友對戰"],
 ["2026/12/30","♟️ 象棋、跳棋","棋類到齊"],
 ["2026/12/30","💳 信用卡帳單","延到下期、分期、已繳清"],
 ["2026/12/30","🏮 主畫面圖示","紅牆、金色月門和萱草"]]],
["🎆 跨年",[
 ["2026/12/31","🤝 象棋、跳棋連線","跳棋人不夠，電腦來補"],
 ["2026/12/31","🧱 三款新遊戲","方塊對戰、麻將消消樂、泡泡龍"],
 ["2026/12/31","❓ 遊戲玩法","每款遊戲上面都能看玩法"],
 ["2026/12/31","🎡 籤挑萬選","輪盤和數字抽籤，專治選擇障礙"],
 ["2026/12/31","🗞️ 新聞自己挑","每日報島有 11 個主題"],
 ["2026/12/31","🧹 清除資料","記帳、遊戲可以分開清"],
 ["2026/12/31","📱 安卓返回","左右滑先退一層，不會直接關掉"],
 ["2026/12/31","👑 佔地為王","攻下王城、併吞全島，也能連線對戰"],
 ["2026/12/31","🏰 劃線攻塔","劃線出兵佔塔，300 關，也能連線對戰"],
 ["2026/12/31","🧪 倒液體","把顏色分開裝好，越後面杯子越多"],
 ["2026/12/31","🐶 狗狗在哪換色塊","改回純色方塊，顏色更好分"]]],
["🌅 新年",[
 ["2027/1/2","📅 不忘島","行程、待辦、備忘，可以用密碼上鎖"],
 ["2027/1/2","⏰ 手機通知","繳信用卡和行程時間到，手機會提醒"],
 ["2027/1/2","🌤️ 心情小語","每天一句話，也記下今天的心情"],
 ["2027/1/2","🚗 汽車","加油自動算油耗，養車花費一起看"],
 ["2027/1/2","🍹 彩虹調酒師","倒液體換了新名字"]]],
["🍀 日常",[
 ["2027/1/2","🧳 跨日行程","出國幾天、過夜都能記，提醒時間也能自己填"],
 ["2027/1/2","📱 固定直向","手機轉橫時不會亂掉"]]]
];
const css=el("style",`
#story{position:fixed;left:0;right:0;top:0;bottom:var(--sh,80px);z-index:4;overflow:auto;overscroll-behavior:contain;background:linear-gradient(#a9d8fb,#d9f0ff 45%,#fbeedd);padding:calc(env(safe-area-inset-top,0px) + 12px) 16px 20px}
#story[hidden]{display:none}#story>div{max-width:520px;margin:auto}
#story .hd{display:grid;grid-template-columns:72px 1fr 72px;align-items:center}
#story h2{margin:0;text-align:center;color:var(--red);font-size:26px;letter-spacing:.3em;text-indent:.3em}
#story .back{min-height:44px;padding:0 6px;border-radius:12px}
#story .sub{text-align:center;color:var(--mut);font-size:14px;margin:2px 0 12px}
#story .eras{display:flex;gap:6px;margin-bottom:12px;flex-wrap:wrap}
#story .eras button{flex:1 0 74px;min-height:44px;padding:0 4px;border-radius:12px;white-space:nowrap;font-size:15px}
#story .eras button[aria-pressed=true]{background:#1f4c9a;border-color:#1f4c9a;color:#fff}
#story .card{background:var(--card);border:1px solid var(--line);border-top:3px solid var(--gold);border-radius:14px;padding:16px 16px 4px 18px}
#story ol{list-style:none;margin:0;padding:0 0 0 20px;border-left:2px solid var(--line)}
#story li{position:relative;padding-bottom:14px;line-height:1.4}
#story li:before{content:"";position:absolute;left:-27px;top:4px;width:12px;height:12px;border-radius:50%;background:var(--gold);box-shadow:0 0 0 3px var(--card)}
#story .d{font-size:13px;color:var(--mut)}#story .t{font-size:17px;font-weight:700}#story .n{font-size:14px;color:var(--mut)}`);
document.head.append(css);
// 第一個點子那天算第 1 天
const dayNo=()=>{const t=new Date();return Math.round((Date.UTC(t.getFullYear(),t.getMonth(),t.getDate())-Date.UTC(2026,10,5))/864e5)+1};
const page=el("div",""),wrap=el("div",""),hd=el("div","","hd"),back=el("button","← 返回","back"),sub=el("p","","sub"),eras=el("div","","eras"),card=el("div","","card"),ol=el("ol","");
page.id="story";page.hidden=true;page.setAttribute("role","dialog");page.setAttribute("aria-label","園史");
hd.append(back,el("h2","園史"));card.append(ol);wrap.append(hd,sub,eras,card);page.append(wrap);document.body.append(page);
function show(i){[...eras.children].forEach((b,j)=>b.setAttribute("aria-pressed",j===i));
 ol.replaceChildren(...DATA[i][1].map(([d,t,n])=>{const li=el("li","");li.append(el("div",d,"d"),el("div",t,"t"),el("div",n,"n"));return li}))}
DATA.forEach(([n],i)=>{const b=el("button",n);b.onclick=()=>show(i);eras.append(b)});
const nav=document.querySelector("nav"),fit=()=>page.style.setProperty("--sh",nav.offsetHeight+"px");
const open=el("button","翻開園史","go"),close=()=>{if(page.hidden)return;page.hidden=true;open.focus({preventScroll:true})};
open.onclick=()=>{sub.textContent="從第一個點子到今天，第 "+dayNo()+" 天";show(0);fit();page.hidden=false;page.scrollTop=0;back.focus({preventScroll:true})};
back.onclick=close;addEventListener("resize",fit);
addEventListener("keydown",e=>{if(e.key==="Escape")close()});
nav.addEventListener("click",()=>page.hidden=true,true);
const box=el("div","","box"),row=el("div","","row");row.append(open);
box.append(el("h3","園史"),el("p","忘憂園是怎麼一點一點蓋起來的。"),row);window.storyBox=box;
})();
