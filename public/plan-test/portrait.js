(()=>{
// 手機固定直向。安卓從主畫面圖示打開時可以真的鎖住（這裡和 manifest.json 都有設）；
// iPhone 不開放網頁鎖方向，所以轉橫時蓋一張「請轉回直向」，底下的頁面和遊戲都不動。平板和電腦不管。
// 兩個版本共用這支檔案。
if(window.top!==window||Math.min(screen.width,screen.height)>=600||!matchMedia("(pointer:coarse)").matches)return;
try{screen.orientation.lock("portrait").catch(()=>{})}catch(e){}
// 看手機本身的方向，不看畫面長寬，才不會被跳出來的鍵盤騙到
const wide=()=>{const t=screen.orientation&&screen.orientation.type;return t?t.startsWith("landscape"):Math.abs(window.orientation||0)===90};
const css=document.createElement("style");
css.textContent=`#turn{position:fixed;inset:0;width:100vw;height:100vh;height:100dvh;max-width:none;max-height:none;margin:0;border:0;padding:0;background:#cfeaff;color:#17332e;text-align:center;font-size:20px;line-height:1.5;outline:0;touch-action:none}
#turn[open]{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px}#turn b{font-size:24px}
#turn i{width:46px;height:78px;border:4px solid #1f4c9a;border-radius:11px;background:#fff;animation:turn 2.4s ease-in-out infinite}
@keyframes turn{0%,20%{transform:rotate(90deg)}60%,100%{transform:none}}@media(prefers-reduced-motion:reduce){#turn i{animation:none}}`;
document.head.append(css);
// 用 dialog 才蓋得住其他已經打開的小視窗
const d=document.createElement("dialog");d.id="turn";d.tabIndex=-1;d.append(document.createElement("i"),Object.assign(document.createElement("b"),{textContent:"請把手機轉回直向"}),"轉回來就會接著剛才的畫面");
d.addEventListener("cancel",e=>e.preventDefault());document.body.append(d);
const fit=()=>{if(wide()){if(!d.open)d.showModal()}else if(d.open)d.close()};
if(screen.orientation&&screen.orientation.addEventListener)screen.orientation.addEventListener("change",fit);
for(const t of["orientationchange","resize","pageshow"])addEventListener(t,fit);
fit();
})();
