// 標準網頁推播（Web Push）：身分簽章 RFC 8292、內容加密 RFC 8291。只用內建的 crypto，不靠外部套件
const te = new TextEncoder(), P256 = { name: "ECDH", namedCurve: "P-256" }, SIGN = { name: "ECDSA", namedCurve: "P-256" };
export const b64 = b => btoa(String.fromCharCode(...new Uint8Array(b))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
export const unb64 = s => Uint8Array.from(atob(s.replace(/-/g, "+").replace(/_/g, "/")), c => c.charCodeAt(0));
const cat = (...a) => { const o = new Uint8Array(a.reduce((n, x) => n + x.length, 0)); let i = 0; for (const x of a) { o.set(x, i); i += x.length; } return o; };

export async function newKeys() {
  const k = await crypto.subtle.generateKey(SIGN, true, ["sign", "verify"]);
  return { pub: b64(await crypto.subtle.exportKey("raw", k.publicKey)), jwk: await crypto.subtle.exportKey("jwk", k.privateKey) };
}
// 推播服務用這個確認是同一個站發的；aud＝推播服務的網址，最長 24 小時，這裡用 12 小時
export async function signJwt(keys, aud, now) {
  const head = b64(te.encode(JSON.stringify({ typ: "JWT", alg: "ES256" })));
  const body = b64(te.encode(JSON.stringify({ aud, exp: Math.floor(now / 1000) + 12 * 3600, sub: "mailto:noreply@example.com" })));
  const key = await crypto.subtle.importKey("jwk", keys.jwk, SIGN, false, ["sign"]);
  return `${head}.${body}.${b64(await crypto.subtle.sign({ name: "ECDSA", hash: "SHA-256" }, key, te.encode(head + "." + body)))}`;
}
async function hkdf(salt, ikm, info, len) {
  const k = await crypto.subtle.importKey("raw", ikm, "HKDF", false, ["deriveBits"]);
  return new Uint8Array(await crypto.subtle.deriveBits({ name: "HKDF", hash: "SHA-256", salt, info }, k, len * 8));
}
export async function encrypt(sub, text) {
  const ua = unb64(sub.p256dh), auth = unb64(sub.auth), salt = crypto.getRandomValues(new Uint8Array(16));
  const me = await crypto.subtle.generateKey(P256, true, ["deriveBits"]), pub = new Uint8Array(await crypto.subtle.exportKey("raw", me.publicKey));
  const shared = new Uint8Array(await crypto.subtle.deriveBits({ name: "ECDH", public: await crypto.subtle.importKey("raw", ua, P256, false, []) }, me.privateKey, 256));
  const ikm = await hkdf(auth, shared, cat(te.encode("WebPush: info\0"), ua, pub), 32);
  const key = await crypto.subtle.importKey("raw", await hkdf(salt, ikm, te.encode("Content-Encoding: aes128gcm\0"), 16), "AES-GCM", false, ["encrypt"]);
  const iv = await hkdf(salt, ikm, te.encode("Content-Encoding: nonce\0"), 12);
  const data = new Uint8Array(await crypto.subtle.encrypt({ name: "AES-GCM", iv }, key, cat(te.encode(text), new Uint8Array([2]))));
  return cat(salt, new Uint8Array([0, 0, 16, 0, pub.length]), pub, data);
}
