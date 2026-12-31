import { GAMES, optOf } from "./games/index.js";
export { Room } from "./room.js";
export { Notify } from "./notify.js";

// 只接受忘憂園網站和這個站自己的網頁
const SITES = ["https://sai61518-ai.github.io"];
const okOrigin = (o, url) => SITES.includes(o) || o === url.origin;

// 同一個來源短時間開太多房、試太多房號就擋下（盡力而為，每台伺服器各自計算）
const hits = new Map();
function tooMany(ip, max) {
  const now = Date.now();
  if (hits.size > 5000) hits.clear();
  const h = hits.get(ip);
  if (!h || now - h.t > 60000) { hits.set(ip, { t: now, n: 1 }); return false; }
  return ++h.n > max;
}

export default {
  async fetch(req, env) {
    const url = new URL(req.url), origin = req.headers.get("Origin") || "";
    const cors = { "Access-Control-Allow-Origin": origin, "Vary": "Origin", "Cache-Control": "no-store" };
    const json = (o, status = 200) => Response.json(o, { status, headers: cors });
    if (!okOrigin(origin, url)) return new Response("forbidden", { status: 403 });
    const ip = req.headers.get("CF-Connecting-IP") || "local";

    // 開房間：POST /api/new/<遊戲>
    let m = url.pathname.match(/^\/api\/new\/([a-z]{1,20})$/);
    if (m && req.method === "POST") {
      if (!Object.hasOwn(GAMES, m[1])) return json({ err: "game" }, 404);
      if (tooMany("n" + ip, 15)) return json({ err: "busy" }, 429);
      for (let i = 0; i < 6; i++) {
        const code = String(100000 + crypto.getRandomValues(new Uint32Array(1))[0] % 900000);
        if (await env.ROOMS.get(env.ROOMS.idFromName(m[1] + ":" + code)).create(m[1], optOf(m[1], url.searchParams.get("opt")))) return json({ code });
      }
      return json({ err: "busy" }, 503);
    }
    // 提醒通知：POST /api/notify/<key|sync|test|status|off>
    m = url.pathname.match(/^\/api\/notify\/(key|sync|test|status|off)$/);
    if (m && req.method === "POST") {
      if (tooMany("p" + ip, 60)) return json({ err: "busy" }, 429);
      const at = name => env.NOTIFY.get(env.NOTIFY.idFromName(name));
      if (m[1] === "key") return json({ key: await at("keys").pub() });
      let b; try { const t = await req.text(); if (t.length > 20000) throw 0; b = JSON.parse(t); } catch { return json({ err: "bad" }, 400); }
      if (typeof b?.id !== "string" || !/^[0-9a-f]{32}$/.test(b.id)) return json({ err: "bad" }, 400);
      const d = at("d:" + b.id);
      if (m[1] === "off") { await d.off(); return json({ ok: true }); }
      const r = m[1] === "sync" ? await d.sync(b.sub, b.list) : m[1] === "test" ? await d.test() : await d.status();
      return r ? json(r) : json({ err: m[1] === "sync" ? "bad" : "none" }, m[1] === "sync" ? 400 : 404);
    }
    // 進房間：/ws/<遊戲>/<房號>
    m = url.pathname.match(/^\/ws\/([a-z]{1,20})\/(\d{6})$/);
    if (m && req.headers.get("Upgrade") === "websocket") {
      if (!Object.hasOwn(GAMES, m[1])) return new Response("game", { status: 404 });
      if (tooMany("w" + ip, 60)) return new Response("busy", { status: 429 });
      return env.ROOMS.get(env.ROOMS.idFromName(m[1] + ":" + m[2])).fetch(req);
    }
    return new Response("not found", { status: 404 });
  },
};
