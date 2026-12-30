// 五子棋規則。state = { first:先下的座位, moves:[格子編號 0–224], over:null|{ w:贏家座位或 -1, why } }
const N = 15;
export default {
  seats: () => 2,
  // round 從 1 開始；每局交換先手
  init: round => ({ first: (round - 1) % 2, moves: [], over: null }),
  // 不合規則就回傳 false，狀態不變
  act(s, seat, m) {
    if (s.over) return false;
    if (m.a === "resign") { s.over = { w: 1 - seat, why: "resign" }; return true; }
    if (m.a !== "put") return false;
    const c = m.c;
    if (m.n !== s.moves.length || (s.moves.length + s.first) % 2 !== seat) return false;
    if (!Number.isInteger(c) || c < 0 || c >= N * N || s.moves.includes(c)) return false;
    s.moves.push(c);
    if (five(s.moves)) s.over = { w: seat, why: "five" };
    else if (s.moves.length === N * N) s.over = { w: -1, why: "full" };
    return true;
  },
};
function five(moves) {
  const last = moves.length - 1, mine = new Set(moves.filter((_, i) => i % 2 === last % 2));
  const x = moves[last] % N, y = Math.floor(moves[last] / N);
  for (const [dx, dy] of [[1, 0], [0, 1], [1, 1], [1, -1]]) {
    let n = 1;
    for (const d of [1, -1]) for (let i = 1; ; i++) {
      const a = x + dx * i * d, b = y + dy * i * d;
      if (a < 0 || b < 0 || a >= N || b >= N || !mine.has(b * N + a)) break;
      n++;
    }
    if (n >= 5) return true;
  }
  return false;
}
