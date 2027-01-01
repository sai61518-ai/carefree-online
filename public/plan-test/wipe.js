(()=>{
// 清除資料：在「設定」。只清記帳、只清遊戲、全部清除，按下去會再問一次。
// 兩版共用這個檔案。自己用和分享用在同一個瀏覽器裡共用遊戲存檔，但記帳、寵物各存各的，絕不能刪到另一版的紀錄。
// 存檔名稱要整個比對，不能用 temple 開頭來刪（temple 和 temple-share 會混在一起）。
const{KEY,isGame}=window.bk,OTHER=KEY==="temple"?"temple-share":"temple",FLAG="wipe-done";
const MONEY=new Set(["m","c","r","p","dl","i","cat","sub"]); // 收支、信用卡、固定支出、已繳清、延到下期、分期、大項、細項
const PREF=["temple-pie","temple-city","temple-wxmode","daily-news-last","daily-news-off","net-id","net-name"];
const keys=()=>{const o=[];try{for(let i=0;i<localStorage.length;i++)o.push(localStorage.key(i))}catch(e){}return o};
const gameKeys=()=>keys().filter(k=>isGame(k)||k==="fangkuai-net"||k.startsWith("net-room:"));
const moneyIds=()=>Object.keys(items).filter(id=>MONEY.has(items[id]?.k));
const has=k=>{try{return localStorage.getItem(k)!==null}catch(e){return false}};
const ready=()=>!$("madd").disabled; // 紀錄讀完了沒
const own=()=>PETS.length>0;

// 另一版的紀錄裡也抄了一份「狗狗在哪」「疏通停車場」的關卡，不拿掉的話，打開另一版時會跑回來。只拿掉這一項
function otherGames(){try{const o=JSON.parse(localStorage.getItem(OTHER));if(o&&o.games){delete o.games;localStorage.setItem(OTHER,JSON.stringify(o))}}catch(e){}}
async function drop(ids){if(col)for(const id of ids)await col.doc(id).delete();
 const left={...items};for(const id of ids)delete left[id];
 if(!col)localStorage.setItem(KEY,JSON.stringify(left));items=left}
async function wipe(what){
 if(what==="money")await drop(moneyIds());
 else{await drop(what==="all"?Object.keys(items):["games"].filter(k=>items[k]));
  for(const k of gameKeys())localStorage.removeItem(k);otherGames();
  if(what==="all")for(const k of[...PREF,KEY+"-plan"])localStorage.removeItem(k)}
 try{sessionStorage.setItem(FLAG,what);sessionStorage.setItem("app-skip",1)}catch(e){}
 location.reload()}

const count=()=>{const n=k=>all(k).length;return[["收支",n("m")+n("i"),"筆"],["信用卡",n("c"),"張"],["固定支出",n("r"),"筆"],["自訂分類",n("cat")+n("sub"),"個"]].filter(x=>x[1]).map(x=>`${x[0]} ${x[1]} ${x[2]}`).join("、")};
const T={
 money:{name:"只清記帳",ask:"清除記帳資料？",done:"記帳資料已清除。",empty:()=>!moneyIds().length&&"目前沒有記帳資料。",
  gone:()=>[count()||"記帳資料",...(window.notifyBox?["信用卡繳費提醒"]:[])],
  keep:()=>[...(all("car").length?["汽車紀錄（加油、油耗、養車花費）"]:[]),(own()?"寵物、":"")+"籤詩、籤挑萬選、不忘島","遊戲進度"]},
 games:{name:"只清遊戲",ask:"清除遊戲進度？",done:"遊戲進度已清除。",empty:()=>!gameKeys().length&&!items.games&&"目前沒有遊戲進度。",
  gone:()=>["所有遊戲的關卡、存檔和戰績",...(has(OTHER)?["另一個版本的忘憂園共用同一份遊戲進度，也會一起清掉"]:[])],
  keep:()=>["記帳"+(all("car").length?"、汽車紀錄":"")+(own()?"、寵物":"")+"、籤詩、籤挑萬選、不忘島"]},
 all:{name:"全部清除",ask:"清除全部資料？",done:"全部資料已清除。",empty:()=>"",
  gone:()=>["記帳"+(count()?"（"+count()+"）":""),...(all("car").length?["汽車紀錄 "+all("car").length+" 筆"]:[]),"所有遊戲進度",...(own()?["後來新增的寵物、體重和餵食紀錄"]:[]),...(has(KEY+"-plan")?["不忘島的行程、備忘、心情等所有內容"]:[]),"籤詩、籤挑萬選的選項","天氣城市、新聞主題等設定"],
  keep:()=>[...(own()?["原本就寫在忘憂園裡的 "+PETS.length+" 隻寵物和舊體重"]:[]),...(window.notifyBox?["手機通知的開關"]:[]),...(has(OTHER)?["另一個版本的記帳紀錄（但遊戲進度和設定是共用的，會一起清掉）"]:[])]}};

document.head.append(el("style",`
#wbox .row button{min-height:46px}#wbox .all{color:var(--red);border-color:var(--red)}
#wipe{position:fixed;inset:0;box-sizing:border-box;width:100%;height:100%;max-width:none;max-height:none;margin:0;border:0;color:var(--ink);display:grid;place-items:center;background:#0b1f3f99;padding:calc(16px + env(safe-area-inset-top,0px)) 16px calc(16px + env(safe-area-inset-bottom,0px))}
#wipe>div{width:100%;max-width:420px;max-height:100%;overflow:auto;overscroll-behavior:contain;background:var(--card);border-top:5px solid var(--red);border-radius:14px;padding:18px}
#wipe h2{margin:0 0 8px;font-size:21px;color:var(--red)}#wipe h4{margin:10px 0 0;font-size:15px}#wipe ul{margin:2px 0;padding-left:22px}#wipe li{margin:2px 0}
#wipe .save{background:#fdf0cc;color:#4d3800;border-radius:10px;padding:10px 12px;margin:12px 0}#wipe .save button{display:block;width:100%;min-height:46px;margin-top:8px}#wipe .save p{margin:6px 0 0}#wipe .save p:empty{display:none}
#wipe .end{display:flex;gap:10px;position:sticky;bottom:-18px;margin:0 -18px -18px;padding:10px 18px 18px;background:var(--card)}#wipe .end button{flex:1;min-height:48px;border-radius:10px}`));

const box=el("div","","box"),row=el("div","","row"),say=el("p","");box.id="wbox";say.setAttribute("role","status");
for(const k in T){const b=el("button",T[k].name,k==="all"?"all":"");b.onclick=()=>open(k,b);row.append(b)}
box.append(el("h3","清除資料"),el("p","清掉就救不回來，想留的話先匯出備份。"),row,say);window.wipeBox=box;

const ul=l=>{const u=el("ul","");u.append(...l.map(x=>el("li",x)));return u};
let layer=null;
function open(k,from){if(layer)return;const t=T[k];say.textContent="";
 if(!ready())return say.textContent="紀錄還在讀取，請稍後再試。";
 const none=t.empty();if(none)return say.textContent=none;
 // 用 dialog：安卓的返回手勢會直接關掉這個視窗，不會離開忘憂園
 layer=el("dialog","");layer.id="wipe";layer.setAttribute("aria-label",t.ask);
 const d=el("div",""),save=el("div","清掉就救不回來。還沒備份的話，先存一份：","save"),out=el("button","匯出備份"),note=el("p",""),end=el("div","","end"),no=el("button","取消"),yes=el("button","確定清除","go"),keep=t.keep();
 // 借用「資料備份」的按鈕，結果也抄過來顯示
 const src=$("bk-msg"),watch=new MutationObserver(()=>note.textContent=src.textContent);watch.observe(src,{childList:true,characterData:true,subtree:true});
 out.onclick=()=>$("bk-out").click();note.setAttribute("role","status");save.append(out,note);
 const me=layer,close=()=>me.close();me.onclose=()=>{watch.disconnect();me.remove();layer=null;from.focus({preventScroll:true})};no.onclick=close;
 me.oncancel=e=>{if(no.disabled)e.preventDefault()};
 yes.onclick=async()=>{yes.disabled=no.disabled=out.disabled=true;yes.textContent="清除中…";try{await wipe(k);setTimeout(()=>{close();render();say.textContent="✓ "+t.done},3000)}catch(e){close();say.textContent="沒有清除完成，請再試一次。"}};
 end.append(no,yes);d.append(el("h2",t.ask),el("h4","會清掉"),ul(t.gone()));if(keep.length)d.append(el("h4","會留下"),ul(keep));d.append(save,end);layer.append(d);
 layer.onclick=e=>{if(e.target===layer&&!no.disabled)close()};
 document.body.append(layer);layer.showModal();no.focus({preventScroll:true})}

// 清完會重新整理，回到「設定」告訴人清好了
addEventListener("load",()=>{let k=null;try{k=sessionStorage.getItem(FLAG);sessionStorage.removeItem(FLAG)}catch(e){}
 if(!Object.hasOwn(T,k||""))return;tab("m");[...document.querySelectorAll("#mtabs button")].at(-1)?.click();say.textContent="✓ "+T[k].done;box.scrollIntoView({block:"center"})});
})();
