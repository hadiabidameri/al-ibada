"use strict";
/* Al Ihsan Relief payment server: the only code that can create or change a donation record.
   - The app never marks a payment as paid. Only a verified provider signature plus the provider's own payment
     record (fetched here) or a signed webhook can do that.
   - Every request is checked again here (currency, amount limits, project open, donations open).
   - Each donation has a unique reference; retries with the same idempotency key return the same order.
   - Webhooks are verified on the raw body, de-duplicated by event id, and every handler is safe to run twice.
   - Money is in minor units (paise, cents). No card or bank details are ever received or stored. */
const crypto = require("crypto");

const PAID = ["succeeded", "part_refunded", "refunded"];
const ACT = ["legal", "permits", "provider", "server"];
const REF_RE = /^AIR-\d{8}-[A-Z0-9]{8}$/;
const B32 = "ABCDEFGHJKMNPQRSTVWXYZ23456789";

const sha = (s) => crypto.createHash("sha256").update(s).digest("hex");
const hmac = (key, msg) => crypto.createHmac("sha256", key).update(msg).digest("hex");
function same(a, b) {
  a = Buffer.from(String(a || ""));
  b = Buffer.from(String(b || ""));
  return a.length > 0 && a.length === b.length && crypto.timingSafeEqual(a, b);
}
const rand = (n) => Array.from(crypto.randomBytes(n), (x) => B32[x % B32.length]).join("");
const token = () => crypto.randomBytes(24).toString("base64url");
const iso = (d) => (d ? new Date(d) : new Date()).toISOString();
const clean = (s, n) => String(s == null ? "" : s).replace(/[\u0000-\u001f\u007f]/g, " ").replace(/\s+/g, " ").trim().slice(0, n);
function digits(cur) {
  try { return new Intl.NumberFormat("en", { style: "currency", currency: cur }).resolvedOptions().maximumFractionDigits; } catch { return 2; }
}
const minor = (v, cur) => Math.round((+v || 0) * Math.pow(10, digits(cur)));
function money(m, cur) {
  const d = digits(cur);
  try { return new Intl.NumberFormat("en-IN", { style: "currency", currency: cur }).format(m / Math.pow(10, d)); } catch { return (m / Math.pow(10, d)).toFixed(d) + " " + cur; }
}
const isTestKey = (k) => /^rzp_test_/.test(String(k || ""));
function isLive(c) {
  // the security rules also require an https server address before "live" can be saved
  return !!(c && c.mode === "live" && c.provider === "razorpay" && ACT.every((k) => c.act && c.act[k] && c.act[k].ok === true));
}
const fail = (http, code, msg) => Object.assign(new Error(code), { http, code, msg });
const days = (n) => new Date(Date.now() + n * 864e5);

