(()=>{
// 每款遊戲上方的「？玩法」。說明寫在忘憂園這一層，不動到遊戲本身，朋友更新遊戲也不會蓋掉。
// 用選單上的遊戲名稱對應；這裡沒寫的遊戲（例如朋友剛上架的）只顯示名稱，不出現「？」。
// 每款：goal 目標、how 三四句玩法、tip 可省略
const PAUSE="看說明時遊戲不會停，先按遊戲裡的「暫停」再看。";
const HELP={
"狗狗在哪":{goal:"找出每一隻狗狗躲在哪一格。",how:["每一列、每一行、每一種顏色，都剛好有一隻狗狗。","狗狗不能相鄰，斜角也不行。","點一下標 ✕（確定沒有），點第二下放狗狗，點第三下清除。"],tip:"手指滑過空格可以一次標很多 ✕，從 ✕ 開始滑則是一次擦掉。卡住就按「提示」。"},
"疏通停車場":{goal:"把車開出來，載走所有排隊的乘客。",how:["點一台車，它會朝箭頭方向開出去，前面有東西擋住就開不了。","開出來的車停在停靠區，乘客只上同顏色的車，最前面的人先上。","停靠區只有 5 格，停滿又沒人能上車就輸了。","石頭擋路時點它可以敲碎，但碎石會先佔停靠區 1 格，等 4 位乘客上車才清掉。"],tip:"先看排在最前面的乘客是什麼顏色，再決定開哪一台。"},
"五子棋":{goal:"先把自己的 5 顆棋連成一條線。",how:["黑棋先下，兩邊輪流，一次放一顆。","橫、直、斜都算，6 顆以上也算贏。","同一格要點兩次才會放下，避免按錯。"],tip:"對方連成 3 顆、兩頭都空著的時候就要擋。"},
"象棋大小盤":{goal:"大盤要將死對方的將帥，小盤要吃光對方的棋子。",how:["點自己的棋子，再點要去的位置。","大盤是一般象棋，紅方先走。","小盤是暗棋：棋子蓋著，輪到你時可以翻一顆，或走一步、吃一顆。"],tip:"完整規則在棋盤下方的「這一盤的規則」。"},
"跳棋":{goal:"把自己的 10 顆珠子全部走到正對面的角。",how:["一次動一顆，可以走到旁邊的空格。","也可以跳過緊鄰的一顆珠子，落在它正後方的空格，能跳就可以一直跳。","誰的珠子都能當跳板，被跳過的不會被吃掉。"],tip:"把珠子排成隔一格一顆，就能一口氣跳很遠。"},
"方塊對戰":{goal:"排滿一整行就消掉，撐得比對手久就贏。",how:["用下面的按鈕左右移動、旋轉，按住「加速」會落得比較快；按「到底」或在盤面上往下快滑，會直接落到底。","一次消 2、3、4 行，會送 1、2、4 行灰色方塊給對手。","盤面左邊的紅條是對手送來的，趕快消行可以抵銷。","點「保留」可以把方塊留著，之後再換回來用。"],tip:"離開畫面超過 20 秒，這局就算輸。"},
"麻將消消樂":{goal:"兩張兩張消掉，把整堆麻將清光。",how:["點兩張一樣的牌就會消掉。","亮的牌才能拿：上面沒有壓著牌，而且左邊或右邊至少一邊是空的。","暗的牌還不能拿，要先消掉壓住它或擋住它的牌。"],tip:"每一關都一定消得完。卡住就按「復原」、「提示」或「洗牌」。"},
"泡泡龍":{goal:"把上面的泡泡全部打掉。",how:["手指按住畫面瞄準，放開就發射；碰到牆會反彈。","3 顆以上同色連在一起就會破，下面沒連著的會跟著掉。","好幾次沒消到，最上面會多長出一排，把整堆往下推。","泡泡碰到虛線就輸了。"],tip:"點左下角的下一顆，可以跟手上的交換。手指拉到發射台下面再放開，就不會發射。"},
"劃線攻塔":{goal:"把敵人的塔全部攻下來。",how:["從自己的藍塔按住，劃到另一座塔再放開，就會一直出兵。劃到別人的塔是進攻，劃到自己的塔是幫它升級。","塔上的數字就是等級，被打到 0 以下就換人佔領。10 級從蘑菇屋變成營地，可以劃 2 條線；30 級變成城堡，可以劃 3 條。","沒在出兵的塔會自己慢慢升級。","塔到 60 級就滿了，之後來的兵會直接路過，沿著那座塔的線往前走。","在空地劃過自己的線，就能切斷它。線不能穿過水池和別座塔。","過河要先搭橋：一個兵一次扛一片木板，鋪好走回來再拿下一片，整座搭完才會出兵。搭好的橋兩邊都能走。上坡會變慢，下坡恢復原本速度。","步兵出兵最快；騎兵跑得最快；坦克慢，但一台抵三個兵，攻塔也最痛。"],tip:"先搶旁邊等級低的灰塔，再用兩三座塔一起打同一座。點「第幾關」可以選關；點「對戰」可以跟朋友連線，2 到 4 人。"},
"佔地為王":{table:{cap:"打下 10 個守軍，最少要派幾人",head:["進攻＼防守","槍","弓","騎"],rows:[["槍兵","13","16 被剋","7 剋"],["弓兵","7 剋","9","13 被剋"],["騎兵","19 被剋","7 剋","11"]]},goal:"攻下每個對手的王城，把整座島變成你的顏色。",how:["地形決定兵種：山地是槍兵、森林是弓兵、平原是騎兵。","相剋是 3 比 2：槍剋騎、騎剋弓、弓剋槍。剋對方時，你 2 人抵他 3 人。","加成：槍兵守地多算 2 人，王城再多算 3 人，弓兵進攻先射倒 2 人，騎兵打贏能再動。","每回合先放援兵（地越多越多），再點自己的地去打旁邊的地。","攻下王城，他的地全歸你。你的王城被攻下就輸了。"],tip:"「調兵」把後方的兵送到前線。對手每動一步會停下來，按「逐步」可改成自動播放。"},
"彩虹調酒師":{goal:"把混在一起的液體分開，每種顏色各自裝滿一杯。",how:["點一杯，再點另一杯，最上面的顏色就會倒過去。","只能倒進空杯，或最上面顏色一樣、而且還有空格的杯子。","杯子有幾格每一關不同，畫面上方會寫。","裝滿同一種顏色會蓋上瓶塞，全部蓋好就過關。"],tip:"倒錯可以一直按「復原」。真的卡住就按「提示」，或「加一杯」多一個空杯（每關一次）。"},
"上班偷打怪":{goal:"守住城門，別讓怪物把城池生命扣光。",how:["點空地招募角色，角色會自動攻擊。","武將打近的，打不到會飛的；弓手射得遠；道士的法術不怕護甲。","打倒怪物拿金幣和裝備，到「背包」換裝，到「商店」買東西。","每一波結束會翻一張命運之牌，好壞效果一起生效。"],tip:PAUSE},
"小小魔劍士":{goal:"闖過 10 層，打倒最後一層的魔王。",how:["主角會自己走、自己打，你負責幫武器搭配招式。","每過一層可以選一個獎勵，在「配置」裡把它放進武器的格子。","效果和輔助要放在攻擊的左邊，才會作用到右邊最近的攻擊。","倒下也會帶回碎片，可以在營地強化，下次更強。"],tip:PAUSE},
"毛線織圖":{goal:"用下面的毛線，把上面的圖案全部織完。",how:["點一顆毛線，它會進到暫存區，自動去織同顏色的格子。","旁邊有空位的毛線才能點，最上面一排一開始就能點。","圖案每一欄只能從最下面那格開始織。","暫存區織不動、又放不進新毛線就輸了。"],tip:"點之前先看每一欄最下面那格是什麼顏色。"},
"台灣大富翁":{goal:"買地蓋房收過路費，撐到其他人都破產。",how:["輪到你時按「擲骰子」，擲之前可以先用道具。","停在空地可以買下來，再停到自己的地可以升級，等級越高過路費越高。","買齊同一路段的地，過路費變 1.5 倍。","不想玩到最後，可以按「結算」，總資產最多的人贏。"],tip:"身上留一點現金，不夠付會先動用存款，再打折變賣地產。"},
"數織":{goal:"照著數字把格子塗滿，拼出一張圖。",how:["左邊的數字管那一列，上面的數字管那一欄。","數字代表連續塗幾格。例如「3 1」是先連塗 3 格，隔至少 1 格，再塗 1 格。","用「填色」塗確定要塗的格子，用「打叉」標確定不塗的格子。","每一列、每一欄都符合數字就完成。"],tip:"先從最大的數字下手，10 格裡的「8」，中間 6 格一定要塗。",demo:1},
"曙光戰棋":{goal:"帶著小隊連續打贏 8 場戰鬥。",how:["點自己的人，點藍色格子移動，再點紅色格子上的敵人攻擊。","劍剋斧、斧剋槍、槍剋劍，用剋對方的武器比較容易打中。","打贏一場可以選一個獎勵，例如新夥伴。","隊員倒下就回不來了，受傷的人先退後。"],tip:"點敵人可以看到牠打得到的範圍（橘色）。"},
"Rotary Hive":{goal:"轉動珠子，讓三顆同色的貼成小三角形消掉。",how:["點三顆珠子中間的交會點，三顆會一起轉。","轉到能消就會停；轉一圈都消不了會回到原位，不算步數。","一次消 4 顆以上，會留下有特殊效果的珠子。","右上角的箭頭可以改變旋轉方向。"],tip:"計時模式看說明時不會停，先按左上角的暫停。"}
};
const fr=document.getElementById("gf"),bar=document.getElementById("gb");if(!fr||!bar)return;
const mk=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!==undefined)e.textContent=x;return e};
const st=mk("style");st.textContent=`
#gtop{display:none}
body.gaming #gtop{position:fixed;left:0;right:0;top:0;z-index:4;display:flex;align-items:center;justify-content:space-between;gap:8px;box-sizing:border-box;height:calc(44px + env(safe-area-inset-top,0px));padding:env(safe-area-inset-top,0px) 6px 0;background:#17397c;color:#fff}
#gtop b{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:16px;letter-spacing:.06em}
#gtop button{flex:none;height:44px;padding:0 6px;border:0;background:none;color:#ffe9b0;font-size:15px;display:flex;align-items:center;gap:6px}
#gtop i{display:block;width:26px;height:26px;border-radius:50%;background:#f3c95c;color:#17397c;font:700 17px/26px sans-serif;text-align:center}
#gtop button:focus-visible{outline-offset:-3px}
body.gaming #gf{top:calc(44px + env(safe-area-inset-top,0px));height:calc(100% - var(--nh,80px) - 44px - env(safe-area-inset-top,0px))!important}
/* 全畫面的遊戲：收起下方選單，左上角多一個「選單」 */
#gtop #gback{display:none}
body.gfull #gtop #gback{display:flex}
body.gfull nav{visibility:hidden}
body.gfull #gf{height:calc(100% - 44px - env(safe-area-inset-top,0px) - env(safe-area-inset-bottom,0px))!important;box-shadow:0 60px 0 var(--gbg)}
#ghelp{position:fixed;inset:0;z-index:60;display:grid;place-items:center;background:#0b1f3f99;padding:calc(16px + env(safe-area-inset-top,0px)) 16px calc(16px + env(safe-area-inset-bottom,0px))}
#ghelp>div{box-sizing:border-box;width:100%;max-width:420px;max-height:100%;overflow:auto;overscroll-behavior:contain;background:#fffdf6;color:#14324a;border-top:5px solid #e8b84a;border-radius:14px;padding:18px 18px 16px;font-size:17px;line-height:1.6;text-align:left}
#ghelp h2{margin:0 0 4px;font-size:21px;color:#a62a23}
#ghelp p{margin:0}#ghelp ol{margin:12px 0;padding-left:24px}#ghelp li{margin:6px 0}
#ghelp table{width:100%;border-collapse:collapse;margin:10px 0 0;font-size:16px;text-align:center}#ghelp caption{font-weight:700;padding-bottom:4px}#ghelp th,#ghelp td{border:1px solid #c9b98a;padding:5px 2px}#ghelp th{background:#fdf0cc}
#ghelp .tip{background:#fdf0cc;border-radius:8px;padding:8px 12px;font-size:16px}
#ghelp svg{display:block;width:100%;max-width:280px;margin:12px auto 0;background:none;border:0}#ghelp svg text{fill:#14324a;font-size:15px}
#ghelp button{display:block;width:100%;min-height:46px;margin-top:14px;border:0;border-radius:10px;background:#a62a23;color:#fff;font-size:17px}`;
document.head.append(st);
// 全畫面的遊戲，以及遊戲底色（墊在手機最下緣）
const FULL={"方塊對戰":"#f4e8cd","麻將消消樂":"#d9f2e3","泡泡龍":"#d6ecff","彩虹調酒師":"#fdeee6","佔地為王":"#8fcbe0","劃線攻塔":"#dff0c8","狗狗在哪":"#eafaff","疏通停車場":"#e9e6df"};
const top=mk("div"),name=mk("b"),q=mk("button"),bk=mk("button","","選單");bk.id="gback";const hm=mk("button","","‹ 島嶼");hm.type="button";hm.setAttribute("aria-label","回到島嶼");hm.onclick=()=>{tab("h");scrollTo(0,0)};bk.type="button";bk.onclick=()=>{tab("h");tab("g")};top.id="gtop";q.type="button";q.append(mk("i","","？"),"玩法");top.append(hm,bk,name,q);document.body.append(top);

