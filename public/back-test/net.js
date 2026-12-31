// 連線共用元件：開房、加入、斷線重連、離開。跟玩哪一款無關，之後的連線遊戲都用這支。
// 只會送出：裝置的隨機代碼、暱稱、房號和遊戲動作。不讀取其他任何資料。
(()=>{
const read=k=>{try{return localStorage.getItem(k)}catch(e){return null}},write=(k,v)=>{try{v===null?localStorage.removeItem(k):localStorage.setItem(k,v)}catch(e){}};
const KEY="net-room:";
let mem; // 無法存檔時（例如私密瀏覽被擋）至少這次開啟期間不變
function id(){let v=read("net-id")||mem;if(!/^[0-9a-f]{32}$/.test(v||"")){v=[...crypto.getRandomValues(new Uint8Array(16))].map(b=>b.toString(16).padStart(2,"0")).join("");write("net-id",v)}return mem=v}
window.Net={
 url:()=>(window.NET_URL||"").replace(/\/+$/,""),
 get name(){return read("net-name")||""},set name(v){write("net-name",v)},
 saved:game=>read(KEY+game),
 // onLive(對手的即時畫面，只有即時遊戲會用到)、onRoom(房間狀態)、onLine("on"|"off"|"wait")、onEnd(原因)
 open(game,{onRoom,onLine,onEnd,onLive}){
  let ws=null,code=null,back=false,want=false,tries=0,timer=0,pong=0,beat=0,epoch=0;
  const stop=()=>{want=false;epoch++;clearTimeout(timer);clearTimeout(pong);clearInterval(beat);if(ws){const w=ws;ws=null;try{w.close()}catch(e){}}};
  const later=()=>{if(!want)return;onLine("off");clearTimeout(timer);timer=setTimeout(dial,Math.min(8000,500*2**tries++)+Math.random()*300)};
  function drop(){clearInterval(beat);clearTimeout(pong);epoch++;const w=ws;ws=null;if(w)try{w.close()}catch(e){}later()}
  function dial(){
   if(!want)return;clearTimeout(timer);const me=++epoch;let w;
   try{w=ws=new WebSocket(Net.url().replace(/^http/,"ws")+"/ws/"+game+"/"+code)}catch(e){ws=null;return later()}
   pong=setTimeout(()=>{if(me===epoch)drop()},10000);
   w.onopen=()=>{if(me!==epoch)return;w.send(JSON.stringify({t:"hello",id:id(),name:Net.name,back}))};
   w.onmessage=e=>{if(me!==epoch)return;clearTimeout(pong);if(e.data==="pong")return;
    let m;try{m=JSON.parse(e.data)}catch(x){return}
    if(m.t==="end"){stop();if(m.why!=="moved")write(KEY+game,null);onEnd(m.why)}
    else if(m.t==="room"){if(!back||tries){back=true;write(KEY+game,code)}tries=0;onLine("on");onRoom(m,code)}
    else if(m.t==="live"&&onLive)onLive(m)};
   w.onclose=()=>{if(me===epoch)drop()};
   clearInterval(beat);beat=setInterval(check,25000);
  }
  // 手機切出去再回來時，連線常常已經斷了卻沒通知，所以主動問一聲
  function check(){if(!ws||ws.readyState!==1)return;const me=epoch;try{ws.send("ping")}catch(e){}clearTimeout(pong);pong=setTimeout(()=>{if(me===epoch)drop()},4000)}
  const wake=()=>{if(!want||document.hidden)return;if(ws&&ws.readyState===1)check();else if(!ws){tries=0;dial()}};
  document.addEventListener("visibilitychange",wake);addEventListener("online",wake);addEventListener("pageshow",wake);
  const go=(c,b)=>{stop();code=c;back=b;want=true;tries=0;onLine("wait");dial()};
  return{
   async create(opt){stop();onLine("wait");const me=epoch;let r;
    try{const c=new AbortController(),t=setTimeout(()=>c.abort(),12000);r=await fetch(Net.url()+"/api/new/"+game+(opt?"?opt="+encodeURIComponent(opt):""),{method:"POST",signal:c.signal});r=await r.json();clearTimeout(t)}catch(e){r=null}
    if(me!==epoch)return;if(r&&/^\d{6}$/.test(r.code))go(r.code,false);else onEnd(r&&r.err==="busy"?"busy":"net")},
   join:c=>go(c,false),
   resume(){const c=read(KEY+game);if(!/^\d{6}$/.test(c||""))return false;go(c,true);return true},
   send(m){if(!ws||ws.readyState!==1)return false;ws.send(JSON.stringify(m));return true},
   // 離開房間（讓出座位）；pause 只是先斷線，座位還在
   leave(){write(KEY+game,null);if(ws&&ws.readyState===1){try{ws.send('{"t":"leave"}')}catch(e){}const w=ws;ws=null;stop();setTimeout(()=>{try{w.close()}catch(e){}},1500)}else stop()},
   pause:stop,
  };
 }};
})();
