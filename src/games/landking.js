// 佔地為王。中間的規則從 g-landking.html 的 RULES 到 END 原樣複製，改規則時兩邊要一起換。

/* ---------- 規則：不碰畫面，局面是單純的資料，之後要連線可以直接搬到伺服器 ---------- */
// 地形決定兵種：0 山地＝槍兵、1 森林＝弓兵、2 平原＝騎兵。槍剋騎、騎剋弓、弓剋槍
const beats=(a,b)=>(a-b+3)%3===1;
function rng(a){return()=>{a=(a+0x6D2B79F5)|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const SIZES=[13,19,26],MW=100,MH=145;
// 用垂直平分線切出每一塊地；每個頂點記住「到下一點的這條邊隔壁是誰」（-1＝地圖邊緣）
function cellsOf(P){return P.map((p,i)=>{let poly=[[0,0,-1],[MW,0,-1],[MW,MH,-1],[0,MH,-1]];
 P.forEach((q,j)=>{if(i===j||!poly.length)return;const mx=(p[0]+q[0])/2,my=(p[1]+q[1])/2,nx=q[0]-p[0],ny=q[1]-p[1],f=v=>(v[0]-mx)*nx+(v[1]-my)*ny,o=[];
  poly.forEach((a,k)=>{const b=poly[(k+1)%poly.length],fa=f(a),fb=f(b),cut=()=>{const t=fa/(fa-fb);return[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t]};
   if(fa<=0){o.push(a);if(fb>0)o.push([...cut(),j])}else if(fb<=0)o.push([...cut(),a[2]])});poly=o});return poly})}
function center(p){let A=0,x=0,y=0;p.forEach((a,k)=>{const b=p[(k+1)%p.length],c=a[0]*b[1]-b[0]*a[1];A+=c;x+=(a[0]+b[0])*c;y+=(a[1]+b[1])*c});return[x/(3*A),y/(3*A)]}
function dist(adj,s){const d=Array(adj.length).fill(99),q=[s];d[s]=0;for(const i of q)for(const j of adj[i])if(d[j]===99){d[j]=d[i]+1;q.push(j)}return d}
const linked=adj=>dist(adj,0).every(d=>d<99);
// 同一個號碼永遠做出同一張地圖
function makeMap(seed,size,players){const r=rng(seed*31+size*7+players),N=SIZES[size];
 for(let M=N+12+size*4,t=0;t<400;t++){if(t%12===11)M++;let P=[];
  for(let i=0;i<M;i++){let b=null,bd=-1;for(let k=0;k<12;k++){const c=[r()*MW,r()*MH],d=Math.min(1e9,...P.map(q=>(q[0]-c[0])**2+(q[1]-c[1])**2));if(d>bd){bd=d;b=c}}P.push(b)}
  P=cellsOf(P).map(center);const cells=cellsOf(P);let ids=cells.map((c,i)=>i).filter(i=>cells[i].every(v=>v[2]>=0));if(ids.length<N)continue;
  const adjOf=ids=>ids.map(i=>{const o=[];cells[i].forEach((a,k)=>{const b=cells[i][(k+1)%cells[i].length],j=ids.indexOf(a[2]);if(j>=0&&Math.hypot(a[0]-b[0],a[1]-b[1])>4.5)o.push(j)});return o});
  let ok=linked(adjOf(ids));while(ok&&ids.length>N){const c=ids.map(i=>[r(),i]).sort((a,b)=>a[0]-b[0]).map(a=>a[1]).find(i=>linked(adjOf(ids.filter(x=>x!==i))));if(c===undefined)ok=false;else ids=ids.filter(x=>x!==c)}
  if(!ok)continue;const adj=adjOf(ids),D=ids.map((x,i)=>dist(adj,i));if(adj.some(a=>a.length<2))continue;
  // 王城：彼此離得遠，而且附近的地盤差不多大
  let best=null,bs=-1e9;for(let k=0;k<300;k++){const c=[];while(c.length<players){const x=Math.floor(r()*N);if(!c.includes(x))c.push(x)}
   let m=99;for(const a of c)for(const b of c)if(a!==b)m=Math.min(m,D[a][b]);const own=c.map(a=>D[a].reduce((s,d,i)=>s+(c.every(b=>b===a||D[b][i]>d)?1:0)+(d===1?.6:0),0));
   const s=Math.min(m,4)*3-(Math.max(...own)-Math.min(...own))*1.5;if(s>bs){bs=s;best=c}}
  let mind=99;for(const a of best)for(const b of best)if(a!==b)mind=Math.min(mind,D[a][b]);if(mind<2||(mind<3&&t<200))continue;
  // 地形平均分配，盡量不要跟隔壁一樣；王城一律山地，才公平
  const land=Array(N).fill(-1),cnt=[0,0,0];for(const c of best)land[c]=0;for(let i=0;i<N;i++){if(land[i]<0){let b=0,v=1e9;for(let k=0;k<3;k++){const w=cnt[k]*1.1+adj[i].filter(j=>land[j]===k).length+r()*1.2;if(w<v){v=w;b=k}}land[i]=b}cnt[land[i]]++}
  return{seed,size,players,adj,land,caps:best,shape:ids.map(i=>cells[i].map(v=>[v[0],v[1],v[2],i])),at:ids.map(i=>center(cells[i])),wild:ids.map(()=>2+Math.floor(r()*3))}}
 return makeMap(seed+1000003,size,players)}
const START=6;
function newGame(map){const s={own:map.adj.map(()=>-1),n:[...map.wild],rest:map.adj.map(()=>0),alive:Array(map.players).fill(1),turn:0,round:1,step:"add",win:-1};
 map.caps.forEach((c,p)=>{s.own[c]=p;s.n[c]=START+p});return s} // 後手多一點兵，抵銷先手
const copy=s=>({...s,own:[...s.own],n:[...s.n],rest:[...s.rest],alive:[...s.alive]});
const landsOf=(s,p)=>s.own.reduce((a,o)=>a+(o===p),0);
// 每回合援兵：2 人，加上每塊地 1 人，加上每多佔一座王城 2 人；第 9 回合起每回合再多 1 人，免得僵住
const income=(m,s,p)=>2+landsOf(s,p)+Math.max(0,s.round-8)+2*(m.caps.filter(c=>s.own[c]===p).length-1);
// 沒有運氣成分：剋制 1.5 倍；弓兵進攻先射倒 2 人；槍兵守地多 2 人力；王城再多 3 人力
function fight(a,ta,n,td,cap){const d=ta===1?Math.max(0,n-2):n,ka=beats(ta,td)?1.5:1,kd=beats(td,ta)?1.5:1,A=a*ka,D=(d+(td===0?2:0)+(cap?3:0))*kd;
 return A>D?{win:true,left:Math.max(1,Math.floor((A-D)/ka))}:{win:false,left:Math.max(1,Math.min(d,Math.ceil((D-A)/kd)))}}
const sent=(n,half)=>half?Math.max(1,Math.floor(n/2)):n-1;
const isCap=(m,s,i)=>m.caps.includes(i)&&s.own[i]>=0;
const guess=(m,s,i,j,half)=>fight(sent(s.n[i],half),m.land[i],s.n[j],m.land[j],isCap(m,s,j));
function reach(m,s,i){const p=s.own[i],seen=new Set([i]),q=[i];for(const a of q)for(const b of m.adj[a])if(s.own[b]===p&&!seen.has(b)){seen.add(b);q.push(b)}seen.delete(i);return seen}
const ready=(s,i)=>s.own[i]===s.turn&&!s.rest[i]&&s.n[i]>1;
// 動作：{t:"add",i}、{t:"go",i,j,half}（打別人或調到自己的地）、{t:"end"}。不合規則就回傳 null
function act(m,s0,a){if(s0.win>=0)return null;const s=copy(s0),p=s.turn;
 if(a.t==="add"){if(s.step!=="add"||s.own[a.i]!==p)return null;s.n[a.i]+=income(m,s,p);s.step="go";return s}
 const pass=()=>{s.rest.fill(0);do{s.turn=(s.turn+1)%s.alive.length;if(!s.turn)s.round++}while(!s.alive[s.turn]);s.step="add"};
 if(a.t==="end"){if(s.step!=="go")return null;pass();return s}
 // 連線時有人退出：他的地變回中立
 if(a.t==="quit"){if(!s.alive[a.p])return null;s.alive[a.p]=0;s.own.forEach((o,i)=>{if(o===a.p)s.own[i]=-1});const l=s.alive.flatMap((v,i)=>v?[i]:[]);if(l.length===1)s.win=l[0];else if(a.p===p)pass();return s}
 if(a.t!=="go"||s.step!=="go"||!ready(s,a.i)||!(a.j in m.adj))return null;const {i,j}=a,k=sent(s.n[i],a.half);
 if(s.own[j]===p){if(!reach(m,s,i).has(j))return null;s.n[i]-=k;s.n[j]+=k;s.rest[i]=s.rest[j]=1;return s}
 if(!m.adj[i].includes(j))return null;const f=guess(m,s,i,j,a.half),foe=s.own[j];s.n[i]-=k;s.rest[i]=1;s.n[j]=f.left;
 if(f.win){s.own[j]=p;s.rest[j]=m.land[i]===2?0:1; // 騎兵打贏還能再動
  if(foe>=0&&m.caps[foe]===j){s.alive[foe]=0;s.own.forEach((o,x)=>{if(o===foe){s.own[x]=p;s.n[x]=Math.max(1,Math.ceil(s.n[x]/2));s.rest[x]=1}});if(s.alive.filter(Boolean).length===1)s.win=p}}
 return s}

/* ---------- 電腦對手：把每個走法試走一遍，挑局面最好的。只看得到大家都看得到的東西，不作弊 ---------- */
const K={land:8,hit:.25,foe:.55,front:1.15,idle:.45,mix:3};
function rate(m,s,p,lv){if(s.win===p)return 1e6;let v=0;const L=s.alive.length;
 for(let i=0;i<s.own.length;i++){const o=s.own[i];if(o<0)continue;const w=K.land+(isCap(m,s,i)?20:0);if(o!==p){v-=w*K.hit+s.n[i]*K.foe;continue}
  let front=false,risk=0;for(const j of m.adj[i]){const e=s.own[j];if(e===p)continue;front=true;if(e<0||lv<1)continue;
   const mine=m.caps[p]===i;if(lv<2&&!mine)continue;const f=fight(s.n[j]-1+(mine?income(m,s,e):0),m.land[j],s.n[i],m.land[i],mine);if(f.win)risk=Math.max(risk,mine?(lv>1?160:60):5+s.n[i]*.25)}
  v+=w+s.n[i]*(front?K.front:K.idle)-risk}
 return v}
// 一個放援兵的地方，配上接下來一路打下去的走法
function spree(m,s0,lv,c,rand){const p=s0.turn;let s=act(m,s0,{t:"add",i:c});const list=[{t:"add",i:c}];
 for(let k=0;k<30&&s.win<0;k++){if(!lv&&k>=3)break;let av=rate(m,s,p,lv)+.5,a=null,as=null;const tryIt=(q,cost)=>{let z=s;for(const x of q){z=act(m,z,x);if(!z)return}let v=rate(m,z,p,lv)-cost;if(!lv)v+=(rand()-.5)*16;if(v>av){av=v;a=q;as=z}};
  for(let i=0;i<s.own.length;i++){if(!ready(s,i))continue;const foes=m.adj[i].filter(j=>s.own[j]!==p);
   for(const j of foes){if(guess(m,s,i,j).win){tryIt([{t:"go",i,j}],0);if(lv>1&&s.n[i]>5&&guess(m,s,i,j,true).win)tryIt([{t:"go",i,j,half:true}],0)}
    // 一塊打不下，就找隔壁的兵接著打
    else if(lv)for(const b of m.adj[j])if(b!==i&&ready(s,b)){const z=act(m,s,{t:"go",i,j});if(guess(m,z,b,j).win)tryIt([{t:"go",i,j},{t:"go",i:b,j}],0)}}
   if(!foes.length||lv>1)for(const j of reach(m,s,i))if(m.adj[j].some(x=>s.own[x]!==p))tryIt([{t:"go",i,j}],3)}
  if(!a)break;list.push(...a);s=as}
 return{list,s,v:rate(m,s,p,lv)+rand()*K.mix}}
function plan(m,s0,lv,rand=Math.random){const p=s0.turn,near=s0.own.map((o,i)=>i).filter(i=>s0.own[i]===p&&m.adj[i].some(j=>s0.own[j]!==p));
 const spots=lv?near:[near[Math.floor(rand()*near.length)]],top=l=>l.sort((a,b)=>b.v-a.v);let all=top(spots.map(c=>spree(m,s0,lv,c,rand)));
 if(lv<2)return all[0].list;
 // 困難：前幾名的走法，各自再想一輪對手會怎麼回
 all=[...all.slice(0,5),...top(spots.map(c=>spree(m,s0,1,c,rand))).slice(0,5)];
 for(const o of all){let s=o.s;for(let k=0;k<s.alive.length&&s.win<0&&s.alive[p];k++){s=act(m,s,{t:"end"});if(s.turn===p)break;for(const x of plan(m,s,1,()=>.5)){s=act(m,s,x)||s;if(s.win>=0)break}}
  o.v=s.win===p?1e6:!s.alive[p]?-1e6:rate(m,s,p,1)}
 return top(all)[0].list}

/* ---------- 連線房間 ---------- */
const SZ = { s: 0, m: 1, b: 2 };
const player = (g, seat) => (seat - g.first + g.n) % g.n;
const round2 = v => Math.round(v * 100) / 100;
// 地圖由伺服器做好整張送出去，不讓每支手機各自算（不同瀏覽器的小數可能有一點點差）
const slim = m => ({ ...m, at: m.at.map(p => p.map(round2)), shape: m.shape.map(c => c.map(v => [round2(v[0]), round2(v[1]), v[2], v[3]])) });
// 記下這一步；hist 保留最近一輪，切出去再回來的人才看得到剛才發生什麼
function step(g, a) {
  const z = act(g.map, g.s, a);
  if (!z) return false;
  const now = z.turn !== g.s.turn;
  g.hist[g.hist.length - 1].acts.push(a); g.s = z; g.k++; g.q = [];
  if (z.win < 0 && z.alive.every((v, p) => !v || g.bots.includes((p + g.first) % g.n))) { // 只剩電腦：地最多的算贏
    let b = -1; z.alive.forEach((v, p) => { if (v && (b < 0 || landsOf(z, p) > landsOf(z, b))) b = p; }); z.win = b;
  }
  if (now) { g.tn++; g.hist.push({ tn: g.tn, s: z, acts: [] }); while (g.hist.length > g.n + 1) g.hist.shift(); }
  g.over = z.win >= 0 || null;
  return true;
}
export default {
  opts: ["2s", "2m", "2b", "3s", "3m", "3b", "4s", "4m", "4b"],
  solo: true, // 一個人也能用電腦補滿
  seats: opt => +opt[0],
  init(round, opt) {
    const n = +opt[0], map = slim(makeMap(Math.floor(Math.random() * 1e6), SZ[opt[1]], n)), s = newGame(map);
    return { n, first: (round - 1) % n, map, s, tn: 0, k: 0, hist: [{ tn: 0, s, acts: [] }], over: null, bots: [], q: [] };
  },
  view: ({ q, ...g }) => g,
  turnSeat: g => g.over ? -1 : (g.s.turn + g.first) % g.n,
  // 一輪的走法一次想好，之後一步一步送
  bot(g, lv) {
    if (!g.q.length) g.q = g.s.step === "add" ? [...plan(g.map, g.s, lv), { t: "end" }] : [{ t: "end" }];
    const { t, ...a } = g.q[0], rest = g.q.slice(1);
    return { a: t, ...a, k: g.k, rest };
  },
  pause: g => g.s.step === "add" ? 1200 : 700,
  act(g, seat, m) {
    if (g.over) return false;
    const p = player(g, seat);
    if (m.a === "resign") return step(g, { t: "quit", p });
    if (p !== g.s.turn || m.k !== g.k) return false;
    const ok = v => Number.isInteger(v) && v >= 0 && v < g.map.land.length;
    let a;
    if (m.a === "add" && ok(m.i)) a = { t: "add", i: m.i };
    else if (m.a === "go" && ok(m.i) && ok(m.j)) a = { t: "go", i: m.i, j: m.j, half: m.half === true };
    else if (m.a === "end") a = { t: "end" };
    else return false;
    if (!step(g, a)) return false;
    if (g.bots.includes(seat) && Array.isArray(m.rest)) g.q = m.rest;
    return true;
  },
};
