(()=>{
const KEY="temple-share",isGame=k=>["dog-","carjam-v2","td_","td-","idleRogue","wool.","twrich_","nonogram:","dawn-tactics","gomoku-v1","xq-bigsmall","tiaoqi-v1","fangkuai-v1","majiang","paopao","daoshui","landking","gongta","game:"].some(p=>k.startsWith(p));
window.bk={KEY,isGame};
const box=el("div","","box");box.innerHTML='<h3>資料備份</h3><p><small>紀錄只存在這台裝置的瀏覽器裡，不會自動上傳。建議每月匯出一次。</small></p><details><summary>檔案去哪了？怎麼匯入？</summary><p><b>匯出後的檔案</b>（檔名 backup-日期.json）<br>iPhone 用 Safari 開：「檔案」App →「下載項目」<br>iPhone 從主畫面圖示開：會跳出分享選單，選「儲存到檔案」<br>Android：「檔案」或「下載」App<br>電腦：「下載」資料夾<br>想放雲端，再自己上傳到 Google 雲端硬碟。</p><p><b>匯入備份</b><br>1. 在要還原的裝置打開這個網頁<br>2. 按「匯入備份」<br>3. 選那個 backup 檔（放在雲端的話，先下載到裝置）<br>4. 畫面自動重新整理就完成了</p><p>同一筆紀錄和遊戲進度會以備份檔的內容為準；不忘島會整個換成備份檔裡的內容。備份檔裡有你的帳目，不要傳給別人。</p></details><div class="row"><button class="go" id="bk-out">匯出備份</button><button id="bk-in">匯入備份</button></div><input type="file" id="bk-file" accept=".json,application/json" hidden><p id="bk-msg"></p>';
$("m").append(box);
$("bk-out").onclick=()=>{const games={};for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(isGame(k))games[k]=localStorage.getItem(k)}
 const f=new File([JSON.stringify({items,games,plan:localStorage.getItem(KEY+"-plan")||undefined})],"backup-"+today+".json",{type:"application/json"});
 const down=()=>{const a=document.createElement("a");a.href=URL.createObjectURL(f);a.download=f.name;a.click();$("bk-msg").textContent="備份檔已下載"};
 // iPhone 主畫面版：打開分享選單，選「儲存到檔案」
 if(navigator.standalone&&navigator.canShare?.({files:[f]}))navigator.share({files:[f]}).then(()=>$("bk-msg").textContent="備份檔已交給你選的位置",e=>{if(e.name==="AbortError")$("bk-msg").textContent="已取消，還沒有備份";else down()});else down()};
$("bk-in").onclick=()=>$("bk-file").click();
$("bk-file").onchange=async e=>{try{const d=JSON.parse(await e.target.files[0].text());if(!d.items)throw 0;
 localStorage.setItem(KEY,JSON.stringify({...items,...d.items}));for(const k in d.games||{})if(isGame(k))localStorage.setItem(k,d.games[k]);if(typeof d.plan==="string"){const o=JSON.parse(d.plan);if(o&&o.v===1)localStorage.setItem(KEY+"-plan",d.plan)}location.reload()}
 catch(x){$("bk-msg").textContent="這個檔案無法匯入"}e.target.value=""};
})();