function makeRelief(deps) {
  const { db, FieldValue, verifyToken, secrets, provider } = deps;
  const log = deps.log || console;
  const origins = (deps.origins || []).map((s) => s.replace(/\/+$/, ""));
  const syncMs = deps.syncMs == null ? 15000 : deps.syncMs;
  const rateMax = deps.rateMax || 20;
  const S = () => secrets() || {};
  const rzp = () => provider(S().keyId, S().keySecret);
  const D_ = (ref) => db.doc("relief_donations/" + ref);
  const hist = (s, via) => FieldValue.arrayUnion({ s, at: iso(), via });

  /* ---------- helpers ---------- */
  async function who(req) {
    const h = String(req.headers.authorization || "");
    if (!/^Bearer \S+$/.test(h)) return null;
    try { const t = await verifyToken(h.slice(7)); return { uid: t.uid, name: clean(t.name || t.email || "", 80) }; } catch { return null; }
  }
  async function isManager(uid) {
    if (!uid) return false;
    const r = await db.doc("relief_roles/" + uid).get();
    return r.exists && r.data().active === true;
  }
  async function getCfg() {
    const c = await db.doc("relief_cfg/main").get();
    return c.exists ? c.data() : {};
  }
  function body(req) {
    const raw = req.rawBody;
    if (raw && raw.length > 8192) throw fail(413, "BODY", "That request is too large.");
    const b = req.body;
    if (b && typeof b === "object" && !Buffer.isBuffer(b)) return b;
    try { return JSON.parse(raw ? raw.toString("utf8") : "{}") || {}; } catch { throw fail(400, "BODY", "That request could not be read."); }
  }
  async function rate(req, user) {
    // the last X-Forwarded-For entry is the address Google's front end saw (earlier entries can be typed by anyone)
    const ip = String(req.headers["x-forwarded-for"] || req.ip || "").split(",").pop().trim();
    const win = Math.floor(Date.now() / 6e5);
    const ref = db.doc("relief_rate/" + sha((user ? "u:" + user.uid : "ip:" + ip) + "|" + win));
    const n = await db.runTransaction(async (t) => {
      const s = await t.get(ref);
      const n = (s.exists ? s.data().n : 0) + 1;
      t.set(ref, { n, exp: days(1) });
      return n;
    });
    if (n > rateMax) throw fail(429, "SLOW_DOWN", "Too many attempts. Please wait a few minutes and try again.");
  }
  async function refOf(kind, id) {
    if (!id) return "";
    const s = await db.doc("relief_index/" + kind + "_" + id).get();
    return s.exists ? s.data().ref : "";
  }
  function audit(t, act, ref, sum, before, after) {
    t.set(db.collection("relief_audit").doc("srv" + Date.now().toString(36) + rand(6).toLowerCase()), {
      act, ref: String(ref), sum: String(sum).slice(0, 300), by: "server", byName: "Payment server",
      before: before == null ? "" : JSON.stringify(before), after: after == null ? "" : JSON.stringify(after),
      at: FieldValue.serverTimestamp(),
    });
  }
  function issue(t, id, exists, o) {
    if (exists) return;
    t.set(db.doc("relief_issues/" + id), Object.assign({ at: iso(), resolved: false }, o));
  }
  async function load(ref, k, user) {
    ref = String(ref || "");
    if (!REF_RE.test(ref)) throw fail(404, "NOT_FOUND", "No contribution with that reference.");
    const s = await D_(ref).get();
    if (!s.exists) throw fail(404, "NOT_FOUND", "No contribution with that reference.");
    const D = s.data();
    const okK = k && D.keyHash && same(sha(String(k)), D.keyHash);
    const okU = user && D.uid && user.uid === D.uid;
    if (!okK && !okU) throw fail(403, "FORBIDDEN", "You can only see your own contributions.");
    return D;
  }
  const view = (D) => ({
    ref: D.ref, status: D.status, amt: D.amt, cur: D.cur, project: D.project || "", ptitle: D.ptitle || "",
    name: D.name || "", anon: !!D.anon, msg: D.msg || "", created: D.created, paidAt: D.paidAt || null,
    receipt: D.receipt || null, refunded: D.refunded || 0, refunds: (D.refunds || []).map((r) => ({ amt: r.amt, at: r.at })),
    provider: D.provider, pay: PAID.includes(D.status) ? D.pay : null, test: !!D.test,
  });

  /* ---------- payment state changes (all idempotent) ---------- */
  async function markPaid(p, via) {
    const ref = await refOf("o", p.order_id);
    if (!ref) {
      await db.runTransaction(async (t) => {
        const i = await t.get(db.doc("relief_issues/pay_" + p.id));
        issue(t, "pay_" + p.id, i.exists, { type: "Unknown payment", ref: "", text: "Payment " + p.id + " (order " + p.order_id + ") does not match any donation." });
      });
      return { ref: "", outcome: "unknown" };
    }
    const yr = new Date().getUTCFullYear();
    return db.runTransaction(async (t) => {
      const dref = D_(ref);
      const s = await t.get(dref);
      const D = s.data();
      const cref = db.doc("relief_counters/" + (D.test ? "test_" : "r_") + yr);
      const iref = db.doc("relief_issues/pay_" + p.id);
      const [c, i] = await t.getAll(cref, iref);
      if (p.amount !== D.amt || String(p.currency) !== D.cur) {
        issue(t, "pay_" + p.id, i.exists, { type: "Amount does not match", ref, text: "Payment " + p.id + " was " + money(p.amount, p.currency) + " but the donation was " + money(D.amt, D.cur) + ". It was not counted. Check it with the payment provider and refund if needed." });
        if (!PAID.includes(D.status) && D.status !== "pending") t.update(dref, { status: "pending", updated: iso(), hist: hist("pending", via) });
        return { ref, outcome: "mismatch" };
      }
      if (PAID.includes(D.status)) {
        if (D.pay === p.id) return { ref, outcome: "already" };
        issue(t, "pay_" + p.id, i.exists, { type: "Second payment", ref, text: "A second payment " + p.id + " of " + money(p.amount, p.currency) + " was captured for this donation. Refund it with the payment provider." });
        return { ref, outcome: "second" };
      }
      const n = (c.exists ? c.data().n : 0) + 1;
      const receipt = (D.test ? "TEST-" : "AIR-R-") + yr + "-" + String(n).padStart(6, "0");
      const paidAt = iso(Number.isFinite(p.created_at) ? p.created_at * 1000 : undefined);
      const fee = Number.isInteger(p.fee) ? p.fee : 0;
      t.set(cref, { n });
      t.update(dref, { status: "succeeded", pay: p.id, paidAt, fee, tax: Number.isInteger(p.tax) ? p.tax : 0, receipt, updated: iso(), hist: hist("succeeded", via) });
      t.set(db.doc("relief_index/p_" + p.id), { ref });
      if (!D.test) t.set(db.doc("relief_supporters/" + ref), { name: D.anon ? "" : D.name || "", anon: !!D.anon || !D.name, project: D.project || "", ptitle: D.ptitle || "", d: paidAt.slice(0, 10), show: true });
      audit(t, "donation.paid", ref, (D.test ? "Test payment" : "Payment") + " confirmed by Razorpay: " + money(D.amt, D.cur) + ", receipt " + receipt, { status: D.status }, { status: "succeeded", receipt, pay: p.id, fee, via });
      return { ref, outcome: "paid", receipt };
    });
  }
  async function markFailed(p, via) {
    const ref = await refOf("o", p && p.order_id);
    if (!ref) return { ref: "", outcome: "unknown" };
    return db.runTransaction(async (t) => {
      const s = await t.get(D_(ref));
      const D = s.data();
      if (!["created", "pending", "failed"].includes(D.status)) return { ref, outcome: "ignored" };
      t.update(D_(ref), { status: "failed", lastPay: p.id, error: clean(p.error_description || "The payment was not completed.", 200), updated: iso(), hist: hist("failed", via) });
      return { ref, outcome: "failed" };
    });
  }
  async function markRefund(r, via) {
    let ref = await refOf("p", r.payment_id);
    if (!ref && r.notes && REF_RE.test(r.notes.ref || "")) ref = r.notes.ref;
    if (!ref) return { ref: "", outcome: "unknown" };
    return db.runTransaction(async (t) => {
      const s = await t.get(D_(ref));
      const D = s.data();
      if (D.pay !== r.payment_id) return { ref, outcome: "ignored" };
      if ((D.refunds || []).some((x) => x.id === r.id)) return { ref, outcome: "already" };
      const refunded = (D.refunded || 0) + r.amount;
      const status = refunded >= D.amt ? "refunded" : "part_refunded";
      const rq = r.notes && r.notes.rq;
      const rfq = (D.rfq || []).map((q) => (q.rf === r.id || (rq && q.id === rq) ? Object.assign({}, q, { st: "processed", rf: r.id }) : q));
      const known = rfq.some((q) => q.rf === r.id);
      t.update(D_(ref), { refunds: FieldValue.arrayUnion({ id: r.id, amt: r.amount, at: iso() }), refunded, status, rfq, updated: iso(), hist: hist(status, via) });
      if (status === "refunded" && !D.test) t.set(db.doc("relief_supporters/" + ref), { show: false }, { merge: true });
      audit(t, "refund.processed", ref, "Refund of " + money(r.amount, D.cur) + " confirmed by Razorpay" + (known ? "" : " (made outside the app)"), { status: D.status, refunded: D.refunded || 0 }, { status, refunded, refund: r.id, via });
      return { ref, outcome: status };
    });
  }
  async function refundFailed(r, via) {
    const ref = (await refOf("p", r.payment_id)) || (r.notes && REF_RE.test(r.notes.ref || "") ? r.notes.ref : "");
    if (!ref) return { ref: "", outcome: "unknown" };
    return db.runTransaction(async (t) => {
      const s = await t.get(D_(ref));
      const i = await t.get(db.doc("relief_issues/rf_" + r.id));
      const D = s.data();
      const rq = r.notes && r.notes.rq;
      t.update(D_(ref), { rfq: (D.rfq || []).map((q) => (q.rf === r.id || (rq && q.id === rq) ? Object.assign({}, q, { st: "failed", rf: r.id }) : q)), updated: iso() });
      issue(t, "rf_" + r.id, i.exists, { type: "Refund failed", ref, text: "Refund " + r.id + " of " + money(r.amount, D.cur) + " failed at Razorpay. Check it in the Razorpay dashboard." });
      audit(t, "refund.failed", ref, "Refund of " + money(r.amount, D.cur) + " failed at Razorpay", null, { refund: r.id, via });
      return { ref, outcome: "refund_failed" };
    });
  }
  /* a payment seen anywhere (verify, webhook, sync): capture it if needed, then record the outcome */
  async function settle(p, via) {
    if (!p || !p.id || !p.order_id) return { outcome: "none" };
    if (p.status === "authorized") {
      const ref = await refOf("o", p.order_id);
      const D = ref ? (await D_(ref).get()).data() : null;
      if (D && !PAID.includes(D.status) && p.amount === D.amt && p.currency === D.cur) {
        try { p = await rzp().capture(p.id, p.amount, p.currency); } catch (e) { log.warn("relief capture", p.id, e.message); p = await rzp().fetchPayment(p.id); }
      }
    }
    if (p.status === "captured" || (p.captured === true && p.status === "refunded")) return markPaid(p, via);
    if (p.status === "failed") return markFailed(p, via);
    if (p.status === "authorized") {
      const ref = await refOf("o", p.order_id);
      if (ref) await db.runTransaction(async (t) => {
        const D = (await t.get(D_(ref))).data();
        if (["created", "failed"].includes(D.status)) t.update(D_(ref), { status: "pending", updated: iso(), hist: hist("pending", via) });
      });
      return { ref, outcome: "pending" };
    }
    return { outcome: "none" };
  }

  /* ---------- routes ---------- */
  async function health() {
    const s = S();
    const cfg = await getCfg();
    return { ok: true, keys: s.keyId && s.keySecret ? (isTestKey(s.keyId) ? "test" : "live") : "missing", webhook: !!s.webhookSecret, open: isLive(cfg) && !isTestKey(s.keyId) };
  }

  async function checkout(req) {
    const s = S();
    if (!s.keyId || !s.keySecret) throw fail(503, "CLOSED", "Donations are not open yet.");
    const test = isTestKey(s.keyId);
    const b = body(req);
    const user = await who(req);
    const cfg = await getCfg();
    if (test) { if (!user || !(await isManager(user.uid))) throw fail(403, "CLOSED", "Donations are not open yet."); }
    else if (!isLive(cfg)) throw fail(403, "CLOSED", "Donations are not open yet.");
    await rate(req, user);
    const cur = String(b.cur || "").toUpperCase();
    const curs = Array.isArray(cfg.curs) && cfg.curs.length ? cfg.curs : ["INR"];
    if (!curs.includes(cur)) throw fail(400, "CURRENCY", "This currency is not accepted.");
    const amt = b.amt;
    const lo = Math.max(minor((cfg.min || {})[cur] || 0, cur), digits(cur) >= 2 ? 100 : 1);
    const hi = minor((cfg.max || {})[cur] || 0, cur) || 5e8;
    if (!Number.isInteger(amt) || amt < 1) throw fail(400, "AMOUNT", "Enter a valid amount.");
    if (amt < lo) throw fail(400, "AMOUNT", "The smallest contribution is " + money(lo, cur) + ".");
    if (amt > hi) throw fail(400, "AMOUNT", "The largest single contribution is " + money(hi, cur) + ". Please contact the team for larger gifts.");
    const project = clean(b.project, 100);
    let ptitle = "";
    if (project) {
      if (!/^[A-Za-z0-9_-]+$/.test(project)) throw fail(400, "PROJECT", "Unknown project.");
      const ps = await db.doc("relief_projects/" + project).get();
      const P = ps.exists ? ps.data() : null;
      if (!(P && P.pub && P.status === "active" && P.accepting)) throw fail(409, "PROJECT_CLOSED", "This project is not accepting contributions right now.");
      ptitle = clean(P.title, 120);
    } else if (cfg.general === false) throw fail(409, "PROJECT_REQUIRED", "Please choose a project.");
    const anon = b.anon !== false;
    const name = anon ? "" : clean(b.name, 80);
    if (!anon && !name) throw fail(400, "NAME", "Type the name to show, or choose to stay anonymous.");
    const msg = clean(b.msg, 300);
    const idem = String(b.idem || "");
    if (!/^[A-Za-z0-9_-]{8,80}$/.test(idem)) throw fail(400, "IDEM", "Please reload the page and try again.");
    const iref = db.doc("relief_idem/" + sha((user ? user.uid : "guest") + "|" + idem));
    const fp = sha(JSON.stringify([amt, cur, project, anon, name, msg, !!test]));

    const got = await db.runTransaction(async (t) => {
      const i = await t.get(iref);
      if (i.exists) {
        const I = i.data();
        if (I.fp !== fp) throw fail(409, "CHANGED", "This contribution changed after it was started. Go back, check the details and try again.");
        const D = (await t.get(D_(I.ref))).data() || {};
        if (D.order && D.status !== "cancelled") return { ref: I.ref, k: I.k, D };
        if (D.status === "created" && Date.now() - Date.parse(D.created) < 60e3) throw fail(409, "BUSY", "This contribution is still being started. Please wait a moment.");
      }
      const ref = "AIR-" + iso().slice(0, 10).replace(/-/g, "") + "-" + rand(8);
      const k = token();
      const D = {
        ref, uid: user ? user.uid : null, amt, cur, project, ptitle, name, anon, msg, status: "created", provider: "razorpay",
        order: null, pay: null, keyHash: sha(k), created: iso(), updated: iso(), fee: 0, refunded: 0, refunds: [], rfq: [],
        hist: [{ s: "created", at: iso(), via: "checkout" }],
      };
      if (test) D.test = true;
      t.create(D_(ref), D);
      t.set(iref, { ref, k, fp, at: iso(), exp: days(30) });
      return { ref, k, D, fresh: true };
    });
    const { ref, k, D } = got;
    if (got.fresh) {
      try {
        const o = await rzp().createOrder({ amount: amt, currency: cur, receipt: ref, notes: { ref, project: project || "general" } });
        if (!o || !o.id || o.amount !== amt || o.currency !== cur) throw new Error("ORDER_MISMATCH");
        const w = db.batch();
        w.update(D_(ref), { order: o.id, updated: iso() });
        w.set(db.doc("relief_index/o_" + o.id), { ref });
        await w.commit();
        D.order = o.id;
      } catch (e) {
        log.error("relief order", ref, e.message);
        await D_(ref).update({ status: "cancelled", error: "The payment order could not be created.", updated: iso(), hist: hist("cancelled", "checkout") });
        throw fail(502, "PROVIDER", "The secure payment could not be started. Nothing was charged. Please try again later.");
      }
    }
    if (PAID.includes(D.status)) return { ref, k, state: "paid" };
    return {
      ref, k, state: "open", provider: "razorpay", key: s.keyId, order: D.order, amount: D.amt, currency: D.cur, test: !!test,
      desc: D.ptitle ? "Contribution to " + D.ptitle : "Voluntary contribution",
    };
  }

  async function verify(req) {
    const s = S();
    const b = body(req);
    const user = await who(req);
    const D = await load(b.ref, b.k, user);
    const order = String(b.order || ""), pay = String(b.pay || "");
    if (!D.order || order !== D.order) throw fail(400, "ORDER", "That payment is for a different contribution.");
    if (!/^pay_[A-Za-z0-9]{6,40}$/.test(pay)) throw fail(400, "PAYMENT", "That payment could not be verified.");
    if (!same(hmac(s.keySecret, order + "|" + pay), String(b.sig || ""))) {
      log.warn("relief verify: bad signature", D.ref);
      throw fail(400, "SIGNATURE", "That payment could not be verified.");
    }
    // a valid signature is not enough on its own: read the payment from Razorpay and check amount, currency and order
    const p = await rzp().fetchPayment(pay);
    if (p.order_id !== D.order) throw fail(400, "ORDER", "That payment is for a different contribution.");
    await settle(p, "verify");
    return view((await D_(D.ref).get()).data());
  }

  async function status(req) {
    const q = req.query || {};
    const user = await who(req);
    let D = await load(q.ref, q.k, user);
    // webhook late or missing: ask Razorpay directly, at most every syncMs per donation
    if (["created", "pending", "failed"].includes(D.status) && D.order && Date.now() - Date.parse(D.sync || D.created) > syncMs) {
      await D_(D.ref).update({ sync: iso() });
      try {
        const L = await rzp().orderPayments(D.order);
        const items = (L && L.items) || [];
        const best = items.find((p) => p.status === "captured") || items.find((p) => p.status === "authorized") || items[0];
        if (best) await settle(best, "sync");
      } catch (e) { log.warn("relief sync", D.ref, e.message); }
      D = (await D_(D.ref).get()).data();
    }
    return view(D);
  }

  async function refund(req) {
    const s = S();
    const user = await who(req);
    if (!user) throw fail(401, "LOGIN", "Log in first.");
    if (!(await isManager(user.uid))) throw fail(403, "FORBIDDEN", "Only Relief managers can refund.");
    const b = body(req);
    const ref = String(b.ref || "");
    if (!REF_RE.test(ref)) throw fail(404, "NOT_FOUND", "No contribution with that reference.");
    const amt = b.amt;
    const why = clean(b.why, 200);
    if (!why) throw fail(400, "REASON", "Write the reason for the refund.");
    if (!Number.isInteger(amt) || amt < 1) throw fail(400, "AMOUNT", "Enter a valid refund amount.");
    const rq = "rq_" + rand(14).toLowerCase();
    const D = await db.runTransaction(async (t) => {
      const sn = await t.get(D_(ref));
      if (!sn.exists) throw fail(404, "NOT_FOUND", "No contribution with that reference.");
      const D = sn.data();
      if (!["succeeded", "part_refunded"].includes(D.status) || !D.pay) throw fail(409, "NOT_PAID", "Only received donations can be refunded.");
      if (!!D.test !== isTestKey(s.keyId)) throw fail(409, "KEYS", D.test ? "Test donations can only be refunded while the server uses test keys." : "Real donations can only be refunded while the server uses live keys.");
      const open = (D.rfq || []).filter((q) => q.st === "requested" || q.st === "pending");
      const left = D.amt - (D.refunded || 0) - open.reduce((a, q) => a + q.amt, 0);
      if (amt > left) throw fail(409, "TOO_MUCH", "That is more than what is left to refund (" + money(Math.max(0, left), D.cur) + ").");
      if (open.some((q) => q.amt === amt && Date.now() - Date.parse(q.at) < 120e3)) throw fail(409, "REPEAT", "A refund for this amount was just requested.");
      t.update(D_(ref), { rfq: FieldValue.arrayUnion({ id: rq, amt, why, by: user.uid, byName: user.name, at: iso(), st: "requested" }), updated: iso() });
      audit(t, "refund.request", ref, "Refund of " + money(amt, D.cur) + " requested: " + why, { refunded: D.refunded || 0 }, { rq, amt, why, by: user.uid });
      return D;
    });
    let r;
    try {
      r = await rzp().refund(D.pay, { amount: amt, speed: "normal", receipt: rq, notes: { ref, rq } }, rq);
    } catch (e) {
      log.error("relief refund", ref, e.message);
      await db.runTransaction(async (t) => {
        const X = (await t.get(D_(ref))).data();
        t.update(D_(ref), { rfq: (X.rfq || []).map((q) => (q.id === rq ? Object.assign({}, q, { st: "error", err: clean((e.provider && e.provider.description) || e.message, 200) }) : q)), updated: iso() });
      });
      throw fail(502, "PROVIDER", "Razorpay did not accept the refund: " + clean((e.provider && e.provider.description) || "please try again later", 200));
    }
    await db.runTransaction(async (t) => {
      const X = (await t.get(D_(ref))).data();
      t.update(D_(ref), { rfq: (X.rfq || []).map((q) => (q.id === rq && q.st === "requested" ? Object.assign({}, q, { st: r.status === "failed" ? "failed" : "pending", rf: r.id }) : q)), updated: iso() });
    });
    if (r.status === "processed") await markRefund(r, "refund");
    else if (r.status === "failed") await refundFailed(r, "refund");
    return { ok: true, refund: r.id, state: r.status };
  }

  async function webhook(req, res) {
    const s = S();
    if (!s.webhookSecret) throw fail(503, "NOT_CONFIGURED", "Webhook secret missing.");
    const raw = req.rawBody;
    if (!Buffer.isBuffer(raw) || !raw.length || raw.length > 1e6) throw fail(400, "BODY", "Empty body.");
    // signature over the exact raw bytes, before any parsing
    const okSig = same(hmac(s.webhookSecret, raw), req.headers["x-razorpay-signature"]) ||
      (s.webhookSecretOld && same(hmac(s.webhookSecretOld, raw), req.headers["x-razorpay-signature"]));
    if (!okSig) { log.warn("relief webhook: bad signature"); throw fail(400, "SIGNATURE", "Bad signature."); }
    let ev;
    try { ev = JSON.parse(raw.toString("utf8")); } catch { throw fail(400, "BODY", "Bad JSON."); }
    const eid = (String(req.headers["x-razorpay-event-id"] || "") || "h_" + sha(raw)).replace(/[^A-Za-z0-9_-]/g, "_").slice(0, 120);
    const eref = db.doc("relief_events/" + eid);
    const seen = await eref.get();
    if (seen.exists && seen.data().done) return { ok: true, duplicate: true };
    const P = ev.payload || {};
    const pay = P.payment && P.payment.entity;
    const rf = P.refund && P.refund.entity;
    let out = { outcome: "ignored" };
    switch (ev.event) {
      case "payment.captured": case "order.paid": case "payment.authorized": out = await settle(pay, "webhook"); break;
      case "payment.failed": out = await markFailed(pay, "webhook"); break;
      case "refund.processed": out = await markRefund(rf, "webhook"); break;
      case "refund.failed": out = await refundFailed(rf, "webhook"); break;
    }
    await eref.set({ type: clean(ev.event, 60), ref: (out && out.ref) || "", outcome: (out && out.outcome) || "", at: iso(), done: true, exp: days(90) });
    return { ok: true };
  }

  /* ---------- HTTP entry (works with Cloud Functions' Express-style req/res) ---------- */
  function corsOk(origin) {
    return !!origin && origins.includes(origin.replace(/\/+$/, ""));
  }
  async function handle(req, res) {
    const origin = String(req.headers.origin || "");
    const okO = corsOk(origin);
    if (okO) { res.set("Access-Control-Allow-Origin", origin); res.set("Vary", "Origin"); }
    res.set("Cache-Control", "no-store");
    res.set("X-Content-Type-Options", "nosniff");
    const path = String(req.path || "/").replace(/\/+$/, "") || "/";
    const send = (code, o) => res.status(code).set("Content-Type", "application/json").send(JSON.stringify(o));
    try {
      if (req.method === "OPTIONS") {
        if (!okO) return send(403, { error: "ORIGIN" });
        res.set("Access-Control-Allow-Methods", "GET,POST,OPTIONS");
        res.set("Access-Control-Allow-Headers", "Content-Type,Authorization");
        res.set("Access-Control-Max-Age", "3600");
        return res.status(204).send("");
      }
      if (path === "/webhook/razorpay" && req.method === "POST") return send(200, await webhook(req, res));
      if (origin && !okO) return send(403, { error: "ORIGIN", message: "This website is not allowed to use the payment server." });
      if (path === "/health" && req.method === "GET") return send(200, await health());
      if (path === "/checkout" && req.method === "POST") return send(200, await checkout(req));
      if (path === "/verify" && req.method === "POST") return send(200, await verify(req));
      if (path === "/status" && req.method === "GET") return send(200, await status(req));
      if (path === "/refund" && req.method === "POST") return send(200, await refund(req));
      return send(404, { error: "NOT_FOUND" });
    } catch (e) {
      if (!e.http) log.error("relief", path, (e && e.stack) || e);
      return send(e.http || 500, { error: e.http ? e.code : "SERVER", message: e.msg || "The payment server could not finish this step. Please try again later." });
    }
  }
  return { handle, markPaid, markFailed, markRefund, settle };
}

module.exports = makeRelief;
module.exports.isLive = isLive;
module.exports.hmac = hmac;
