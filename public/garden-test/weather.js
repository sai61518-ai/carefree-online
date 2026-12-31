// 天氣小黑熊：資料來自 Open-Meteo（免金鑰）；抓不到時顯示當月插畫
(()=>{
const dt=document.getElementById("dt");if(!dt)return;
const CITY={"臺北":[25.04,121.56],"新北":[25.01,121.46],"基隆":[25.13,121.74],"桃園":[24.99,121.30],"新竹":[24.80,120.97],"苗栗":[24.56,120.82],"臺中":[24.15,120.67],"彰化":[24.08,120.54],"南投":[23.91,120.69],"雲林":[23.71,120.54],"嘉義":[23.48,120.45],"臺南":[22.99,120.21],"高雄":[22.63,120.30],"屏東":[22.67,120.49],"宜蘭":[24.75,121.75],"花蓮":[23.98,121.60],"臺東":[22.75,121.15],"澎湖":[23.57,119.58],"金門":[24.43,118.32],"連江":[26.16,119.95]};
const HERE="目前位置",CK="temple-city",MK="temple-wxmode";
const get=k=>{try{return localStorage.getItem(k)}catch(e){return null}},put=(k,v)=>{try{localStorage.setItem(k,v)}catch(e){}};

/* ---------- 畫圖 ---------- */
const F="#3d3d4a",D="#2f2f3a";
const dot=(x,y,r,f,x2="")=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" ${x2}/>`;
const line=(d,c,w,x="")=>`<path d="${d}" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" fill="none" ${x}/>`;
const shape=(d,f,x="")=>`<path d="${d}" fill="${f}" ${x}/>`;
const EYES=[-34,34].map(x=>dot(x,-214,11,"#fff")+dot(x*.97,-213,7,"#1f1f27")+dot(x*.97+3,-216,2.5,"#fff")).join("");
const SHUT=line("M-45 -214 Q-33 -202 -21 -214M21 -214 Q33 -202 45 -214","#15151c",5);
function bear({coat,arm=F,boots=D,eyes=EYES,left,right,back="",hat="",front="",anim="wx-bob"}){
 const hand=(x,y)=>dot(x,y,18,F);
 return `<g transform="translate(195 660)"><g class="${anim}">
 <ellipse cx="-44" cy="-12" rx="32" ry="20" fill="${boots}"/><ellipse cx="44" cy="-12" rx="32" ry="20" fill="${boots}"/>${back}
 ${coat?shape("M-80 -34 Q-86 -170 0 -174 Q86 -170 80 -34 Q0 -10 -80 -34Z",coat)+shape("M-48 -156 L0 -96 L48 -156Z",F)+dot(0,-70,6,"#fff")+dot(0,-46,6,"#fff")+line("M-38 -146 L0 -112 L38 -146","#fffaf0",15)
   :`<ellipse cx="0" cy="-90" rx="76" ry="84" fill="${F}"/>`+line("M-42 -128 L0 -92 L42 -128","#fffaf0",19)}
 ${left||line("M-66 -128 Q-104 -96 -88 -62",arm,34)+hand(-87,-60)}
 ${right||line("M66 -128 Q104 -96 88 -62",arm,34)+hand(87,-60)}
 ${dot(-60,-272,28,F)+dot(60,-272,28,F)+dot(-60,-272,13,"#8a6f73")+dot(60,-272,13,"#8a6f73")}
 <ellipse cx="0" cy="-208" rx="86" ry="76" fill="${F}"/><ellipse cx="0" cy="-180" rx="36" ry="27" fill="#f3dcc0"/><ellipse cx="0" cy="-192" rx="13" ry="9" fill="#2a2a33"/>
 ${line("M-13 -172 Q0 -157 13 -172","#2a2a33",4)}${eyes}
 <ellipse cx="-58" cy="-186" rx="13" ry="8" fill="#f59a9a" opacity=".75"/><ellipse cx="58" cy="-186" rx="13" ry="8" fill="#f59a9a" opacity=".75"/>${hat}${front}</g></g>`}
const bg=(sky,g1,g2)=>`<rect x="30" y="180" width="340" height="520" fill="${sky}"/>`+shape("M0 610 Q100 545 215 598 T390 580V700H0Z",g1)+shape("M0 662 Q120 620 245 656 T390 645V700H0Z",g2);
const sun=(c,r=42)=>`<g class="wx-spin">${line("M312 204v-18M312 320v18M254 262h-18M370 262h18M271 221l-13-13M353 303l13 13M353 221l13-13M271 303l-13 13",c,9)}</g>`+dot(312,262,r,c);
const cloud=(x,y,s,c,cls="wx-drift")=>`<g class="${cls}" fill="${c}"><g transform="translate(${x} ${y}) scale(${s})"><ellipse rx="52" ry="22"/>${dot(-10,-16,24,c)+dot(20,-10,19,c)}</g></g>`;
const fall=(n,draw,cls)=>Array.from({length:n},(_,i)=>`<g class="${cls}" style="animation-delay:-${(i*.41%2).toFixed(2)}s">${draw(45+(i*137+i*i*31%97)%300,220+(i*101+i*i*53%89)%330,i)}</g>`).join("");
const hat=(c,band)=>`<ellipse cx="0" cy="-260" rx="88" ry="17" fill="${c}"/>`+shape("M-48 -262 Q-46 -314 0 -314 Q46 -314 48 -262Z",c)+shape("M-48 -266 Q0 -252 48 -266 L47 -278 Q0 -265 -47 -278Z",band);
const beanie=c=>shape("M-78 -250 Q-70 -326 0 -326 Q70 -326 78 -250Z",c)+line("M-76 -250 Q0 -280 76 -250","#fff",18)+dot(0,-328,18,"#fff");
const hold=(c,item,arm)=>line("M66 -130 Q100 -112 104 -96",arm||F,34)+item+dot(104,-94,18,F);
const lantern=(c,rim)=>`<path d="M104 -90v16" stroke="#8a5a3c" stroke-width="5"/><rect x="82" y="-76" width="46" height="50" rx="18" fill="${c}" stroke="${rim}" stroke-width="6"/>`;
const flower=(x,y,c,s=1)=>[0,72,144,216,288].map(a=>dot(x+9*s*Math.cos(a*Math.PI/180),y+9*s*Math.sin(a*Math.PI/180),7*s,c)).join("")+dot(x,y,5*s,"#ffd34d");

const WX={
 sunny:()=>bg("#bfe6fb","#b9e3a4","#9fd68a")+sun("#ffd86b")+cloud(92,300,1,"#fff")+bear({hat:hat("#f7d98e","#e8736a"),right:`<g class="wx-wave">${line("M62 -130 Q118 -132 130 -170",F,34)+dot(131,-174,20,F)}</g>`}),
 hot:()=>bg("#ffe0b8","#f3d98f","#e9c872")+sun("#ff9a4d",50)+bear({eyes:`<path d="M-58 -226h48q0 30-24 30t-24-30ZM10 -226h48q0 30-24 30t-24-30Z" fill="#2b3450"/>`+line("M-10 -222h20","#2b3450",5),right:hold(0,`<g class="wx-wave2">${line("M104 -94v-40","#c98a3a",8)}<rect x="84" y="-192" width="40" height="64" rx="18" fill="#ff8fa3"/><rect x="84" y="-160" width="40" height="32" fill="#8fd6c8"/></g>`),front:`<g class="wx-drip" fill="#7cc6f2"><path d="M70 -262q14 20 0 26q-14-6 0-26Z"/></g>`}),
 cloudy:()=>bg("#d3e2ec","#b7d8ae","#a2c99a")+cloud(100,290,1.5,"#fff")+cloud(290,250,1.8,"#eef3f7","wx-drift2")+bear({coat:"#a9d6b4",arm:"#93c7a0",right:hold(0,line("M104 -96 Q140 -190 118 -300","#8a8a96",3)+`<g class="wx-bob"><ellipse cx="118" cy="-336" rx="30" ry="36" fill="#ff9fb0"/></g>`,"#93c7a0")}),
 fog:()=>bg("#dfe6e8","#c5d5ca","#b4c8bc")+bear({coat:"#c9b8e0",arm:"#b7a3d4",right:hold(0,`<circle class="wx-glow" cx="105" cy="-52" r="58" fill="#ffe79a" opacity=".55"/>`+lantern("#ffe38a","#b98a3a"),"#b7a3d4")})+[[300,.9],[430,.8],[560,.75],[640,.6]].map(([y,o],i)=>`<g class="${i%2?"wx-drift2":"wx-drift"}" opacity="${o}">${line(`M20 ${y}h150M200 ${y+26}h170`,"#fff",22)}</g>`).join(""),
 rain:()=>bg("#c3d6e6","#a9cdb4","#93bea3")+cloud(90,240,1.6,"#eef4f9")+cloud(310,232,1.7,"#eef4f9")+fall(24,(x,y)=>line(`M${x} ${y}l-6 20`,"#5f97c6",4),"wx-fall")+`<ellipse cx="195" cy="662" rx="130" ry="18" fill="#9cc4e4"/>`+bear({coat:"#ffd34d",arm:"#f7c531",boots:"#f2b21b",right:`<g class="wx-sway">${line("M84 -118V-326","#8a5a3c",8)}${shape("M-32 -318Q-16 -400 84 -402Q184 -400 200 -318Q171 -336 142 -318Q113 -336 84 -318Q55 -336 26 -318Q-3 -336 -32 -318Z","#f0857b")}</g>`+line("M66 -130Q92 -118 84 -122","#f7c531",34)+dot(84,-122,18,F)}),
 thunder:()=>bg("#9ea6c4","#8a9db0","#7a8ea3")+`<rect class="wx-flash" x="30" y="180" width="340" height="520" fill="#fff"/>`+cloud(100,250,1.9,"#737b9c","")+cloud(295,235,2,"#666e8f","")+`<g class="wx-bolt">${shape("M300 260l-42 78h28l-22 68 70-94h-30l26-52Z","#ffe14d")}</g>`+fall(18,(x,y)=>line(`M${x} ${y}l-8 24`,"#dbeaff",4),"wx-fall")+bear({coat:"#7db8de",arm:"#6aa6cd",eyes:SHUT,anim:"wx-shake",left:line("M-66 -128Q-120 -170 -84 -216","#6aa6cd",34),right:line("M66 -128Q120 -170 84 -216","#6aa6cd",34),front:dot(-82,-222,22,F)+dot(82,-222,22,F)}),
 cold:()=>bg("#d6ecfb","#eef6fc","#fff")+fall(22,(x,y,i)=>dot(x,y,4+i%3,"#fff",'stroke="#9fc6e4" stroke-width="1.5"'),"wx-snow")+bear({coat:"#e8736a",arm:"#d8635a",boots:"#8a5a3c",anim:"wx-shake",hat:beanie("#5f8fd6"),front:line("M-58 -142Q0 -112 58 -142","#5f8fd6",26)+line("M34 -128L44 -68","#5f8fd6",24),right:hold(0,`<rect x="86" y="-122" width="40" height="40" rx="9" fill="#fff" stroke="#5f8fd6" stroke-width="5"/><g class="wx-steam">${line("M98 -132q-10-14 0-26M116 -134q-10-14 0-26","#9fc6e4",6)}</g>`,"#d8635a")}),
 night:()=>bg("#b9bce8","#9aa8cf","#8695c0")+fall(14,(x,y,i)=>dot(x,y-10,3+i%3,"#fffbe6"),"wx-tw")+dot(306,256,44,"#ffefad")+dot(326,240,38,"#b9bce8")+bear({coat:"#8fc6e8",arm:"#7db8de",eyes:SHUT,anim:"wx-breathe",right:hold(0,lantern("#ffd86b","#c98a3a"),"#7db8de"),hat:shape("M-70 -252Q-20 -334 54 -300Q104 -282 116 -224Q84 -258 70 -252Q0 -282 -70 -252Z","#6d87d6")+line("M-72 -250Q0 -284 72 -250","#fff",15)+dot(117,-218,15,"#fff")})+`<g class="wx-steam" fill="#4d4f8a" font-weight="700" font-size="44"><text x="290" y="420">Z</text></g>`};

// 12 個月
const sparkle=(c,c2)=>fall(14,(x,y,i)=>dot(x,y,5+i%3,i%2?c:c2),"wx-tw");
const petals=(c,c2)=>fall(18,(x,y,i)=>`<ellipse cx="${x}" cy="${y}" rx="9" ry="5" transform="rotate(${i*47} ${x} ${y})" fill="${i%2?c:c2}"/>`,"wx-snow");
const M=[
 ["迎新年",()=>bg("#ffe3d8","#f6c7a0","#efb489")+sparkle("#ffb02e","#ff7a6b")+bear({coat:"#e2574a",arm:"#d0453a",right:hold(0,`<rect x="82" y="-142" width="44" height="60" rx="6" fill="#d8322a" stroke="#ffd34d" stroke-width="5"/>${dot(104,-112,9,"#ffd34d")}`,"#d0453a")})],
 ["提燈籠",()=>bg("#c9c4ee","#a7a6d6","#9493c8")+sparkle("#ffe9a0","#fff")+bear({coat:"#f2a65a",arm:"#e2944a",right:hold(0,`<g class="wx-glow">${dot(104,-50,54,"#ffd86b",'opacity=".5"')}</g>`+lantern("#ef5b4c","#f3c95c"),"#e2944a")})],
 ["賞櫻",()=>bg("#ffe6ee","#cfe8bd","#bbdda7")+flower(80,265,"#ffb3c8",2.2)+flower(300,240,"#ffc4d5",2.8)+petals("#ffaac2","#ffd0de")+bear({coat:"#ffb3c8",arm:"#f79fb8",hat:flower(46,-272,"#ff8fb0",1.8)})],
 ["放風箏",()=>bg("#cdeeff","#c3e8a8","#a9db92")+petals("#fff","#fff6c9")+bear({coat:"#8fd6c8",arm:"#7cc6b8",right:hold(0,line("M104 -96Q150 -220 90 -360","#6c7a89",3)+`<g class="wx-sway2">${shape("M90 -430l44 50-44 50-44-50Z","#ffb02e")}${line("M90 -430v100M46 -380h88","#fff",4)}</g>`,"#7cc6b8")})],
 ["康乃馨",()=>bg("#ffeede","#d5e9b8","#c2dea2")+sparkle("#ff9fb0","#ffd34d")+bear({coat:"#b9a4e0",arm:"#a78fd4",right:hold(0,line("M104 -92v-66","#5e9e52",8)+flower(104,-166,"#ff6f8e",2.2),"#a78fd4")})],
 ["端午吃粽",()=>bg("#d9f2e4","#b5dfa0","#9bd08a")+cloud(100,290,1,"#fff")+sun("#ffd86b",36)+bear({coat:"#f7e3a0",arm:"#e9d184",right:hold(0,shape("M104 -160l40 66h-80Z","#5e9e52",'stroke="#3f7d38" stroke-width="7" stroke-linejoin="round"')+line("M80 -118h48","#f3dcc0",5),"#e9d184")})],
 ["吃西瓜",()=>bg("#bfe9f7","#ffe6b0","#f7d795")+sun("#ffb84d")+bear({hat:hat("#8fd0ee","#4f9fd0"),right:hold(0,shape("M54 -132h100a50 50 0 0 1-100 0Z","#ff6b6b",'stroke="#57a857" stroke-width="10"')+dot(86,-116,4,D)+dot(108,-104,4,D)+dot(128,-118,4,D))})],
 ["扇扇涼",()=>bg("#d5f0f5","#bfe3b0","#a8d79c")+sparkle("#fff","#ffe9a0")+bear({coat:"#7db8de",arm:"#6aa6cd",right:`<g class="wx-wave2">${hold(0,line("M104 -94v-30","#c98a3a",8)+dot(104,-166,44,"#fff4cf",'stroke="#e2944a" stroke-width="7"'),"#6aa6cd")}</g>`})],
 ["中秋賞月",()=>bg("#b7bde6","#9fb0c9","#8a9db9")+dot(300,268,58,"#ffe99a")+sparkle("#fffbe6","#fff")+bear({coat:"#f2a65a",arm:"#e2944a",right:hold(0,dot(104,-124,34,"#d9933f")+dot(104,-124,20,"#f3c26b"),"#e2944a")})],
 ["南瓜季",()=>bg("#ffe2c2","#d9c58a","#c8b276")+petals("#e8894a","#d9a43a")+bear({coat:"#8a76b8",arm:"#7864a6",hat:shape("M-74 -258L0 -366L74 -258Z","#5b4a86")+line("M-92 -258h184","#5b4a86",18),right:hold(0,`<ellipse cx="108" cy="-78" rx="42" ry="34" fill="#f59a3a"/>${line("M108 -110v-14","#5e8a42",9)}`,"#7864a6")})],
 ["撿落葉",()=>bg("#f6ead2","#e0c58c","#d0b075")+petals("#e0752f","#c9502f")+bear({coat:"#c98a5a",arm:"#b87a4a",hat:beanie("#d9a43a"),right:hold(0,shape("M104 -180q48 36 0 86q-48-50 0-86Z","#e0752f")+line("M104 -168v76","#8a5a3c",5),"#b87a4a")})],
 ["聖誕快樂",()=>bg("#cfe4f7","#eef6fc","#fff")+fall(18,(x,y,i)=>dot(x,y,4+i%3,"#fff"),"wx-snow")+bear({coat:"#d8423a",arm:"#c4352f",boots:"#4a3a32",hat:shape("M-72 -256Q-30 -356 52 -316Q96 -292 108 -234Q76 -268 68 -258Q0 -288 -72 -256Z","#d8423a")+line("M-76 -252Q0 -288 76 -252","#fff",19)+dot(110,-230,17,"#fff"),right:hold(0,`<rect x="80" y="-138" width="50" height="48" rx="5" fill="#3f9e66"/>${line("M105 -138v48M80 -114h50","#ffd34d",7)}`,"#c4352f")})]];
const NAME={sunny:"晴天",hot:"很熱",cloudy:"多雲",fog:"起霧",rain:"下雨",thunder:"雷雨",cold:"很冷",night:"晚上"};
function kind(c){const k=c.weather_code,t=c.temperature_2m;
 if(k>=95)return"thunder";if((k>=51&&k<=67)||(k>=80&&k<=82))return"rain";if((k>=71&&k<=77)||k===85||k===86)return"cold";
 if(k===45||k===48)return"fog";if(c.is_day===0)return"night";if(t>=32)return"hot";if(t<=15)return"cold";return k>=2?"cloudy":"sunny"}

/* ---------- 版面 ---------- */
const st=document.createElement("style");st.textContent=`
#wx{display:flex;align-items:center;gap:7px;width:max-content;margin:6px 0 0;padding:0;border:0;background:none;box-shadow:none;pointer-events:auto;text-align:left;font:inherit;color:#14304a;line-height:1.3;text-shadow:0 0 4px #fff,0 0 3px #fff,0 0 2px #fff;cursor:pointer}
#wx svg,#wxp svg{display:block;flex:none;width:44px;height:62px;margin:0;padding:0;border:0;border-radius:10px;background:none;opacity:.85}
#wx b{display:block;font-size:15px}#wx small{display:block;font-size:10px}
#wxp{position:fixed;inset:0;z-index:20;display:flex;align-items:center;justify-content:center;background:#0d2a4766;text-shadow:none}
#wxp[hidden]{display:none}
#wxp .card{width:min(300px,88vw);padding:16px;border-radius:18px;background:#fbfdff;color:#14304a;display:flex;flex-direction:column;gap:10px;font-size:14px}
#wxp .card>svg{width:96px;height:135px;align-self:center;opacity:1}
#wxp select,#wxp button{width:100%;margin:0;padding:9px;border-radius:10px;border:1.5px solid #b9cde0;background:#fff;color:#14304a;font:inherit}
#wxp .two{display:flex;gap:8px}#wxp [aria-pressed="true"]{background:#1f4c9a;border-color:#1f4c9a;color:#fff}
.wx-bob{animation:wxbob 3s ease-in-out infinite}.wx-shake{animation:wxshake .5s linear infinite}
.wx-breathe{transform-origin:0 0;animation:wxbr 4s ease-in-out infinite}
.wx-wave{transform-origin:62px -130px;animation:wxwave 1.4s ease-in-out infinite}
.wx-wave2{transform-origin:104px -94px;animation:wxwave 1s ease-in-out infinite}
.wx-sway{transform-origin:84px -122px;animation:wxwave 3s ease-in-out infinite}
.wx-sway2{transform-origin:90px -380px;animation:wxwave 2.4s ease-in-out infinite}
.wx-spin{transform-origin:312px 262px;animation:wxspin 20s linear infinite}
.wx-drift{animation:wxdrift 7s ease-in-out infinite alternate}.wx-drift2{animation:wxdrift 9s ease-in-out infinite alternate-reverse}
.wx-fall{animation:wxfall .9s linear infinite}.wx-snow{animation:wxsnow 2.6s linear infinite}
.wx-tw,.wx-glow{animation:wxtw 2.4s ease-in-out infinite}.wx-steam,.wx-drip{animation:wxup 2.2s ease-in-out infinite}
.wx-flash{opacity:0;animation:wxflash 3.5s infinite}.wx-bolt{animation:wxbolt 3.5s infinite}
@keyframes wxbob{50%{transform:translateY(-8px)}}@keyframes wxshake{25%{transform:translateX(-4px)}75%{transform:translateX(4px)}}
@keyframes wxbr{50%{transform:scale(1.03,1.045)}}@keyframes wxwave{50%{transform:rotate(-14deg)}}@keyframes wxspin{to{transform:rotate(360deg)}}
@keyframes wxdrift{to{transform:translateX(34px)}}@keyframes wxfall{from{transform:translate(8px,-30px);opacity:0}30%{opacity:1}to{transform:translate(-16px,60px);opacity:0}}
@keyframes wxsnow{from{transform:translateY(-30px);opacity:0}30%{opacity:1}to{transform:translate(14px,60px);opacity:0}}
@keyframes wxtw{50%{opacity:.25}}@keyframes wxup{from{transform:translateY(8px);opacity:0}40%{opacity:1}to{transform:translateY(-14px);opacity:0}}
@keyframes wxflash{0%,8%{opacity:.8}4%,14%,100%{opacity:0}}@keyframes wxbolt{0%,20%{opacity:1}30%,90%{opacity:.15}}
@media(prefers-reduced-motion:reduce){#wx [class^="wx-"],#wxp [class^="wx-"]{animation:none}}`;
document.head.append(st);
const svg=body=>`<svg viewBox="30 180 340 500" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${body}</svg>`;
const card=document.createElement("button");card.id="wx";card.type="button";card.setAttribute("aria-label","天氣設定");dt.after(card);
const panel=document.createElement("div");panel.id="wxp";panel.hidden=true;
panel.innerHTML=`<div class="card" role="dialog" aria-label="天氣設定"><b>天氣設定</b><div id="wx-big" style="display:contents"></div>
<div class="two"><button type="button" data-m="weather">跟著天氣</button><button type="button" data-m="month">每月插畫</button></div>
<label>城市<select id="wx-city">${[HERE,...Object.keys(CITY)].map(n=>`<option>${n}</option>`).join("")}</select></label>
<label>預覽樣式（只是看看）<select id="wx-try"><option value="">目前實際畫面</option>${Object.entries(NAME).map(([k,n])=>`<option value="${k}">${n}</option>`).join("")}${M.map((m,i)=>`<option value="${i}">${i+1}月 ${m[0]}</option>`).join("")}</select></label>
<button type="button" id="wx-close">完成</button>
<small>天氣資料：<a href="https://open-meteo.com/" target="_blank" rel="noopener">Open-Meteo</a></small></div>`;
document.body.append(panel);
const q=s=>panel.querySelector(s);
let mode=get(MK)==="month"?"month":"weather",data=null,note="",last=0,seq=0,shown="";
q("#wx-city").value=get(CK)||HERE;if(!q("#wx-city").value)q("#wx-city").value=HERE;

function view(){const t=q("#wx-try").value,now=new Date().getMonth(),city=q("#wx-city").value;
 let art,title,a,b;
 if(t!==""){const isM=/^\d+$/.test(t);art=isM?M[t][1]:WX[t];title="預覽";a=isM?M[t][0]:NAME[t];b=""}
 else if(mode==="weather"&&data){const c=data.current,d=data.daily,k=kind(c);art=WX[k];title=city;
  a=`${NAME[k]==="晚上"?"夜晚":k==="sunny"?"晴":NAME[k]} ${Math.round(c.temperature_2m)}°`;
  b=`${Math.round(d.temperature_2m_min[0])}–${Math.round(d.temperature_2m_max[0])}° ・降雨 ${d.precipitation_probability_max[0]??0}%`}
 else{art=M[now][1];title=`${now+1}月`;a=M[now][0];b=mode==="weather"?note:""}
 const html=art();
 if(html+title+a+b===shown)return;shown=html+title+a+b;
 card.innerHTML=svg(html)+`<span><small>${title}</small><b>${a}</b><small>${b}</small></span>`;
 q("#wx-big").innerHTML=svg(html);
 for(const x of panel.querySelectorAll("[data-m]"))x.setAttribute("aria-pressed",x.dataset.m===mode)}
const locate=()=>new Promise((ok,no)=>{if(!navigator.geolocation)return no();navigator.geolocation.getCurrentPosition(p=>ok([p.coords.latitude.toFixed(2),p.coords.longitude.toFixed(2)]),no,{timeout:8000,maximumAge:600000})});
async function load(){const id=++seq;data=null;shown="";
 if(mode==="month"){view();return}
 last=Date.now();note="天氣讀取中…";view();
 let pos=CITY[q("#wx-city").value];
 if(!pos){try{pos=await locate()}catch(e){if(id===seq){note="無法定位，點我選城市";view()}return}}
 try{const stop=new AbortController();setTimeout(()=>stop.abort(),10000);
  const r=await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${pos[0]}&longitude=${pos[1]}&current=temperature_2m,weather_code,is_day&daily=temperature_2m_max,temperature_2m_min,precipitation_probability_max&timezone=auto&forecast_days=1`,{signal:stop.signal});
  if(!r.ok)throw 0;const d=await r.json();if(!d.current||!d.daily)throw 0;if(id!==seq)return;data=d;view();
 }catch(e){if(id===seq){note="天氣暫時抓不到";last=0;view()}}}
card.onclick=()=>{panel.hidden=false};
const close=()=>{panel.hidden=true;q("#wx-try").value="";view()};
q("#wx-close").onclick=close;panel.onclick=e=>{if(e.target===panel)close()};
for(const x of panel.querySelectorAll("[data-m]"))x.onclick=()=>{mode=x.dataset.m;put(MK,mode);q("#wx-try").value="";load()};
q("#wx-city").onchange=()=>{put(CK,q("#wx-city").value);q("#wx-try").value="";load()};
q("#wx-try").onchange=view;
document.addEventListener("visibilitychange",()=>{if(!document.hidden&&(!last||Date.now()-last>18e5))load()});
setInterval(()=>{if(!document.hidden&&mode==="weather"&&Date.now()-last>18e5)load()},60000);
load();
})();
