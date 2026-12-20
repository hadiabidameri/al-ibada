"use strict";
/* Runs the payment server locally, the same code as the Cloud Function, against the Firebase emulator and the
   fake Razorpay. For tests only. Usage: node local-server.js  (env: PORT, RZP_PORT, ORIGINS) */
const http = require("http");
const path = require("path");
const fn = path.join(__dirname, "..", "functions");
process.env.FIRESTORE_EMULATOR_HOST = process.env.FIRESTORE_EMULATOR_HOST || "127.0.0.1:8080";
process.env.FIREBASE_AUTH_EMULATOR_HOST = process.env.FIREBASE_AUTH_EMULATOR_HOST || "127.0.0.1:9099";
const freq = require("module").createRequire(fn + "/index.js"); // use the functions folder's own packages
const { initializeApp } = freq("firebase-admin/app");
const { getFirestore, FieldValue } = freq("firebase-admin/firestore");
const { getAuth } = freq("firebase-admin/auth");
const makeRelief = require(fn + "/relief-core");
const razorpay = require(fn + "/razorpay");
const fake = require("./fake-razorpay");

const KEYS = {
  live: { keyId: "rzp_live_LOCALTEST01", keySecret: "live_secret_local_0123456789" },
  test: { keyId: "rzp_test_LOCALTEST01", keySecret: "test_secret_local_0123456789" },
};
const WEBHOOK_SECRET = "whsec_local_0123456789";

async function start(o) {
  o = o || {};
  const port = o.port || 8790, rport = o.rport || 8791;
  process.env.RAZORPAY_API_BASE = "http://127.0.0.1:" + rport + "/v1";
  const R = await fake(rport, { keys: { [KEYS.live.keyId]: KEYS.live.keySecret, [KEYS.test.keyId]: KEYS.test.keySecret } });
  try { initializeApp({ projectId: "al-ibada" }); } catch {}
  const cur = { mode: o.mode || "live" };
  const secrets = () => Object.assign({ webhookSecret: WEBHOOK_SECRET }, KEYS[cur.mode] || {});
  const base = { db: getFirestore(), FieldValue, verifyToken: (t) => getAuth().verifyIdToken(t), secrets, provider: razorpay, origins: o.origins || ["http://127.0.0.1:8765", "https://hadiabidameri.github.io"], log: o.log || { error() {}, warn() {}, info() {} } };
  const api = makeRelief(Object.assign({ syncMs: o.syncMs == null ? 0 : o.syncMs, rateMax: 500 }, base));
  const api2 = makeRelief(Object.assign({ syncMs: 0, rateMax: 3 }, base)); // tight rate limit, mounted at /r2
  const srv = http.createServer((q, s) => {
    const chunks = [];
    q.on("data", (c) => chunks.push(c));
    q.on("end", () => {
      const u = new URL(q.url, "http://x");
      const rawBody = Buffer.concat(chunks);
      let body = {};
      if (/json/.test(q.headers["content-type"] || "")) { try { body = JSON.parse(rawBody.toString() || "{}"); } catch { body = undefined; } }
      let A = api, p = u.pathname;
      if (p.startsWith("/r2/")) { A = api2; p = p.slice(3); }
      const req = { method: q.method, path: p, query: Object.fromEntries(u.searchParams), headers: q.headers, rawBody, body, ip: q.socket.remoteAddress };
      const H = {};
      const res = { statusCode: 200, status(n) { this.statusCode = n; return this; }, set(k, v) { H[k] = v; return this; }, send(x) { s.writeHead(this.statusCode, H); s.end(x); return this; } };
      A.handle(req, res);
    });
  });
  await new Promise((ok) => srv.listen(port, "127.0.0.1", ok));
  return { srv, R, cur, KEYS, WEBHOOK_SECRET, url: "http://127.0.0.1:" + port, rurl: "http://127.0.0.1:" + rport, close() { srv.close(); R.srv.close(); } };
}
start.freq = freq;
module.exports = start;
if (require.main === module) start({ port: +process.env.PORT || 8790, rport: +process.env.RZP_PORT || 8791, syncMs: 3000 }).then((x) => console.log("relief server on", x.url, "fake razorpay on", x.rurl));
