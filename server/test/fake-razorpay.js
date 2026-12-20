"use strict";
/* A small stand-in for the Razorpay API, for local tests only. It checks Basic auth, keeps orders, payments and
   refunds in memory, honours X-Refund-Idempotency, and can send signed webhooks. Helper routes start with /__. */
const http = require("http");
const crypto = require("crypto");

function start(port, opts) {
  const keys = opts.keys; // { keyId: keySecret }
  const S = { orders: {}, pays: {}, refunds: {}, idem: {}, refundMode: "pending", failNextOrder: false, calls: [] };
  const rid = (p) => p + "_" + crypto.randomBytes(7).toString("hex").slice(0, 14);
  const now = () => Math.floor(Date.now() / 1000);
  const hmac = (k, m) => crypto.createHmac("sha256", k).update(m).digest("hex");
  function authKey(h) {
    const m = /^Basic (.+)$/.exec(h || "");
    if (!m) return null;
    const [id, sec] = Buffer.from(m[1], "base64").toString().split(":");
    return keys[id] && keys[id] === sec ? id : null;
  }
  const err = (res, code, d) => { res.writeHead(code, { "Content-Type": "application/json" }); res.end(JSON.stringify({ error: { code: "BAD_REQUEST_ERROR", description: d } })); };
  const ok = (res, o) => { res.writeHead(200, { "Content-Type": "application/json" }); res.end(JSON.stringify(o)); };
  function payment(order, status, amount, keyId) {
    const amt = amount == null ? order.amount : amount;
    const fee = Math.round(amt * 0.02), tax = Math.round(fee * 0.18);
    const p = {
      id: rid("pay"), entity: "payment", amount: amt, currency: order.currency, status, order_id: order.id, method: "upi",
      captured: status === "captured", amount_refunded: 0, fee: status === "captured" ? fee + tax : null, tax: status === "captured" ? tax : null,
      error_description: status === "failed" ? "Payment was declined by the bank." : null, created_at: now(), _key: keyId,
    };
    S.pays[p.id] = p;
    return p;
  }
  const pub = (p) => { const o = Object.assign({}, p); delete o._key; return o; };
  async function hook(url, secret, event, entityKey, entity, eventId, badSig) {
    const body = JSON.stringify({ entity: "event", account_id: "acc_test", event, contains: [entityKey], payload: { [entityKey]: { entity: pub(entity) } }, created_at: now() });
    const r = await fetch(url, { method: "POST", headers: { "Content-Type": "application/json", "X-Razorpay-Signature": badSig ? "0".repeat(64) : hmac(secret, body), "x-razorpay-event-id": eventId || rid("evt") }, body });
    return { status: r.status, body: await r.json().catch(() => ({})) };
  }
  const srv = http.createServer((req, res) => {
    let b = "";
    req.on("data", (c) => (b += c));
    req.on("end", async () => {
      const url = new URL(req.url, "http://x");
      const P = url.pathname.replace(/^\/v1/, "");
      let J = {};
      try { J = b ? JSON.parse(b) : {}; } catch {}
      res.setHeader("Access-Control-Allow-Origin", "*");
      res.setHeader("Access-Control-Allow-Headers", "Content-Type");
      if (req.method === "OPTIONS") { res.writeHead(204); return res.end(); }
      try {
        /* ---- test helpers ---- */
        if (P === "/__pay") {
          const o = S.orders[J.order];
          if (!o) return err(res, 404, "no order");
          const p = payment(o, J.outcome || "captured", J.amount, o._key);
          if (p.status === "captured") o.status = "paid"; else o.status = "attempted";
          return ok(res, { payment: pub(p), razorpay_payment_id: p.id, razorpay_order_id: o.id, razorpay_signature: hmac(keys[o._key], o.id + "|" + p.id) });
        }
        if (P === "/__webhook") {
          const ent = J.refund ? S.refunds[J.refund] : S.pays[J.payment];
          return ok(res, await hook(J.url, J.secret, J.event, J.refund ? "refund" : "payment", ent || J.entity, J.eventId, J.badSig));
        }
        if (P === "/__refund_outside") {
          const p = S.pays[J.payment];
          const r = { id: rid("rfnd"), entity: "refund", amount: J.amount, currency: p.currency, payment_id: p.id, notes: {}, receipt: null, status: "processed", created_at: now() };
          S.refunds[r.id] = r; p.amount_refunded += J.amount;
          return ok(res, r);
        }
        if (P === "/__set") { Object.assign(S, J); return ok(res, { ok: true }); }
        if (P === "/__state") return ok(res, { orders: Object.keys(S.orders).length, pays: Object.keys(S.pays).length, refunds: Object.values(S.refunds), calls: S.calls });
        /* ---- API ---- */
        const key = authKey(req.headers.authorization);
        if (!key) { res.writeHead(401, { "Content-Type": "application/json" }); return res.end(JSON.stringify({ error: { code: "BAD_REQUEST_ERROR", description: "Authentication failed" } })); }
        S.calls.push(req.method + " " + P);
        let m;
        if (req.method === "POST" && P === "/orders") {
          if (S.failNextOrder) { S.failNextOrder = false; return err(res, 500, "Server error"); }
          if (!Number.isInteger(J.amount) || J.amount < 100) return err(res, 400, "Order amount less than minimum amount allowed");
          const o = { id: rid("order"), entity: "order", amount: J.amount, currency: J.currency, receipt: J.receipt, notes: J.notes, status: "created", created_at: now(), _key: key };
          S.orders[o.id] = o;
          return ok(res, pub(o));
        }
        if (req.method === "GET" && (m = /^\/payments\/([^/]+)$/.exec(P))) {
          const p = S.pays[m[1]];
          return p && p._key === key ? ok(res, pub(p)) : err(res, 404, "The id provided does not exist");
        }
        if (req.method === "GET" && (m = /^\/orders\/([^/]+)\/payments$/.exec(P))) {
          const items = Object.values(S.pays).filter((p) => p.order_id === m[1] && p._key === key).map(pub);
          return ok(res, { entity: "collection", count: items.length, items });
        }
        if (req.method === "POST" && (m = /^\/payments\/([^/]+)\/capture$/.exec(P))) {
          const p = S.pays[m[1]];
          if (!p || p.status !== "authorized") return err(res, 400, "This payment has already been captured");
          if (J.amount !== p.amount || J.currency !== p.currency) return err(res, 400, "Capture amount must be equal to the amount authorized");
          const fee = Math.round(p.amount * 0.02), tax = Math.round(fee * 0.18);
          Object.assign(p, { status: "captured", captured: true, fee: fee + tax, tax });
          S.orders[p.order_id].status = "paid";
          return ok(res, pub(p));
        }
        if (req.method === "POST" && (m = /^\/payments\/([^/]+)\/refund$/.exec(P))) {
          const ik = req.headers["x-refund-idempotency"];
          if (!ik || ik.length < 10) return err(res, 400, "idempotency key missing");
          if (S.idem[ik]) return ok(res, S.refunds[S.idem[ik]]);
          const p = S.pays[m[1]];
          if (!p || p.status !== "captured" && p.status !== "refunded") return err(res, 400, "Payment not captured");
          const amt = J.amount == null ? p.amount - p.amount_refunded : J.amount;
          if (amt > p.amount - p.amount_refunded) return err(res, 400, "The refund amount provided is greater than amount captured");
          const r = { id: rid("rfnd"), entity: "refund", amount: amt, currency: p.currency, payment_id: p.id, notes: J.notes || {}, receipt: J.receipt, status: S.refundMode, speed_requested: J.speed, created_at: now() };
          S.refunds[r.id] = r; S.idem[ik] = r.id; p.amount_refunded += amt;
          if (p.amount_refunded >= p.amount) p.status = "refunded";
          return ok(res, r);
        }
        return err(res, 404, "not found");
      } catch (e) { err(res, 500, String(e)); }
    });
  });
  return new Promise((ok) => srv.listen(port, "127.0.0.1", () => ok({ srv, S })));
}
module.exports = start;
