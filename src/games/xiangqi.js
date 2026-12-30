// 象棋大小盤規則：走法判斷和遊戲頁 g-xiangqi.html 相同（少了電腦思考），由中間站把關。
// 選項 big＝大盤明棋、small＝小盤暗棋。暗棋沒翻開的子只留在這裡，不會送給任何玩家。
const start=()=>{
  const b=Array(90).fill(0),back=[4,5,3,2,1,2,3,5,4];
  back.forEach((t,c)=>{b[c]=-t;b[81+c]=t});
  b[19]=b[25]=-6;b[64]=b[70]=6;
  for(let c=0;c<9;c+=2){b[27+c]=-7;b[54+c]=7}
  return b};
const D4=[[1,0],[-1,0],[0,1],[0,-1]],DD=[[1,1],[1,-1],[-1,1],[-1,-1]];
const HM=[[2,1],[2,-1],[-2,1],[-2,-1],[1,2],[-1,2],[1,-2],[-1,-2]];
function gen(b,s,cap){
  const o=[];
  const add=(f,r,c)=>{const t=r*9+c,q=b[t];if(q*s>0||(cap&&!q))return;o.push(f*90+t)};
  for(let f=0;f<90;f++){
    const p=b[f]*s;if(p<=0)continue;
    const r=f/9|0,c=f%9;
    if(p===1){
      for(const[dr,dc]of D4){const y=r+dr,x=c+dc;if(x>=3&&x<=5&&(s>0?y>=7&&y<=9:y>=0&&y<=2))add(f,y,x)}
      for(let y=r-s;y>=0&&y<10;y-=s){const q=b[y*9+c];if(q){if(q===-s)add(f,y,c);break}}
    }else if(p===2){for(const[dr,dc]of DD){const y=r+dr,x=c+dc;if(x>=3&&x<=5&&(s>0?y>=7&&y<=9:y>=0&&y<=2))add(f,y,x)}}
    else if(p===3){for(const[dr,dc]of DD){const y=r+2*dr,x=c+2*dc;if(x>=0&&x<9&&(s>0?y>=5&&y<=9:y>=0&&y<=4)&&!b[(r+dr)*9+c+dc])add(f,y,x)}}
    else if(p===5){for(const[dr,dc]of HM){const y=r+dr,x=c+dc;if(y<0||y>9||x<0||x>8)continue;
      const leg=Math.abs(dr)===2?(r+dr/2)*9+c:r*9+c+dc/2;if(!b[leg])add(f,y,x)}}
    else if(p===7){const y=r-s;if(y>=0&&y<=9)add(f,y,c);if(s>0?r<=4:r>=5){if(c>0)add(f,r,c-1);if(c<8)add(f,r,c+1)}}
    else for(const[dr,dc]of D4){
      let y=r+dr,x=c+dc,scr=false;
      for(;y>=0&&y<10&&x>=0&&x<9;y+=dr,x+=dc){
        const q=b[y*9+x];
        if(!scr){if(!q)add(f,y,x);else if(p===4){add(f,y,x);break}else scr=true}
        else if(q){add(f,y,x);break}
      }
    }
  }
  return o}
function inCheck(b,s){
  let k=-1;
  for(let r=s>0?7:0,e=r+3;r<e;r++)for(let c=3;c<6;c++)if(b[r*9+c]===s)k=r*9+c;
  if(k<0)return true;
  const R=k/9|0,C=k%9;
  for(const[dr,dc]of D4){
    let y=R+dr,x=C+dc,n=0;
    for(;y>=0&&y<10&&x>=0&&x<9;y+=dr,x+=dc){
      const q=b[y*9+x]*-s;if(!q)continue;
      if(!n){if(q===4||(q===1&&!dc))return true;n=1}
      else{if(q===6)return true;break}
    }
  }
  for(const[dr,dc]of HM){const y=R+dr,x=C+dc;if(y<0||y>9||x<0||x>8||b[y*9+x]!==-5*s)continue;
    const leg=Math.abs(dr)===2?(y-dr/2)*9+x:y*9+x-dc/2;if(!b[leg])return true}
  if(b[(R-s)*9+C]===-7*s||b[k-1]===-7*s||b[k+1]===-7*s)return true;
  return false}
function legal(b,s){return gen(b,s).filter(m=>{const f=m/90|0,t=m%90,q=b[t];b[t]=b[f];b[f]=0;const x=inCheck(b,s);b[f]=b[t];b[t]=q;return!x})}
const NB=Array.from({length:32},(_,i)=>{const r=i>>3,c=i&7,o=[];if(r)o.push(i-8);if(r<3)o.push(i+8);if(c)o.push(i-1);if(c<7)o.push(i+1);return o});
const RAY=Array.from({length:32},(_,i)=>D4.map(([dr,dc])=>{const o=[];for(let r=(i>>3)+dr,c=(i&7)+dc;r>=0&&r<4&&c>=0&&c<8;r+=dr,c+=dc)o.push(r*8+c);return o}));
const beats=(a,b)=>a===7?b===1||b===7:a===1?b!==7:a<=b;
function sgen(b,s,cap){
  const o=[];
  for(let f=0;f<32;f++){
    const p=b[f];if(p===99||p*s<=0)continue;const a=p*s;
    for(const t of NB[f]){const q=b[t];if(!q){if(!cap)o.push(f*32+t)}else if(q!==99&&q*s<0&&a!==6&&beats(a,-q*s))o.push(f*32+t)}
    if(a===6)for(const ray of RAY[f]){let n=0;for(const t of ray){const q=b[t];if(!q)continue;if(n++){if(q!==99&&q*s<0)o.push(f*32+t);break}}}
  }return o}

