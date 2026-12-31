// 劃線攻塔規則（即時）。整場戰況在中間站計算，手機只送「劃線」和「切線」，所以改手機上的程式也沒辦法作弊。
// state = { seed:地圖, n:人數, out:[出局的座位], over:null|{ w:贏家座位, why:"all"|"resign"|"time" }, sim:戰況（不放進房間狀態，另外用 snap 送） }
import { arena, tick, pack, link, cut, think, DT, TICK, LIMIT } from "./gongta-engine.js";
const LEVEL = [[4, 5], [2.6, 3], [1.5, 1.5]]; // 電腦幾秒想一次、亂選的程度
const alive = s => [...Array(s.n).keys()].filter(i => !s.out.includes(i));
const force = (s, i) => s.sim.T.reduce((a, t) => a + (t.o === i + 1 ? t.n + .01 : 0), 0);
const VER = 3; // 規則或戰況格式改了就加 1，跟 g-gongta.html 的 VER 一致
export default {
  ver: VER,
  opts: ["2", "3", "4", "bot"], // bot＝兩人局，對手是電腦
  seats: o => o === "3" ? 3 : o === "4" ? 4 : 2,
  init: (round, o) => { const seed = 1 + Math.floor(Math.random() * 2147483646), n = o === "3" ? 3 : o === "4" ? 4 : 2; return { ver: VER, seed, n, out: [], over: null, sim: arena(seed, n), wait: {}, since: 0 }; },
  view: ({ ver, seed, n, out, over }) => ({ ver, seed, n, out, over }),
  snap: s => pack(s.sim),
  bot: () => null, solo: true, // 可以用電腦補位，一位真人也行
  tick: TICK,
  act(s, seat, m) {
    if (s.over || m.a !== "resign" || s.out.includes(seat)) return false;
    s.out.push(seat);
    const q = s.sim, o = seat + 1; q.L = q.L.filter(l => q.T[l.a].o !== o); q.U = q.U.filter(u => u.o !== o); for (const t of q.T) if (t.o === o) { t.o = 0; t.q = []; }
    const left = alive(s); if (left.length === 1) s.over = { w: left[0], why: "resign" };
    return true;
  },
  // 玩家的動作：x、y 是塔的編號
  cmd(s, seat, m) {
    const T = s.sim.T, ok = v => Number.isInteger(v) && v >= 0 && v < T.length;
    if (s.over || s.out.includes(seat) || !ok(m.x) || !ok(m.y) || T[m.x].o !== seat + 1) return false;
    if (m.a === "link") return link(s.sim, seat + 1, m.x, m.y);
    if (m.a === "cut") { const n = s.sim.L.length; cut(s.sim, m.x, m.y); return s.sim.L.length !== n; }
    return false;
  },
  // 往前走幾步。ai＝由電腦操作的座位，humans＝真人的座位。回傳要不要送出戰況
  run(s, steps, ai, humans, lv = 1) {
    let send = false; const q = s.sim, [gap, jit] = LEVEL[lv] || LEVEL[1];
    for (; steps > 0 && !s.over; steps--) {
      tick(q);
      for (const i of ai) if (q.k > 0 && !s.out.includes(i)) { s.wait[i] = (s.wait[i] ?? gap * (.3 + Math.random() * .6)) - DT; if (s.wait[i] <= 0) { s.wait[i] = gap * (.75 + Math.random() * .5); think(q, i + 1, jit, Math.random); send = true; } }
      for (const i of alive(s)) if (!q.T.some(t => t.o === i + 1)) { s.out.push(i); send = true; }
      const left = alive(s), best = () => left.reduce((a, b) => force(s, b) > force(s, a) ? b : a);
      if (left.length === 1) s.over = { w: left[0], why: "all" };
      else if (q.k >= LIMIT) s.over = { w: best(), why: "time" };
      else if (!left.some(i => humans.includes(i))) s.over = { w: best(), why: "all" }; // 真人都出局了就不用再打
      if (++s.since >= 13) send = true;
    }
    if (send) s.since = 0;
    return send;
  },
};
