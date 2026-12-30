import { DurableObject } from "cloudflare:workers";
import { GAMES } from "./games/index.js";

const LIFE = 24 * 3600 * 1000;  // 沒有人動作多久後刪除
const EMPTY = 10 * 60 * 1000;   // 開了房卻沒有人進來多久後刪除
const MAX_MSG = 1000, MAX_SOCKETS = 12, PER_SEC = 15;

const cleanName = s => [...String(s ?? "").replace(/[\p{C}\p{Z}\s]+/gu, " ").trim()].slice(0, 12).join("") || "玩家";

// 一間房一個 Room。用休眠式連線：沒人動作時不佔用額度，醒來後資料從儲存區讀回。
export class Room extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env);
    this.rate = new WeakMap();
    ctx.setWebSocketAutoResponse(new WebSocketRequestResponsePair("ping", "pong"));
    ctx.blockConcurrencyWhile(async () => { this.r = await ctx.storage.get("room") ?? null; });
  }
  get game() { return GAMES[this.r.game]; }

  async create(game) {
    if (this.r) return false;
    this.r = { game, made: Date.now(), round: 1, seats: Array(GAMES[game].seats).fill(null), again: [], state: GAMES[game].init(1) };
    await this.save(EMPTY);
    return true;
  }
  async save(life = LIFE) {
    await this.ctx.storage.put("room", this.r);
    await this.ctx.storage.setAlarm(Date.now() + life);
  }
  async wipe(why) {
    this.r = null;
    for (const ws of this.ctx.getWebSockets()) this.end(ws, why);
    await this.ctx.storage.deleteAlarm();
    await this.ctx.storage.deleteAll();
  }
  async alarm() { await this.wipe("expired"); }

  async fetch() {
    const [client, server] = Object.values(new WebSocketPair());
    if (this.ctx.getWebSockets().length >= MAX_SOCKETS) { server.accept(); this.end(server, "busy"); }
    else this.ctx.acceptWebSocket(server);
    return new Response(null, { status: 101, webSocket: client });
  }
  // 結束一條連線並說明原因；客戶端看到 end 就不會自動重連
  end(ws, why) {
    try { ws.serializeAttachment(null); } catch {}
    try { ws.send(JSON.stringify({ t: "end", why })); ws.close(4000, why); } catch {}
  }
  seatOf(ws) { try { return ws.deserializeAttachment()?.seat ?? -1; } catch { return -1; } }

  async webSocketMessage(ws, raw) {
    if (typeof raw !== "string" || raw.length > MAX_MSG) return this.end(ws, "bad");
    const now = Date.now(), q = this.rate.get(ws);
    if (!q || now - q.t > 1000) this.rate.set(ws, { t: now, n: 1 });
    else if (++q.n > PER_SEC) return this.end(ws, "bad");
    let m; try { m = JSON.parse(raw); } catch { return this.end(ws, "bad"); }
    if (!m || typeof m !== "object") return this.end(ws, "bad");
    if (!this.r) return this.end(ws, "none");
    if (m.t === "hello") return this.hello(ws, m);
    const seat = this.seatOf(ws), r = this.r;
    if (seat < 0) return;
    if (m.t === "act") {
      const ready = r.seats.every(Boolean);
      if (!ready || m.round !== r.round || !this.game.act(r.state, seat, m)) return this.tell(ws, seat); // 不合規則：把正確的盤面再給他一次
      await this.save(); return this.all();
    }
    if (m.t === "again") {
      if (!r.state.over || m.round !== r.round || !r.seats.every(Boolean) || r.again.includes(seat)) return this.tell(ws, seat);
      r.again.push(seat);
      if (r.again.length === r.seats.length) this.next(r.round + 1);
      await this.save(); return this.all();
    }
    if (m.t === "leave") {
      r.seats[seat] = null;
      this.end(ws, "left");
      if (!r.seats.some(Boolean)) return this.wipe("none");
      this.next(1); r.made = Date.now(); // 有人離開就重新等人，不留下半局
      await this.save(); return this.all();
    }
  }
  next(round) { this.r.round = round; this.r.again = []; this.r.state = this.game.init(round); }

  async hello(ws, m) {
    const r = this.r;
    if (typeof m.id !== "string" || !/^[0-9a-f]{32}$/.test(m.id) || this.seatOf(ws) >= 0) return this.end(ws, "bad");
    let seat = r.seats.findIndex(s => s?.id === m.id);
    if (seat < 0) {
      if (m.back) return this.end(ws, "none");       // 只是想回到原本的座位，但座位已經不在
      seat = r.seats.indexOf(null);
      if (seat < 0) return this.end(ws, "full");
      r.seats[seat] = { id: m.id, name: cleanName(m.name) };
      await this.save();
    }
    for (const o of this.ctx.getWebSockets()) if (o !== ws && this.seatOf(o) === seat) this.end(o, "moved");
    ws.serializeAttachment({ seat });
    this.all();
  }

  // 每次都送完整狀態（很小），漏接或重連都不會不同步。裝置代碼絕不送出去
  view(gone) {
    const on = new Set(this.ctx.getWebSockets().filter(w => w !== gone && w.readyState === 1).map(w => this.seatOf(w))), r = this.r;
    return { t: "room", made: r.made, round: r.round, again: r.again, state: r.state, seats: r.seats.map((s, i) => s && { name: s.name, on: on.has(i) }) };
  }
  tell(ws, seat) { try { ws.send(JSON.stringify({ ...this.view(), you: seat })); } catch {} }
  all(gone) {
    const v = this.view(gone);
    for (const ws of this.ctx.getWebSockets()) { const you = this.seatOf(ws); if (ws !== gone && you >= 0) try { ws.send(JSON.stringify({ ...v, you })); } catch {} }
  }
  webSocketClose(ws, code) { try { ws.close(code === 1006 || code === 1005 ? 1000 : code); } catch {} if (this.r && this.seatOf(ws) >= 0) this.all(ws); }
  webSocketError(ws) { if (this.r && this.seatOf(ws) >= 0) this.all(ws); }
}
