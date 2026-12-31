// 方塊對戰規則（即時）。每支手機自己跑自己的盤面，中間站只轉送盤面並記錄勝負。
// state = { seed:這局的出塊順序, over:null|{ w:贏家座位, why:"resign"|"top"|"away" } }
const int = (v, lo, hi) => Number.isInteger(v) && v >= lo && v <= hi;
import { Coach, TICK } from "./fangkuai-coach.js";
export default {
  opts: ["", "bot"], // bot＝第二個座位是電腦陪練
  coach: s => new Coach(s.seed), tick: TICK,
  seats: () => 2,
  init: () => ({ seed: 1 + Math.floor(Math.random() * 2147483646), over: null }),
  act(s, seat, m) {
    if (s.over || !["resign", "top", "away"].includes(m.a)) return false;
    s.over = { w: 1 - seat, why: m.a };
    return true;
  },
  // 即時畫面：b 盤面 20×10、p 正在落下的方塊 [種類,方向,x,y]、s 累計送出幾行、l 消了幾行。
  // s 是累計值，所以漏接、重送、重連都不會算錯。格式不對就回傳 null
  live(s, m) {
    if (s.over || typeof m.b !== "string" || !/^[0-8]{200}$/.test(m.b) || !int(m.s, 0, 9999) || !int(m.l, 0, 9999)) return null;
    const p = m.p;
    if (p !== null && !(Array.isArray(p) && p.length === 4 && int(p[0], 1, 7) && int(p[1], 0, 3) && int(p[2], -3, 10) && int(p[3], -4, 20))) return null;
    return { b: m.b, p, s: m.s, l: m.l };
  },
};
