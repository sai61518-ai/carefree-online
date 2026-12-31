// 跳棋規則和電腦對手：和遊戲頁 g-tiaoqi.html 相同。選項是人數 2、3、4、6。
/* 121 格：六角座標 x+y+z=0；六個角依序是 下、左下、左上、上、右上、右下 */
const P=[],id={};
for(let z=-8;z<=8;z++)for(let x=-8;x<=8;x++){const y=-x-z,a=Math.min(x,y,z),b=Math.max(x,y,z);if(a>=-4||b<=4){id[x+','+z]=P.length;P.push([x,y,z])}}
const axis=[p=>p[2],p=>-p[0],p=>p[1],p=>-p[2],p=>p[0],p=>-p[1]],DIR=[[1,0],[0,1],[-1,1],[-1,0],[0,-1],[1,-1]];
const NB=P.map(p=>DIR.map(([a,b])=>id[(p[0]+a)+','+(p[2]+b)]??-1));
const corner=P.map(p=>axis.findIndex(f=>f(p)>4));
const home=axis.map((f,s)=>P.map((p,i)=>i).filter(i=>corner[i]===s));
const goal=s=>home[(s+3)%6];
const ok=(s,i)=>corner[i]<0||corner[i]===s||corner[i]===(s+3)%6;
const dist=(i,j)=>Math.max(Math.abs(P[i][0]-P[j][0]),Math.abs(P[i][1]-P[j][1]),Math.abs(P[i][2]-P[j][2]));
const COST=axis.map((f,s)=>P.map((p,i)=>{const d=8+f(p),o=p.filter((_,k)=>k!==[2,0,1,2,0,1][s]);return d+.06*d*d+(d>3?.1*Math.abs(o[0]-o[1]):0)}));
const SEATS={2:[0,3],3:[0,2,4],4:[0,1,3,4],6:[0,1,2,3,4,5]};
const start=n=>{const o=Array(121).fill(-1);for(const s of SEATS[n])for(const i of home[s])o[i]=s;return o};
/* 一顆珠子能到的格子；from 記錄從哪一格過來，用來還原路線 */
function reach(o,i,from){
  const s=o[i],out=[],seen=new Set([i]),q=[i];o[i]=-1;
  while(q.length){const a=q.pop();for(let d=0;d<6;d++){const m=NB[a][d];if(m<0||o[m]<0)continue;const b=NB[m][d];
    if(b<0||o[b]>=0||seen.has(b))continue;seen.add(b);if(from)from[b]=a;q.push(b);if(ok(s,b))out.push(b)}}
  for(const b of NB[i])if(b>=0&&o[b]<0&&!seen.has(b)&&ok(s,b)){if(from)from[b]=i;out.push(b)}
  o[i]=s;return out}
function path(o,i,to){
  /* 廣度優先找最短的跳法 */
  if(NB[i].includes(to))return[i,to];
  const s=o[i],from={[i]:-1},q=[i];o[i]=-1;
  for(const a of q){if(a===to)break;for(let d=0;d<6;d++){const m=NB[a][d];if(m<0||o[m]<0)continue;const b=NB[m][d];if(b<0||o[b]>=0||b in from)continue;from[b]=a;q.push(b)}}
  o[i]=s;const r=[];for(let a=to;a!==-1;a=from[a])r.unshift(a);return r}
const own=(o,s)=>{const r=[];for(let i=0;i<121;i++)if(o[i]===s)r.push(i);return r};
const inGoal=(o,s)=>goal(s).filter(i=>o[i]===s).length;
const done=(o,s)=>{let k=0;for(const i of goal(s)){if(o[i]<0)return false;if(o[i]===s)k++}return k>=5};
function moves(o,s){const r=[];for(const i of own(o,s))for(const t of reach(o,i))r.push([i,t,COST[s][i]-COST[s][t]]);return r.sort((a,b)=>b[2]-a[2])}
function cost(o,s){
  if(done(o,s))return-500;
  const free=goal(s).filter(i=>o[i]!==s);let c=0;
  for(let i=0;i<121;i++)if(o[i]===s){c+=COST[s][i];if(corner[i]!==(s+3)%6){let m=99;for(const j of free){const d=dist(i,j);if(d<m)m=d}c+=.35*m}}
  return c}
const swap=(o,m)=>{o[m[1]]=o[m[0]];o[m[0]]=-1},back=(o,m)=>{o[m[0]]=o[m[1]];o[m[1]]=-1};
/* 只看自己接下來幾步 */
function solo(o,s,d,w){
  if(!d||done(o,s))return cost(o,s)-d;
  let best=cost(o,s);for(const m of moves(o,s).slice(0,w)){swap(o,m);const v=solo(o,s,d-1,w);back(o,m);if(v<best)best=v}return best}
