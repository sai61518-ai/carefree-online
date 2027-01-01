(()=>{
// 安卓的「從邊緣左右滑＝返回」由手機系統控制，網頁關不掉。這裡先墊幾層瀏覽紀錄，
// 讓返回先退一層：小視窗 → 頁面 → 島嶼；遊戲中和首頁要連滑兩次才會離開。
// 只在安卓啟用，iPhone 完全不動。忘憂園和單獨打開的連線遊戲頁共用這支檔案。
if(!/Android/i.test(navigator.userAgent))return;
// 有些手機的左右滑是 Chrome 自己的翻頁手勢，這種可以直接關掉
const css=document.createElement("style");css.textContent="html,body{overscroll-behavior-x:none}";document.head.append(css);
if(window.top!==window)return;
const MAX=8,WAIT=3000,$i=id=>document.getElementById(id),garden=!!$i("h"),frame=$i("gf");

// ── 瀏覽紀錄 ──
// Chrome 只認「點過畫面之後」加的紀錄，沒點就加的會被整批跳過，直接離開。
// 所以點畫面時一次補滿，返回的當下不補。
let pos=history.state?.back|0,popped=-1e9,armed=0,leaving=false;
const fill=()=>{leaving=false;try{while(pos<MAX){history.pushState({back:pos+1},"");pos++}}catch(e){}};
const tapped=()=>{const u=navigator.userActivation;if(u&&!u.isActive)return;armed=0;hide();if(pos<MAX||leaving)fill()};
for(const t of["click","touchend"])addEventListener(t,tapped,true);
// 手指點在遊戲框裡，外面收不到；改看瀏覽器的「剛點過」記號（維持五秒），返回前的舊記號不算
setInterval(()=>{const n=performance.now();if(pos<MAX&&!leaving&&n>armed&&n-popped>5500&&navigator.userActivation?.isActive)fill()},1000);

// ── 提示 ──
let tip=null,timer=0;
function hide(){clearTimeout(timer);if(tip)tip.hidden=true}
function say(t){if(!tip){tip=document.createElement("div");tip.setAttribute("role","status");
  tip.style.cssText="position:fixed;left:50%;bottom:calc(104px + env(safe-area-inset-bottom,0px));transform:translateX(-50%);z-index:2147483647;background:#14324af2;color:#fff;border-radius:99px;padding:12px 22px;font-size:17px;white-space:nowrap;pointer-events:none;box-shadow:0 3px 12px #0006"}
 document.body.append(tip);tip.textContent=t;tip.hidden=false;clearTimeout(timer);timer=setTimeout(hide,WAIT)}
// 第一次只提醒，三秒內再滑一次才算數
const twice=t=>{const n=performance.now();if(n<armed){armed=0;hide();return true}armed=n+WAIT;say(t);return false};

// ── 退一層：從最上面的開始找，退了就回傳 ──
const press=(box,btn)=>{const b=$i(box);if(!b||b.hidden)return false;const x=b.querySelector(btn);if(!x)return false;x.click();return true};
function step(){
 const d=[...document.querySelectorAll("dialog[open]")].pop();if(d)return d.close();
 const n=document.querySelector(".nethelp");if(n)return n.click();
 if(garden){
  if(press("ghelp","button")||press("wxp","#wx-close")||press("story",".back"))return;
  if(frame&&!frame.hidden){if(twice("再滑一次，離開遊戲")){tab("h");tab("g")}return}
  if($i("h").hidden){
   const form=document.querySelector("#f .pk .bx");
   if(!$i("f").hidden&&form&&!form.hidden){if(twice("再滑一次，放棄編輯"))form.querySelector(".ft button").click();return}
   const pet=$i("pd");if(pet&&!$i("p").hidden&&!pet.hidden){$i("back").click();return scrollTo(0,0)}
   tab("h");return scrollTo(0,0)}
 }
 // 最外層：把墊的紀錄一次退完，下一次返回就真的離開
 armed=0;twice(garden?"再滑一次，離開忘憂園":"再滑一次，離開遊戲");leaving=true;if(pos)history.go(-pos)}
addEventListener("popstate",e=>{const to=e.state?.back|0,down=to<pos;pos=to;popped=performance.now();if(down&&!leaving)step()});

// 換遊戲會在瀏覽紀錄多留一筆，返回時就只退到遊戲框裡的空白頁。清空時把框重新掛上，就不會留
if(frame){const rm=frame.removeAttribute.bind(frame);
 frame.removeAttribute=k=>{if((k!=="src"&&k!=="srcdoc")||!frame.hasAttribute(k))return rm(k);const m=document.createComment("");frame.replaceWith(m);rm(k);m.replaceWith(frame)}}
})();