// 數織的小範例：一列 6 格、數字「3 1」
function demo(){const s=[1,1,1,0,1,0];return'<svg viewBox="0 0 280 44" role="img" aria-label="範例：數字 3 1，先塗 3 格，空 1 格，再塗 1 格"><text x="4" y="28">3　1</text>'+s.map((v,i)=>`<rect x="${64+i*35}" y="6" width="32" height="32" rx="3" fill="${v?"#17397c":"#fff"}" stroke="#8aa4c0"/>`+(v?"":`<path d="M${74+i*35} 16l12 12m0-12l-12 12" stroke="#a62a23" stroke-width="2.5"/>`)).join("")+"</svg>"}
// 數字表：cap 標題、head 欄名、rows 每列（第一格是列名）
function grid(t){const w=mk("table"),row=(l,h)=>{const r=mk("tr");l.forEach((x,i)=>r.append(mk(h||!i?"th":"td","",x)));w.append(r)};w.append(mk("caption","",t.cap));row(t.head,1);for(const l of t.rows)row(l);return w}
let box=null;
function close(){if(!box)return;box.remove();box=null;q.focus({preventScroll:true})}
function open(){const n=name.textContent,h=Object.hasOwn(HELP,n)&&HELP[n];if(!h||box)return;
 box=mk("div");box.id="ghelp";box.setAttribute("role","dialog");box.setAttribute("aria-modal","true");box.setAttribute("aria-label",n+"怎麼玩");
 const d=mk("div"),ol=mk("ol"),b=mk("button","","知道了");for(const x of h.how)ol.append(mk("li","",x));
 d.append(mk("h2","",n+"怎麼玩"),mk("p","","目標："+h.goal));if(h.demo)d.insertAdjacentHTML("beforeend",demo());if(h.table)d.append(grid(h.table));d.append(ol);if(h.tip)d.append(mk("p","tip",h.tip));
 b.type="button";b.onclick=close;d.append(b);box.append(d);box.onclick=e=>{if(e.target===box)close()};
 box.onkeydown=e=>{if(e.key==="Escape")close();else if(e.key==="Tab"){e.preventDefault();b.focus()}};
 document.body.append(box);b.focus({preventScroll:true})}
q.onclick=open;
function sync(){const b=fr.hidden?null:bar.querySelector('button[aria-pressed="true"]'),n=b?b.textContent.trim():"";if(!n&&box)close();
 name.textContent=n;document.body.classList.toggle("gfull",Object.hasOwn(FULL,n));document.body.style.setProperty("--gbg",FULL[n]||"");q.hidden=!Object.hasOwn(HELP,n);q.style.display=q.hidden?"none":"";q.setAttribute("aria-label",n+"怎麼玩")}
new MutationObserver(sync).observe(bar,{subtree:true,childList:true,attributes:true,attributeFilter:["aria-pressed"]});
new MutationObserver(sync).observe(fr,{attributes:true,attributeFilter:["hidden"]});sync();
})();
