// 方塊對戰的電腦陪練：在中間站跑一個盤面，用跟真人一樣的格式送出即時畫面。規則和 public/g-fangkuai.html 相同
const W = 10, H = 22, HID = 2, ATK = [0, 0, 1, 2, 4];
export const TICK = 150;
const BASE = [null, [4, [0, 1], [1, 1], [2, 1], [3, 1]], [2, [0, 0], [1, 0], [0, 1], [1, 1]], [3, [1, 0], [0, 1], [1, 1], [2, 1]], [3, [1, 0], [2, 0], [0, 1], [1, 1]], [3, [0, 0], [1, 0], [1, 1], [2, 1]], [3, [0, 0], [0, 1], [1, 1], [2, 1]], [3, [2, 0], [0, 1], [1, 1], [2, 1]]];
const SHAPE = BASE.map(s => { if (!s) return null; const [n, ...c] = s, r = [c]; for (let i = 0; i < 3; i++) r.push(r[i].map(([x, y]) => [n - 1 - y, x])); return r; });
function order(seed) {
  let a = seed >>> 0; const q = [];
  const rnd = () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  return i => { while (q.length <= i) { const b = [1, 2, 3, 4, 5, 6, 7]; for (let k = 6; k > 0; k--) { const j = Math.floor(rnd() * (k + 1)); [b[k], b[j]] = [b[j], b[k]]; } q.push(...b); } return q[i]; };
}
const cells = p => SHAPE[p.k][p.r].map(([x, y]) => [x + p.x, y + p.y]);
const empty = () => Array(W).fill(0);
const clear = b => { const left = b.filter(r => r.some(c => !c)), n = H - left.length; while (left.length < H) left.unshift(empty()); return [left, n]; };

export class Coach {
  constructor(seed) {
    Object.assign(this, { at: order(seed), b: Array.from({ length: H }, empty), i: 0, p: null, lines: 0, combo: 0, sent: 0, taken: 0, inc: 0, t: 0, wait: 0, dead: false });
    this.spawn();
  }
  fits(p) { return cells(p).every(([x, y]) => x >= 0 && x < W && y < H && (y < 0 || !this.b[y][x])); }
  spawn() { const k = this.at(this.i++); this.p = { k, r: 0, x: k === 2 ? 4 : 3, y: 0 }; if (!this.fits(this.p)) { this.p = null; this.dead = true; return; } this.plan = this.think(); this.wait = 2; }
  score(b, n) {
    const h = []; let holes = 0, bump = 0;
    for (let x = 0; x < W; x++) { let y = 0; while (y < H && !b[y][x]) y++; h.push(H - y); for (; y < H; y++) if (!b[y][x]) holes++; }
    for (let x = 1; x < W; x++) bump += Math.abs(h[x] - h[x - 1]);
    const top = Math.max(...h);
    // 盤面還低的時候少消單行，湊多行才會送灰色方塊給對手
    return -holes * 8 - bump * 1.1 - h.reduce((a, c) => a + c, 0) * .4 - Math.max(0, top - 11) * 6 + (n === 1 ? (top > 9 ? 4 : -5) : n * 9);
  }
  think() {
    const all = [];
    for (let r = 0; r < 4; r++) for (let x = -2; x < W; x++) {
      const p = { k: this.p.k, r, x, y: this.p.y }; if (!this.fits(p)) continue;
      while (this.fits({ ...p, y: p.y + 1 })) p.y++;
      const b = this.b.map(q => [...q]); for (const [a, c] of cells(p)) if (c >= 0) b[c][a] = 1;
      const [left, n] = clear(b); all.push([this.score(left, n), r, x]);
    }
    if (!all.length) return null;
    // 一分半後越來越常失誤，讓一局兩三分鐘左右分出勝負
    if (Math.random() < Math.max(0, (this.t - 90000) / 120000)) return all[Math.floor(Math.random() * all.length)];
    return all.sort((a, b) => b[0] - a[0])[0];
  }
  drop() {
    while (this.fits({ ...this.p, y: this.p.y + 1 })) this.p.y++;
    for (const [x, y] of cells(this.p)) if (y >= 0) this.b[y][x] = this.p.k;
    const [left, n] = clear(this.b); this.b = left; this.p = null;
    const due = () => Math.max(0, this.inc - this.taken);
    if (n) { this.lines += n; this.combo++; const a = ATK[n] + (this.combo >= 3 ? this.combo - 2 : 0), c = Math.min(a, due()); this.taken += c; this.sent += a - c; }
    else {
      this.combo = 0; const a = Math.min(6, due()), hole = Math.floor(Math.random() * W); this.taken += a;
      for (let i = 0; i < a; i++) { if (this.b.shift().some(Boolean)) this.dead = true; this.b.push(Array.from({ length: W }, (_, x) => x === hole ? 0 : 8)); }
      if (this.dead) return;
    }
    this.spawn();
  }
  // 每 TICK 毫秒走一小步；前 3 秒是對方手機的倒數
  step() {
    this.t += TICK; if (this.t < 3600 || this.dead) return;
    if (this.wait-- > 0) return; this.wait = 0;
    const p = this.p, g = this.plan;
    if (g && p.r !== g[1]) { const q = { ...p, r: (p.r + 1) % 4 }; if (this.fits(q)) { this.p = q; return; } }
    else if (g && p.x !== g[2]) { const q = { ...p, x: p.x + Math.sign(g[2] - p.x) }; if (this.fits(q)) { this.p = q; return; } }
    this.drop();
  }
  view() { const p = this.p; return { b: this.b.slice(HID).map(r => r.join("")).join(""), p: p ? [p.k, p.r, p.x, p.y - HID] : null, s: this.sent, l: this.lines }; }
}
