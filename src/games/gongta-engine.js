// 自動產生：內容是 g-gongta.html 裡 ENGINE 到 END 那一段，兩邊必須一樣，不要單獨改這個檔案
// 規則核心：不碰畫面，之後要做連線可以直接搬去用。場地寬 10、高 15
// 陣營 0＝沒人的塔，1＝玩家，2 以上＝電腦
const W=10,H=15,DT=.05,MAX=60,GROW=.7,RT=.78;
// rate 每秒出幾個、v 速度、p 在路上抵幾個兵、hit 打別人的塔扣幾級
const KIND=[{name:'步兵',rate:1.15,v:1.5,p:1,hit:1},{name:'騎兵',rate:.92,v:2.9,p:1,hit:1},{name:'坦克',rate:.34,v:1,p:3,hit:4}];
const tier=n=>n>=30?3:n>=10?2:1;
function rng(a){return()=>{a=(a+0x6D2B79F5)|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const far=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
function off(p,a,b){const dx=b.x-a.x,dy=b.y-a.y,t=Math.max(0,Math.min(1,((p.x-a.x)*dx+(p.y-a.y)*dy)/(dx*dx+dy*dy)));return Math.hypot(a.x+dx*t-p.x,a.y+dy*t-p.y)}
// 中間隔著別座塔或水池就過不去
const path=(s,a,b)=>a!==b&&!s.T.some((t,i)=>i!==a&&i!==b&&off(t,s.T[a],s.T[b])<RT)&&!s.R.some(r=>off(r,s.T[a],s.T[b])<r.r);
const open=(s,a,b)=>(s.O||(s.O={}))[a*99+b]??=path(s,a,b);
// 河：一條彎彎的線 V，寬 WIDE。wet 是這條路泡在水裡的幾段（比例），要先搭橋才能走，搭好後兩邊都能走
const WIDE=.46,rk=(a,b)=>a<b?a*99+b:b*99+a;
const stream=(s,x)=>s.V.y+s.V.k*(x-5)+Math.sin(x*s.V.f+s.V.p)*s.V.w;
const offV=(s,p)=>{let d=99;for(let x=Math.max(-1,p.x-2.5);x<=Math.min(11,p.x+2.5);x+=.25)d=Math.min(d,Math.hypot(p.x-x,p.y-stream(s,x)));return d};
function wet(s,a,b){if(!s.V)return[];const m=s.Q||(s.Q={}),k=a*99+b;if(m[k])return m[k];const A=s.T[a],B=s.T[b],o=[];let from=-1;for(let i=0;i<=80;i++){const z=i/80,w=offV(s,{x:A.x+(B.x-A.x)*z,y:A.y+(B.y-A.y)*z})<WIDE;if(w&&from<0)from=z;if(!w&&from>=0){o.push([from,z]);from=-1}}return m[k]=o}
// 橋要幾片木板（看河面多寬），s.B 記兩岸各鋪了幾片：[編號小的塔那邊, 編號大的那邊]
const planks=(s,a,b)=>{if(a>b)[a,b]=[b,a];const w=wet(s,a,b);return w.length?Math.max(3,Math.min(5,Math.round(w.reduce((n,[f,g])=>n+g-f,0)*far(s.T[a],s.T[b])/.26))):0};
const laid=(s,a,b)=>{const v=s.B[rk(a,b)];return v?v[0]+v[1]:0};
const ready=(s,a,b)=>laid(s,a,b)>=planks(s,a,b);
// 從 a 這岸算起，橋面走到 z（0～1）時在整條路的哪裡
const spot=(s,a,b,z)=>{const w=wet(s,a,b);let left=w.reduce((n,[f,g])=>n+g-f,0)*z;for(const[f,g]of w){if(left<=g-f)return f+left;left-=g-f}return w[w.length-1][1]};
const pace=(s,u)=>{const a=s.T[u.a],b=s.T[u.b],z=u.d/u.len;return KIND[u.k].v*DT*(s.M.length?slope(s,a.x+(b.x-a.x)*z,a.y+(b.y-a.y)*z,(b.x-a.x)*(u.back?-1:1),(b.y-a.y)*(u.back?-1:1)):1)};
// 山坡：往山頂走變慢，下山跟平地一樣
const slope=(s,x,y,dx,dy)=>{for(const h of s.M){const a=h.x-x,b=h.y-y;if(a*a+b*b<h.r*h.r)return a*dx+b*dy>0?.45:1}return 1};
const hilly=(s,a,b)=>s.M.some(h=>off(h,s.T[a],s.T[b])<h.r*.8);
const outs=(s,a)=>s.L.filter(l=>l.a===a);
function cut(s,a,b){s.L=s.L.filter(l=>l.a!==a||l.b!==b)}
// 劃線。條數滿了就換掉最早劃的那條；往回劃自己的線等於改方向
function link(s,o,a,b){const A=s.T[a],B=s.T[b];if(!A||!B||A.o!==o||!open(s,a,b)||s.L.some(l=>l.a===a&&l.b===b))return false;
 if(B.o===o)cut(s,b,a);const m=outs(s,a);if(m.length>=tier(A.n))cut(s,a,m[0].b);s.L.push({a,b,acc:.6});return true}
const send=(s,l)=>{const A=s.T[l.a],k=KIND[A.k];s.U.push({a:l.a,b:l.b,d:0,len:far(A,s.T[l.b]),o:A.o,k:A.k,h:k.p})};
// 滿級的塔：自己人不進塔，直接路過，沿著塔的線輪流往前走；沒有線可走就在塔裡等，等滿了後面的塔先不出兵
const way=(s,i)=>s.L.some(l=>l.a===i&&ready(s,i,l.b));
function pass(s,i,w,to=s.U){const t=s.T[i],m=s.L.filter(l=>l.a===i&&ready(s,i,l.b));t.turn=((t.turn||0)+1)%m.length;const l=m[t.turn];to.push({a:i,b:l.b,d:0,len:far(t,s.T[l.b]),o:t.o,k:w.k,h:w.h})}
const jam=(s,l)=>{const B=s.T[l.b];return B.o===s.T[l.a].o&&B.n>=MAX&&(!way(s,l.b)?(B.q?.length||0)>=10:s.U.length>140)};
function step(s){s.t+=DT;const ev=[],T=s.T;
 for(let i=0;i<T.length;i++){const t=T[i];if(!t.o)continue;const m=outs(s,i);
  if(t.q?.length&&t.n<MAX)t.n=Math.min(MAX,t.n+t.q.shift().h);
  if(!m.length){if(t.n<MAX)t.n=Math.min(MAX,t.n+GROW*DT);continue}
  for(const l of m){if(!ready(s,l.a,l.b)){if(!s.W.some(w=>w.a===l.a&&w.b===l.b))s.W.push({a:l.a,b:l.b,d:0,len:far(t,T[l.b]),o:t.o,k:t.k,back:0});continue}l.acc+=DT*KIND[t.k].rate;if(l.acc>=1){if(jam(s,l)){l.acc=1;continue}l.acc-=1;send(s,l)}}
  // 在滿級的塔裡等的兵，一有路就出發
  t.wait=(t.wait||0)-DT;if(t.q?.length&&t.wait<=0&&way(s,i)){const w=t.q.shift();t.wait=.3;pass(s,i,w)}}
 // 搭橋的人：扛一片過去，鋪好就空手走回塔裡，再換下一片。線被切斷或橋搭好了，也先走回去
 s.W=s.W.filter(w=>{if(T[w.a].o!==w.o)return false;w.was=w.d;if(w.back){w.d-=pace(s,w);return w.d>.35}
  const n=planks(s,w.a,w.b);if(laid(s,w.a,w.b)>=n||!s.L.some(l=>l.a===w.a&&l.b===w.b)){w.back=1;return true}
  const k=rk(w.a,w.b),v=s.B[k]||(s.B[k]=[0,0]),i=w.a<w.b?0:1;w.d+=pace(s,w);
  if(w.d>=spot(s,w.a,w.b,(v[i]+.3)/n)*w.len-.1){v[i]++;w.back=1;ev.push({e:v[0]+v[1]>=n?'bridge':'plank',o:w.o})}return true});
 const road=new Map();for(const u of s.U){let v=KIND[u.k].v*DT;if(s.M.length){const a=T[u.a],b=T[u.b],z=u.d/u.len;v*=slope(s,a.x+(b.x-a.x)*z,a.y+(b.y-a.y)*z,b.x-a.x,b.y-a.y)}u.was=u.d;u.d+=v;const k=u.a<u.b?u.a*99+u.b:u.b*99+u.a;if(!road.has(k))road.set(k,[]);road.get(k).push(u)}
 // 同一條路上遇到別的陣營就對打
 for(const r of road.values()){const o=r[0].o;if(r.every(u=>u.o===o))continue;const at=u=>u.a<u.b?u.d:u.len-u.d;
  for(let i=0;i<r.length;i++)for(let j=i+1;j<r.length&&r[i].h>0;j++){const a=r[i],b=r[j];if(a.o===b.o||b.h<=0||Math.abs(at(a)-at(b))>.35)continue;const d=Math.min(a.h,b.h);a.h-=d;b.h-=d;const z=a.d/a.len;ev.push({e:'hit',x:T[a.a].x+(T[a.b].x-T[a.a].x)*z,y:T[a.a].y+(T[a.b].y-T[a.a].y)*z})}}
 const live=[];for(const u of s.U){if(u.h<=0)continue;if(u.d<u.len-.45){live.push(u);continue}const t=T[u.b];
  if(t.o===u.o){if(t.n<MAX)t.n=Math.min(MAX,t.n+u.h);else if(way(s,u.b))pass(s,u.b,u,live);else(t.q||(t.q=[])).push({k:u.k,h:u.h});continue}
  t.n-=KIND[u.k].hit*u.h/KIND[u.k].p;if(t.n<0){const was=t.o;t.o=u.o;t.n=Math.max(1,-t.n);t.q=[];s.L=s.L.filter(l=>l.a!==u.b);ev.push({e:'take',i:u.b,was,o:u.o})}}
 s.U=live;
 const left=new Set(T.map(t=>t.o));left.delete(0);if(!left.has(1))s.end=2;else if(left.size===1)s.end=1;
 if(ev.some(e=>e.e==='take'))s.U=s.U.filter(u=>left.has(u.o));
 return ev}
// 電腦：每次想一下只動一步
function think(s,o,jit,rnd){const T=s.T,N=T.length,near=[];
 const front=i=>near[i]??(near[i]=T.some((t,j)=>t.o!==o&&open(s,i,j))),hurt=i=>s.L.some(l=>l.b===i&&T[l.a].o!==o);
 const loops=(a,b)=>{const q=[b],seen=new Set(q);while(q.length){const x=q.pop();if(x===a)return true;for(const l of outs(s,x))if(T[l.b].o===o&&!seen.has(l.b)){seen.add(l.b);q.push(l.b)}}return false};
 const score=(a,b)=>{const A=T[a],B=T[b],d=far(A,B)+(ready(s,a,b)?0:5)+(hilly(s,a,b)?1:0);
  if(B.o===o){if(loops(a,b))return -9;return(hurt(b)?7-B.n*.12:0)+(front(a)?-3:4)+(front(b)?2:0)-d*.2-(B.n>=MAX&&!outs(s,b).length?6:0)}
  const help=s.L.filter(l=>l.b===b&&l.a!==a&&T[l.a].o===o).length,back=s.L.some(l=>l.a===b&&l.b===a);
  return 9-B.n*.22-d*.45+(B.o?1.5:1)+help*(B.o?2:.3)+(back?4:0)-(B.o&&A.n<4&&!back?5:0)};
 let best=null,bs=1.5;
 for(let a=0;a<N;a++){if(T[a].o!==o)continue;const m=outs(s,a),full=m.length>=tier(T[a].n);let low=-99,drop=null;
  if(full){low=99;for(const l of m){const v=score(a,l.b);if(v<low){low=v;drop=l.b}}low+=3}
  for(let b=0;b<N;b++){if(!open(s,a,b)||m.some(l=>l.b===b))continue;const v=score(a,b)+(rnd()-.5)*jit;if(v>low&&v-(full?low*.5:0)>bs){bs=v-(full?low*.5:0);best=[a,b,drop]}}}
 if(best){if(best[2]!==null)cut(s,best[0],best[2]);link(s,o,best[0],best[1])}}
// 關卡：前兩關固定，之後照編號產生，同一關每次都一樣
const SEEDS=[0,0,0,0,1,0,1,0,0,5,0,0,2,0,0,1,0,2,0,0,0,1,0,2,1,0,1,0,1,0,6,8,2,4,1,2,1,1,0,7,5,14,1,0,1,3,5,2,0,1,6,0,0,15,1,5,29,2,1,2,11,0,2,0,0,0,0,0,0,0,0,1,1,0,0,0,1,4,1,1,2,0,3,2,1,2,1,0,0,2,1,0,0,0,2,0,0,2,1,1,8,0,1,0,3,1,3,3,0,1,0,0,3,9,1,2,1,4,3,5,1,0,0,6,1,0,0,0,1,0,2,1,3,0,0,0,1,0,1,1,0,0,0,2,0,1,1,2,14,5,2,0,0,1,0,0,4,0,1,4,1,13,0,1,0,0,29,1,3,3,1,1,1,0,0,2,5,10,3,2,0,0,0,0,9,0,0,0,0,0,2,0,0,6,10,0,0,4,0,1,0,5,1,0,2,0,0,0,6,0,1,1,6,1,0,1,0,0,1,0,4,0,5,2,2,3,3,5,1,0,0,0,3,7,1,7,0,0,11,2,2,0,0,1,4,14,0,2,0,0,4,0,1,3,2,0,0,0,1,1,0,0,0,0,7,0,6,1,17,2,0,0,0,5,2,2,3,0,9,4,0,4,1,3,0,0,1,8,0,0,0,0,6,2,1,5,0,7,7,0,2],LAST=300;
// 60 關以後每 30 關換一種地形，難度從中間重新往上爬
const hard=l=>l<=60?l:Math.min(60,24+(l-1)%30+Math.floor((l-61)/30)*2);
const foe=l=>{l=hard(l);return{gap:Math.max(1.5,6-l*.11),jit:Math.max(1.5,7-l*.12)}};
// 哪些關有河、有山：第 10 關開始有山，第 12 關開始有河
const terrain=l=>l<10?[0,0]:[[0,l>40?2:1],[0,l>60?1:0],[1,0],[0,0],l>30?[1,1]:[0,0]][l%5];
// 塔的排法：散開、圍一圈、三直排、對稱、斜線、兩大塊
const SHAPE=[r=>[1.1+r()*7.8,2+r()*11.6],r=>{const a=r()*6.283,z=r()<.22?r()*.3:.82+r()*.18;return[5+Math.cos(a)*3.8*z,7.8+Math.sin(a)*5.7*z]},r=>[[1.4,5,8.6][Math.floor(r()*3)]+(r()-.5)*.5,2+r()*11.6],null,r=>{const y=2+r()*11.6,k=r()<.5?1:-1;return[Math.max(1.1,Math.min(8.9,5+k*(y-7.8)*.62+(r()-.5)*1.8)),y]},r=>{const y=r()<.5?2+r()*4.2:9.4+r()*4.2;return[1.1+r()*7.8,y]}];
function level(l,seed=SEEDS[l]||0){const mk=(x,y,o,n,k=0)=>({x,y,o,n,k}),s={t:0,T:[],L:[],U:[],W:[],R:[],M:[],V:null,B:{},end:0},[river,hills]=terrain(l);
 if(l===1){s.T=[mk(5,12.4,1,10),mk(2.4,8.2,0,4),mk(7.6,8.2,0,4),mk(5,3.6,2,5)];return s}
 if(l===2){s.T=[mk(5,12.8,1,10),mk(2.2,9.6,0,5),mk(7.8,9.6,0,5),mk(5,6.6,0,8),mk(5,2.8,2,10)];return s}
 const r=rng(l*7919+seed*104729+5),shape=l<=60?0:l%6,no=l;l=hard(l);let n=Math.min(river||hills?11:13,5+Math.floor(l/4)+(r()<.5?1:0)),foes=l<9?1:l<24?(l%3===0?2:1):l%5===0?3:l%2?2:1;
 for(let go=0;go<600;go++){if(go%30===29&&n>5)n--;s.T=[];s.R=[];s.M=[];s.O=s.Q=null;if(river)s.V={y:6.6+r()*2.4,k:(r()-.5)*.5,f:.7+r()*.6,p:r()*6,w:.3+r()*.5};
  for(let i=0;i<200&&s.M.length<hills;i++){const h={x:2.2+r()*5.6,y:3.8+r()*8,r:1.45+r()*.35};if((!river||offV(s,h)>h.r+.5)&&s.M.every(m=>far(m,h)>3.6))s.M.push(h)}
  const dry=p=>(!river||offV(s,p)>1.05)&&s.M.every(h=>far(h,p)>h.r+.45);
 
  for(let i=0;i<900&&s.T.length<n;i++){const[a,b]=(SHAPE[shape]||SHAPE[0])(r),p=mk(a,b,0,0),q=shape===3?mk(10-a,15.6-b,0,0):null;if((river||hills)&&!(dry(p)&&(!q||dry(q)))||!s.T.every(t=>far(t,p)>2.3))continue;
   if(!q||s.T.length>=n-1)s.T.push(p);else if(far(p,q)>2.3&&s.T.every(t=>far(t,q)>2.3))s.T.push(p,q)}
  if(s.T.length<n)continue;
  if(!river&&!hills&&l>6&&l%3!==1)for(let i=0;i<300&&s.R.length<(l>25?2:1);i++){const q={x:2+r()*6,y:3.5+r()*8,r:.75+r()*.35};if(s.T.every(t=>far(t,q)>q.r+1.15)&&s.R.every(t=>far(t,q)>3))s.R.push(q)}
  const seen=new Set([0]),q=[0];while(q.length){const a=q.pop();for(let b=0;b<n;b++)if(!seen.has(b)&&open(s,a,b)){seen.add(b);q.push(b)}}
  if(seen.size===n)break}
 for(const t of s.T){t.n=4+Math.floor(r()*(5+Math.min(10,l/4)));const z=r();t.k=l<3?0:l<6?(z<.4?1:0):z<.3?2:z<.62?1:0}
 // 玩家在最下面，電腦佔離大家最遠的塔
 const me=s.T.reduce((a,b)=>b.y>a.y?b:a);me.o=1;me.n=12;me.k=l<6?0:me.k;const base=[me];
 for(let f=0;f<foes;f++){const free=s.T.filter(t=>!t.o),c=free.reduce((a,b)=>Math.min(...base.map(x=>far(x,b)))>Math.min(...base.map(x=>far(x,a)))?b:a);c.o=f+2;c.n=Math.min(foes>1?22:30,8+Math.floor(l*.4));base.push(c)}
 // 後面的關卡，兩邊都多一座起始塔
 if(l>=14&&n>=foes*2+5)for(const b of base){const c=s.T.filter(t=>!t.o).reduce((x,y)=>far(y,b)<far(x,b)?y:x);c.o=b.o;c.n=10}
 // 新兵種第一次出場時，保證看得到
 if(l===3)me.k=1;if(l===6)me.k=2;
 s.O=s.Q=null;return s}
// 步調：畫面上的一秒，遊戲裡只走 0.65 秒。規則和難度不變，只是全部放慢
const PACE=.65,TICK=DT/PACE*1000,LEAD=39,LIMIT=Math.round(360*PACE/DT); // 對戰：開打前倒數 3 秒、一局最多 6 分鐘
// 對戰地圖：每個人的位置互相對稱。兩人＝轉半圈，四人＝上下左右翻面，三人＝轉三分之一圈
function arena(seed,n){const r=rng(seed),mk=(p,o,q,k)=>({x:p.x,y:p.y,o,n:q,k}),s={t:0,T:[],L:[],U:[],W:[],R:[],M:[],V:null,B:{},end:0,k:-LEAD,no:seed%300+1};
 const turn=p=>n===2?[p,{x:10-p.x,y:15.6-p.y}]:n===4?[p,{x:10-p.x,y:15.6-p.y},{x:10-p.x,y:p.y},{x:p.x,y:15.6-p.y}]:[0,1,2].map(i=>{const a=p.x-5,b=p.y-7.8,c=Math.cos(i*Math.PI*2/3),d=Math.sin(i*Math.PI*2/3);return{x:5+a*c-b*d,y:7.8+a*d+b*c}});
 const land=r(),river=n!==3&&land<.4,hill=!river&&land<.75,ring=n===2?5:3;
 for(let go=0;go<400;go++){s.T=[];s.R=[];s.M=[];s.V=null;s.O=s.Q=null;
  if(river){const f=.7+r()*.6;s.V={y:7.8,k:n===2?(r()-.5)*.5:0,f,p:-5*f,w:n===2?.3+r()*.5:0}}
  if(hill){if(n===2&&r()<.6)s.M=turn({x:2.2+r()*1.4,y:6+r()*3.6}).map(p=>({...p,r:1.5}));else s.M=[{x:5,y:7.8,r:n===3?1.4:1.7}];if(s.M.length>1&&far(s.M[0],s.M[1])<3.4)continue}
  const okay=l=>l.every((p,i)=>p.x>=1.1&&p.x<=8.9&&p.y>=1.9&&p.y<=13.8&&s.T.every(t=>far(t,p)>2.25)&&l.every((q,j)=>j<=i||far(p,q)>2.25)&&(!river||offV(s,p)>1.05)&&s.M.every(h=>far(h,p)>h.r+.45));
  const kind=Math.floor(r()*3),home=turn(n===2?{x:2.5+r()*5,y:12.6+r()}:n===4?{x:1.5+r(),y:12.4+r()}:{x:5,y:12.2});if(!okay(home))continue;home.forEach((p,i)=>s.T.push(mk(p,i+1,12,kind)));
  for(let i=0,got=1;i<900&&got<ring;i++){const l=turn({x:1.1+r()*7.8,y:1.9+r()*11.9});if(!okay(l))continue;got++;const q=4+Math.floor(r()*9),k=Math.floor(r()*3);for(const p of l)s.T.push(mk(p,0,q,k))}
  if(s.T.length<ring*n)continue;
  const seen=new Set([0]),q=[0];while(q.length){const a=q.pop();for(let b=0;b<s.T.length;b++)if(!seen.has(b)&&open(s,a,b)){seen.add(b);q.push(b)}}
  if(seen.size===s.T.length)break}
 s.O=s.Q=null;return s}
// 走一小步；倒數時只數數字
const tick=s=>{s.k++;return s.k>0?step(s):[]};
// 會變動的部分打包成短短的陣列；地圖用種子就能算出來，不用送
const r3=v=>Math.round(v*1000)/1000;
const pack=s=>({k:s.k,T:s.T.map(t=>[t.o,r3(t.n),t.turn||0,r3(t.wait||0),(t.q||[]).map(w=>[w.k,w.h])]),L:s.L.map(l=>[l.a,l.b,r3(l.acc)]),U:s.U.map(u=>[u.a,u.b,r3(u.d),u.o,u.k,u.h]),B:Object.entries(s.B).map(([k,v])=>[+k,v]),W:s.W.map(w=>[w.a,w.b,r3(w.d),w.o,w.k,w.back])});
function unpack(s,m,who=o=>o){s.k=m.k;m.T.forEach((v,i)=>{const t=s.T[i];t.o=v[0]&&who(v[0]);t.n=v[1];t.turn=v[2];t.wait=v[3];t.q=v[4].map(([k,h])=>({k,h}))});s.L=m.L.map(([a,b,acc])=>({a,b,acc}));s.B=Object.fromEntries(m.B);s.W=m.W.map(([a,b,d,o,k,back])=>{const w={a,b,d,o:who(o),k,back,len:far(s.T[a],s.T[b])};w.was=back?d+pace(s,w):Math.max(0,d-pace(s,w));return w});
 s.U=m.U.map(([a,b,d,o,k,h])=>{const A=s.T[a],B=s.T[b],len=far(A,B),z=d/len,v=KIND[k].v*DT*slope(s,A.x+(B.x-A.x)*z,A.y+(B.y-A.y)*z,B.x-A.x,B.y-A.y);return{a,b,d,was:Math.max(0,d-v),len,o:who(o),k,h}})}
export { arena, tick, pack, link, cut, think, DT, TICK, LIMIT };