const RED = " 帥仕相俥傌炮兵", BLK = " 將士象車馬包卒", ch = p => (p > 0 ? RED : BLK)[Math.abs(p)];
const CN='〇一二三四五六七八九';
function notate(b,f,t){
  const p=b[f],s=Math.sign(p),a=Math.abs(p),R=f/9|0,C=f%9,r=t/9|0,c=t%9;
  const num=n=>s>0?CN[n]:String(n),file=x=>s>0?9-x:x+1;
  const same=[];for(let y=0;y<10;y++)if(b[y*9+C]===p)same.push(y);if(s<0)same.reverse();
  let h=ch(p)+num(file(C));
  if(same.length>1&&a!==2&&a!==3){const k=same.indexOf(R);h=(same.length===2?'前後':same.length===3?'前中後':'一二三四五')[k]+ch(p)}
  const v=r===R?'平':(R-r)*s>0?'進':'退';
  return h+v+num(r===R||a===2||a===3||a===5?file(c):Math.abs(r-R))}
const sq=i=>'甲乙丙丁'[i>>3]+((i&7)+1);


const masked = g => g.mode === "big" ? g.b : g.b.map((p, i) => p && !g.up[i] ? 99 : p);
const side = g => g.col[g.turn];
const key = g => masked(g).join() + side(g);

export default {
  opts: ["big", "small"],
  seats: () => 2,
  // first：先走的座位，每局交換。turn、log 的 pl、over 的 w 都是「先手 0／後手 1」
  init(round, mode) {
    const g = { mode, first: (round - 1) % 2, turn: 0, last: null, log: [], keys: [], quiet: 0, over: null };
    if (mode === "big") return Object.assign(g, { b: start(), col: [1, -1] });
    const a = []; for (const s of [1, -1]) for (const t of [1, 2, 2, 3, 3, 4, 4, 5, 5, 6, 6, 7, 7, 7, 7, 7]) a.push(s * t);
    for (let i = 31; i; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; }
    return Object.assign(g, { b: a, up: Array(32).fill(0), col: [0, 0] });
  },
  view: ({ keys, ...g }) => ({ ...g, b: masked(g) }),
  act(g, seat, m) {
    const pl = (seat + g.first) % 2;
    if (g.over) return false;
    if (m.a === "resign") { g.over = { w: 1 - pl, why: "resign" }; return true; }
    const isBig = g.mode === "big", n = isBig ? 90 : 32;
    if (m.a !== "mv" || pl !== g.turn || m.n !== g.log.length || !Number.isInteger(m.m) || m.m < 0 || m.m >= n * n) return false;
    const f = m.m / n | 0, t = m.m % n;
    if (isBig ? !legal(g.b.slice(), side(g)).includes(m.m) : f === t ? !g.b[f] || g.up[f] : !sgen(masked(g), side(g)).includes(m.m)) return false;
    g.keys.push(key(g));
    let q = 0, txt, chk = false;
    if (isBig) { q = g.b[t]; txt = notate(g.b, f, t); g.b[t] = g.b[f]; g.b[f] = 0; }
    else if (f === t) { g.up[f] = 1; const p = g.b[f]; if (!g.col[0]) { g.col[pl] = Math.sign(p); g.col[1 - pl] = -Math.sign(p); } txt = sq(f) + " 翻" + ch(p); }
    else { q = g.b[t]; txt = ch(g.b[f]) + sq(f) + (q ? " 吃" + ch(q) + sq(t) : "→" + sq(t)); g.b[t] = g.b[f]; g.b[f] = 0; g.up[t] = 1; g.up[f] = 0; }
    g.quiet = q || f === t ? 0 : g.quiet + 1; g.last = [f, t]; g.turn = 1 - pl;
    if (isBig) chk = inCheck(g.b, side(g));
    g.log.push({ t: txt + (chk ? " 將" : ""), q, pl, chk });
    if (!g.quiet) g.keys = []; // 吃子或翻子後，之前的盤面不可能再出現
    judge(g, pl);
    return true;
  },
};
function judge(g, pl) {
  const fin = (w, why) => { g.over = { w, why }; }, s = side(g);
  if (g.mode === "big") {
    if (!legal(g.b.slice(), s).length) return fin(pl, g.log.at(-1).chk ? "將死" : "對方無子可動");
    const k = key(g), at = []; g.keys.forEach((x, i) => x === k && at.push(i));
    if (at.length >= 2) {
      const seg = g.log.slice(g.log.length - g.keys.length + at[0]), all = p => { const x = seg.filter(l => l.pl === p); return x.length && x.every(l => l.chk); };
      const a = all(0), b = all(1); return a !== b ? fin(a ? 1 : 0, "對方長將犯規") : fin(-1, "同一局面出現三次");
    }
    if (g.quiet >= 120) fin(-1, "連續 120 手沒有吃子");
  } else {
    const v = masked(g);
    if (!g.b.some(p => p * s > 0)) return fin(pl, "吃光對方棋子");
    if (!v.includes(99) && !sgen(v, s).length) return fin(pl, "對方無棋可走");
    if (g.quiet >= 50) fin(-1, "連續 50 手沒有翻子或吃子");
  }
}