/* 兩人對局：連對手的應手一起算 */
function duel(o,s,e,d,a,b,w){
  if(!d||done(o,s)||done(o,e))return cost(o,e)-cost(o,s);
  let v=-1e9;for(const m of moves(o,s).slice(0,w)){swap(o,m);const x=-duel(o,e,s,d-1,-b,-a,w);back(o,m);if(x>v)v=x;if(v>a)a=v;if(a>=b)break}return v===-1e9?cost(o,e)-cost(o,s):v}
function touching(o,s,e){const f=axis[s];let a=-9,b=9;for(let i=0;i<121;i++)if(o[i]===s)a=Math.max(a,f(P[i]));else if(o[i]===e)b=Math.min(b,f(P[i]));return a>=b-1}
/* seen：這一家最近走過的盤面，避免來回繞 */
function think(o,s,lv,rivals,seen=[]){
  o=o.slice();const all=moves(o,s);if(!all.length)return null;
  const e=rivals.length===1?rivals[0]:-1,fight=lv===2&&e>=0&&touching(o,s,e);
  let best=null,bv=-1e9;
  for(const m of all.slice(0,lv===2?26:lv===1?30:99)){
    swap(o,m);let v;
    if(done(o,s))v=1e6;
    else if(lv===0)v=-cost(o,s)+Math.random()*3.5;
    else if(fight)v=-duel(o,e,s,3,-1e9,1e9,11);
    else if(lv===2)v=-solo(o,s,2,14)-.08*cost(o,s);
    else v=-cost(o,s)+Math.random()*1.2;
    const key=own(o,s).join();if(seen.includes(key))v-=6;
    back(o,m);if(v>bv){bv=v;best=m}}
  return best.slice(0,2)}

const canMove = (o, s) => own(o, s).some(i => reach(o, i).length);
const left = g => SEATS[g.n].filter(s => !g.rank.includes(s) && !g.out.includes(s));
// 座位 → 顏色；每局輪流當先走的紅色
const color = (g, seat) => SEATS[g.n][(seat + g.first) % g.n];
function next(g) {
  const a = SEATS[g.n], l = left(g); let i = a.indexOf(g.turn);
  for (let k = 0; k < a.length; k++) { i = (i + 1) % a.length; if (l.includes(a[i]) && canMove(g.o, a[i])) { g.turn = a[i]; return; } }
}
// 剩一家就結束；真人都走完或退出，只剩電腦時也結束
function close(g) {
  const l = left(g), bots = (g.bots || []).map(i => color(g, i));
  if (l.length <= 1) { g.rank.push(...l); g.over = true; } else if (l.every(s => bots.includes(s))) g.over = true;
}

export default {
  opts: ["2", "3", "4", "6"],
  seats: opt => +opt,
  init: (round, opt) => ({ n: +opt, first: (round - 1) % +opt, o: start(+opt), turn: 0, k: 0, last: null, rank: [], out: [], over: null, bots: [], seen: {} }),
  view: ({ seen, ...g }) => g,
  // 電腦走一步：lv 0 初學、1 普通、2 高手。沒棋可走回傳 null
  bot(g, lv) {
    const s = g.turn, m = think(g.o, s, lv, left(g).filter(x => x !== s), g.seen[s] || []);
    if (!m) return null;
    g.seen[s] = [own(g.o, s).join(), ...(g.seen[s] || [])].slice(0, 8);
    return { a: "mv", i: m[0], to: m[1], k: g.k };
  },
  // 上一步在畫面上大約要走多久（毫秒），電腦等動畫走完再下
  pause: g => g.last ? Math.min(1500, 230 * (g.last.p.length - 1)) + 600 : 1200,
  turnSeat: g => g.over ? -1 : (SEATS[g.n].indexOf(g.turn) - g.first + g.n) % g.n,
  act(g, seat, m) {
    if (g.over) return false;
    const s = color(g, seat);
    if (m.a === "resign") {
      if (!left(g).includes(s)) return false;
      g.out.push(s); close(g); if (!g.over && g.turn === s) next(g);
      return true;
    }
    if (m.a !== "mv" || s !== g.turn || m.k !== g.k || !Number.isInteger(m.i) || !Number.isInteger(m.to) || g.o[m.i] !== s || !reach(g.o, m.i).includes(m.to)) return false;
    const p = path(g.o, m.i, m.to);
    g.o[m.i] = -1; g.o[m.to] = s; g.k++; g.last = { s, p };
    if (done(g.o, s)) { g.last.fin = 1; g.rank.push(s); close(g); }
    if (!g.over) next(g);
    return true;
  },
};
