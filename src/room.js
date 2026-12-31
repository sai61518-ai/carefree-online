import { DurableObject } from "cloudflare:workers";
import { GAMES } from "./games/index.js";

const LIFE = 24 * 3600 * 1000;  // 沒有人動作多久後刪除
const EMPTY = 10 * 60 * 1000;   // 開了房卻沒有人進來多久後刪除
const MAX_MSG = 1000, AWAY = 60 * 1000, MAX_SOCKETS = 16, PER_SEC = 15;
const LIVE_SEC = 20, STALE = 20 * 1000; // 即時遊戲：每秒最多轉送幾次、多久沒消息算離開

const cleanName = s => [...String(s ?? "").replace(/[\p{C}\p{Z}\s]+/gu, " ").trim()].slice(0, 12).join("") || "玩家";

// 一間房一個 Room。用休眠式連線：沒人動作時不佔用額度，醒來後資料從儲存區讀回。
export class Room extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env);
    this.rate = new WeakMap(); this.seen = {};
    ctx.setWebSocketAutoResponse(new WebSocketRequestResponsePair("ping", "pong"));
    ctx.blockConcurrencyWhile(async () => { this.r = await ctx.storage.get("room") ?? null;
      // 規則改版前留下來的房間：舊戰況接不上新規則，直接開新的一局
      if (this.r && this.game?.ver && this.r.state.ver !== this.game.ver) this.next(this.r.round + 1);
    });
  }
  get game() { return GAMES[this.r.game]; }

  async create(game, opt) {
    if (this.r) return false;
    this.r = { game, opt, made: Date.now(), round: 1, seats: Array(GAMES[game].seats(opt)).fill(null), again: [], state: GAMES[game].init(1, opt) };
    if (opt === "bot" && (this.game.coach || this.game.run)) this.r.seats[1] = { id: null, name: "電腦陪練", bot: true };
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
    if (raw.startsWith('{"t":"live"')) return this.live(ws, raw);
    const now = Date.now(), q = this.rate.get(ws);
    if (!q || now - q.t > 1000) this.rate.set(ws, { ...q, t: now, n: 1 });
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
    // 在中間站計算的遊戲：收到動作馬上套用並送出戰況，不寫入儲存區
    if (m.t === "cmd") {
      if (this.game.cmd && r.seats.every(Boolean) && m.round === r.round && this.game.cmd(r.state, seat, m)) return this.beam();
      return this.game.snap && r.seats.every(Boolean) ? this.beam(ws) : undefined; // 不合規則：把正確的戰況再給他一次
    }
    if (m.t === "again") {
      if (!r.state.over || m.round !== r.round || !r.seats.every(Boolean) || r.again.includes(seat)) return this.tell(ws, seat);
      r.again.push(seat);
      if (r.seats.every((s, i) => s.gone || s.bot || r.again.includes(i))) {
        const gone = r.seats.some(s => s.gone);
        if (gone) r.seats = r.seats.map(s => s.gone || s.bot ? null : s); // 缺人就重新等，電腦也先離席
        if (gone) { this.next(1); r.made = Date.now(); } else this.next(r.round + 1);
      }
      await this.save(); return this.all();
    }
    // 三人以上：輪到的人離線滿一分鐘，其他人可以跳過他（算他退出這局）
    if (m.t === "skip") {
      const s = this.game.turnSeat?.(r.state) ?? -1, p = r.seats[s];
      if (r.seats.length < 3 || !r.seats.every(Boolean) || !p || m.round !== r.round || p.bot || p.gone || this.online().has(s) || !(now - (p.off ?? now) >= AWAY)) return this.tell(ws, seat);
      this.game.act(r.state, s, { a: "resign" });
      await this.save(); return this.all();
    }
    // 即時遊戲：對手太久沒有送畫面（關掉、切出去、斷線），這局算他輸
    if (m.t === "claim") {
      const o = 1 - seat;
      if (!this.game.live || r.state.over || !r.seats.every(Boolean) || m.round !== r.round || now - (this.seen[o] ??= now) < STALE) return this.tell(ws, seat);
      this.game.act(r.state, o, { a: "away" });
      await this.save(); return this.all();
    }
    // 開房間的人用電腦補滿空位，至少要有兩位真人（solo 的遊戲一位就行）
    if (m.t === "fill") {
      if (!this.game.bot || r.seats.every(Boolean) || r.seats.findIndex(Boolean) !== seat || r.seats.filter(Boolean).length < (this.game.solo ? 1 : 2)) return this.tell(ws, seat);
      let n = 0; r.lv = [0, 1, 2].includes(m.lv) ? m.lv : 1;
      r.seats = r.seats.map(s => s || { id: null, name: "電腦" + ++n, bot: true });
      this.next(1); r.made = Date.now();
      await this.save(); return this.all();
    }
    if (m.t === "leave") {
      const many = r.seats.length > 2 && r.seats.every(Boolean);
      if (many) { // 其他人繼續玩完這局，位子先留著名字
        this.game.act(r.state, seat, { a: "resign" });
        r.seats[seat] = { id: null, name: r.seats[seat].name, gone: true };
        r.again = r.again.filter(i => i !== seat);
      } else r.seats[seat] = null;
      this.end(ws, "left");
      if (!r.seats.some(s => s && !s.gone && !s.bot)) return this.wipe("none");
      if (many) { await this.save(); return this.all(); }
      this.next(1); r.made = Date.now(); // 有人離開就重新等人，不留下半局
      await this.save(); return this.all();
    }
  }
  // 即時畫面只轉送給其他人，不寫入儲存區。網路塞住後會一次湧進很多則，超過的直接略過，不斷線
  live(ws, raw) {
    const seat = this.seatOf(ws), r = this.r, now = Date.now();
    if (seat < 0 || !r || !this.game.live || !r.seats.every(Boolean)) return;
    this.seen[seat] = now;
    const q = this.rate.get(ws) ?? { t: 0, n: 0 };
    if (!(now - q.lt <= 1000)) { q.lt = now; q.ln = 0; }
    this.rate.set(ws, q);
    if (++q.ln > LIVE_SEC) return;
    let m; try { m = JSON.parse(raw); } catch { return; }
    if (m.round !== r.round) return;
    const v = this.game.live(r.state, m);
    if (!v) return;
    if (this.coach) this.coach.inc = Math.max(this.coach.inc, v.s);
    const out = JSON.stringify({ t: "live", round: r.round, seat, ...v });
    for (const o of this.ctx.getWebSockets()) { const s = this.seatOf(o); if (s >= 0 && s !== seat) try { o.send(out); } catch {} }
  }
  next(round) { this.seen = {}; this.r.round = round; this.r.again = []; this.r.state = this.game.init(round, this.r.opt);
    if (this.game.bot) this.r.state.bots = this.r.seats.flatMap((s, i) => s?.bot ? [i] : []);
  }
  // 輪到電腦就排一步。有人在線上才走；休眠或更新後，任何人連回來會接著走
  bots() {
    const r = this.r, seat = r && r.seats.every(Boolean) && !r.state.over ? this.game.turnSeat?.(r.state) ?? -1 : -1;
    if (this.timer || !r?.seats[seat]?.bot || !this.online().size) return;
    this.timer = setTimeout(async () => {
      this.timer = null;
      if (this.r !== r || !r.seats.every(Boolean) || r.state.over || this.game.turnSeat(r.state) !== seat || !r.seats[seat].bot) return this.bots();
      const m = this.game.bot(r.state, r.lv);
      if (!m || !this.game.act(r.state, seat, m)) this.game.act(r.state, seat, { a: "resign" });
      await this.save(); this.all();
    }, this.game.pause(r.state));
  }

  // 即時遊戲的電腦陪練：有真人在線上、這局還沒結束才會動；都離線就停下來，回來再接著
  train() {
    const r = this.r, seat = r && this.game.coach && r.seats.every(Boolean) && !r.state.over ? r.seats.findIndex(s => s.bot) : -1;
    const go = seat >= 0 && this.online().size > 0;
    if (!go) { clearInterval(this.beat); this.beat = null; if (!r || r.state.over) this.coach = null; return; }
    if (this.coachOf !== r.state.seed || !this.coach) { this.coach = this.game.coach(r.state); this.coachOf = r.state.seed; }
    this.beat ??= setInterval(async () => {
      const r = this.r;
      if (!r || r.state.over || !this.coach || this.coachOf !== r.state.seed) return this.train();
      this.coach.step(); this.seen[seat] = Date.now();
      if (this.coach.dead && this.game.act(r.state, seat, { a: "top" })) { await this.save(); return this.all(); }
      const out = JSON.stringify({ t: "live", round: r.round, seat, ...this.coach.view() });
      for (const o of this.ctx.getWebSockets()) if (this.seatOf(o) >= 0) try { o.send(out); } catch {}
    }, this.game.tick);
  }

  // 整場在中間站計算的遊戲：人到齊、有真人在線上才走；都離線就停住並存檔，回來再接著
  drive() {
    const live = () => { const r = this.r; return !!r && !!this.game.run && r.seats.every(Boolean) && !r.state.over && this.online().size > 0; };
    if (!live()) { clearInterval(this.clock); this.clock = null; return; }
    if (this.clock) return;
    this.at = this.kept = Date.now();
    this.clock = setInterval(async () => {
      if (!live()) { this.drive(); if (this.r) await this.ctx.storage.put("room", this.r); return; }
      const r = this.r, now = Date.now(), on = this.online(), n = Math.min(40, Math.floor((now - this.at) / this.game.tick));
      this.at = n === 40 ? now : this.at + n * this.game.tick;
      const ai = [], humans = []; // 離線超過 10 秒的人由電腦代打
      r.seats.forEach((s, i) => { if (s.gone) return; if (s.bot) return ai.push(i); humans.push(i); if (!on.has(i) && now - (s.off ?? now) > 10000) ai.push(i); });
      const outs = r.state.out.length; let send;
      try { send = this.game.run(r.state, n, ai, humans, r.lv); }
      catch (e) { console.error("run", r.game, e); this.next(r.round + 1); await this.save(); return this.all(); } // 算不下去就重開一局，不要讓大家卡住
      if (r.state.over || r.state.out.length !== outs) { this.kept = now; await this.save(); return this.all(); }
      if (send) this.beam();
      if (now - this.kept > 5000) { this.kept = now; await this.save(); }
    }, this.game.tick);
  }
  beam(only) {
    const out = JSON.stringify({ t: "live", round: this.r.round, ...this.game.snap(this.r.state) });
    for (const o of only ? [only] : this.ctx.getWebSockets()) if (this.seatOf(o) >= 0) try { o.send(out); } catch {}
  }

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
    delete r.seats[seat].off; this.seen[seat] = Date.now();
    for (const o of this.ctx.getWebSockets()) if (o !== ws && this.seatOf(o) === seat) this.end(o, "moved");
    ws.serializeAttachment({ seat });
    this.all();
  }

  // 每次都送完整狀態（很小），漏接或重連都不會不同步。裝置代碼絕不送出去
  online(gone) { return new Set(this.ctx.getWebSockets().filter(w => w !== gone && w.readyState === 1).map(w => this.seatOf(w))); }
  view(gone) {
    const on = this.online(gone), r = this.r, state = this.game.view ? this.game.view(r.state) : r.state;
    return { t: "room", opt: r.opt, made: r.made, round: r.round, again: r.again, state, seats: r.seats.map((s, i) => s && { name: s.name, on: !!s.bot || on.has(i), gone: s.gone, bot: s.bot }) };
  }
  tell(ws, seat) { try { ws.send(JSON.stringify({ ...this.view(), you: seat })); } catch {} }
  all(gone) {
    const v = this.view(gone);
    for (const ws of this.ctx.getWebSockets()) { const you = this.seatOf(ws); if (ws !== gone && you >= 0) try { ws.send(JSON.stringify({ ...v, you })); } catch {} }
    if (this.game?.snap && this.r.seats.every(Boolean)) this.beam();
    this.bots(); this.train(); this.drive();
  }
  webSocketClose(ws, code) { try { ws.close(code === 1006 || code === 1005 ? 1000 : code); } catch {} return this.lost(ws); }
  webSocketError(ws) { return this.lost(ws); }
  async lost(ws) {
    const seat = this.seatOf(ws);
    if (!this.r || seat < 0) return;
    const s = this.r.seats[seat];
    if (s && !this.online(ws).has(seat)) { s.off = Date.now(); await this.ctx.storage.put("room", this.r); }
    this.all(ws);
  }
}
