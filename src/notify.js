import { DurableObject } from "cloudflare:workers";
import { newKeys, signJwt, encrypt, unb64 } from "./push.js";

// 提醒通知。每支手機一個 Notify，只存：推播地址、要提醒的時間、代號（種類＋日期；行程只有時間）。
// 卡片名稱、金額、寵物資料都不會送來，通知上的字由手機自己補上。
const HOSTS = /(^|\.)(push\.apple\.com|fcm\.googleapis\.com|push\.services\.mozilla\.com|notify\.windows\.com)$/;
const MAX = 80, LATE = 24 * 3600 * 1000, RETRY = 5 * 60 * 1000, TRIES = 6, YEAR = 400 * 24 * 3600 * 1000;
const ID = /^(bill-\d{4}-\d\d-\d\d|weight-\d{4}-\d\d|plan-\d{7,9})$/;

function cleanSub(s, env) {
  try {
    const u = new URL(s.endpoint);
    if (!(u.protocol === "https:" && !u.port && HOSTS.test(u.hostname)) && !(env.PUSH_TEST_ORIGIN && u.origin === env.PUSH_TEST_ORIGIN)) return null;
    if (s.endpoint.length > 1000 || unb64(s.keys.p256dh).length !== 65 || unb64(s.keys.auth).length !== 16) return null;
    return { endpoint: u.href, p256dh: s.keys.p256dh, auth: s.keys.auth };
  } catch { return null; }
}
// 手機會連剛過時間的提醒一起送來，由 sync 判斷是不是還沒送出
function cleanList(l, now) {
  if (!Array.isArray(l) || l.length > MAX) return null;
  const m = new Map();
  for (const x of l) {
    if (!x || !Number.isSafeInteger(x.at) || x.at > now + YEAR || !ID.test(x.id)) return null;
    m.set(x.id, { at: x.at, id: x.id });
  }
  return [...m.values()];
}

export class Notify extends DurableObject {
  // 名稱 "keys" 的那一個保管簽章用的鑰匙，第一次用到時自己產生，不會離開這個站
  async keys() {
    return this.ctx.blockConcurrencyWhile(async () => {
      let k = await this.ctx.storage.get("keys");
      if (!k) await this.ctx.storage.put("keys", k = await newKeys());
      return k;
    });
  }
  async pub() { return (await this.keys()).pub; }
  async authFor(aud) {
    const now = Date.now(), k = await this.keys(); this.jwt ??= new Map();
    let j = this.jwt.get(aud);
    if (!j || now - j.t > 6 * 3600 * 1000) this.jwt.set(aud, j = { t: now, v: await signJwt(k, aud, now) });
    return `vapid t=${j.v}, k=${k.pub}`;
  }

  // 以下是每支手機自己的
  async sync(sub, list) {
    const now = Date.now(), s = cleanSub(sub, this.env), l = cleanList(list, now);
    if (!s || !l) return null;
    const old = await this.ctx.storage.get("d");
    // 以手機剛算好的為準。時間已過的只留原本就在排隊、還沒送成功的，避免漏送或重送
    const wait = new Map((old?.list ?? []).map(x => [x.id, x]));
    const next = l.map(x => wait.get(x.id)?.at === x.at ? wait.get(x.id) : x).filter(x => x.at > now || wait.get(x.id) === x);
    if (wait.has("test")) next.push(wait.get("test"));
    await this.put({ sub: s, list: next, last: old?.last ?? null });
    return { ok: true, last: old?.last ?? null };
  }
  async test() {
    const d = await this.ctx.storage.get("d");
    if (!d) return null;
    d.list = d.list.filter(x => x.id !== "test"); d.list.push({ at: Date.now() + 10000, id: "test" });
    d.last = null;
    await this.put(d);
    return { ok: true };
  }
  async status() { const d = await this.ctx.storage.get("d"); return d ? { ok: true, last: d.last } : null; }
  async off() { await this.ctx.storage.deleteAlarm(); await this.ctx.storage.deleteAll(); }
  async put(d) {
    if (!d.list.length) return this.off();
    await this.ctx.storage.put("d", d);
    await this.ctx.storage.setAlarm(Math.min(...d.list.map(x => x.again ?? x.at)));
  }

  async alarm() {
    const start = await this.ctx.storage.get("d");
    if (!start) return;
    const now = Date.now(), done = new Map();
    for (const x of start.list) {
      if ((x.again ?? x.at) > now) continue;
      if (now - x.at > LATE) { done.set(x.id, { drop: true }); continue; }
      const r = await this.send(start.sub, x.id);
      done.set(x.id, r);
      if (r.gone) break;
    }
    // 傳送途中手機可能剛好更新了清單，所以重讀一次再改
    const d = await this.ctx.storage.get("d");
    if (!d) return;
    if ([...done.values()].some(r => r.gone) && d.sub.endpoint === start.sub.endpoint) return this.off();
    d.list = d.list.flatMap(x => {
      const r = done.get(x.id);
      if (!r || !start.list.some(y => y.id === x.id && y.at === x.at)) return [x];
      const n = (x.n ?? 0) + 1;
      return r.retry && n < TRIES ? [{ ...x, n, again: Date.now() + RETRY }] : [];
    });
    for (const [id, r] of done) if (!r.drop) d.last = { id, at: now, code: r.code, why: r.why };
    await this.put(d);
  }
  async send(sub, id) {
    try {
      const aud = new URL(sub.endpoint).origin;
      const auth = await this.env.NOTIFY.get(this.env.NOTIFY.idFromName("keys")).authFor(aud);
      const res = await fetch(sub.endpoint, {
        method: "POST", redirect: "manual", signal: AbortSignal.timeout(15000),
        headers: { TTL: "86400", Urgency: "high", "Content-Encoding": "aes128gcm", "Content-Type": "application/octet-stream", Authorization: auth },
        body: await encrypt(sub, JSON.stringify({ id })),
      });
      const why = res.ok ? "" : (await res.text()).slice(0, 200);
      return { code: res.status, why, gone: res.status === 404 || res.status === 410, retry: res.status === 429 || res.status >= 500 };
    } catch (e) { return { code: 0, why: String(e).slice(0, 200), retry: true }; }
  }
}
