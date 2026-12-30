// 跳棋規則：和遊戲頁 g-tiaoqi.html 相同（少了電腦思考）。選項是人數 2、3、4、6。
/* 121 格：六角座標 x+y+z=0；六個角依序是 下、左下、左上、上、右上、右下 */
const P=[],id={};
for(let z=-8;z<=8;z++)for(let x=-8;x<=8;x++){const y=-x-z,a=Math.min(x,y,z),b=Math.max(x,y,z);if(a>=-4||b<=4){id[x+','+z]=P.length;P.push([x,y,z])}}
const axis=[p=>p[2],p=>-p[0],p=>p[1],p=>-p[2],p=>p[0],p=>-p[1]],DIR=[[1,0],[0,1],[-1,1],[-1,0],[0,-1],[1,-1]];
const NB=P.map(p=>DIR.map(([a,b])=>id[(p[0]+a)+','+(p[2]+b)]??-1));
const corner=P.map(p=>axis.findIndex(f=>f(p)>4));
const home=axis.map((f,s)=>P.map((p,i)=>i).filter(i=>corner[i]===s));
const goal=s=>home[(s+3)%6];
const ok=(s,i)=>corner[i]<0||corner[i]===s||corner[i]===(s+3)%6;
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

const canMove = (o, s) => own(o, s).some(i => reach(o, i).length);
const left = g => SEATS[g.n].filter(s => !g.rank.includes(s) && !g.out.includes(s));
// 座位 → 顏色；每局輪流當先走的紅色
const color = (g, seat) => SEATS[g.n][(seat + g.first) % g.n];
function next(g) {
  const a = SEATS[g.n], l = left(g); let i = a.indexOf(g.turn);
  for (let k = 0; k < a.length; k++) { i = (i + 1) % a.length; if (l.includes(a[i]) && canMove(g.o, a[i])) { g.turn = a[i]; return; } }
}
function close(g) { const l = left(g); if (l.length <= 1) { g.rank.push(...l); g.over = true; } }

export default {
  opts: ["2", "3", "4", "6"],
  seats: opt => +opt,
  init: (round, opt) => ({ n: +opt, first: (round - 1) % +opt, o: start(+opt), turn: 0, k: 0, last: null, rank: [], out: [], over: null }),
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
