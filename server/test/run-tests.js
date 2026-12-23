"use strict";
/* Payment server tests: real server code + Firebase emulator (auth 9099, firestore 8080, project al-ibada,
   with the site's firestore.rules) + fake Razorpay with real HMAC signatures. Usage: node run-tests.js */
const crypto = require("crypto");
const start = require("./local-server");
const EMU = "http://127.0.0.1:8080/v1/projects/al-ibada/databases/(default)/documents";
const R = [];
const ok = (n, c, x) => R.push((c ? "PASS " : "FAIL ") + n + (x !== undefined && !c ? " :: " + JSON.stringify(x).slice(0, 400) : ""));
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

(async () => {
  await fetch("http://127.0.0.1:8080/emulator/v1/projects/al-ibada/databases/(default)/documents", { method: "DELETE" });
  await fetch("http://127.0.0.1:9099/emulator/v1/projects/al-ibada/accounts", { method: "DELETE" });
  const X = await start({ port: 8790, rport: 8791, syncMs: 0 });
  const { getFirestore } = start.freq("firebase-admin/firestore");
  const db = getFirestore();
  const ORIGIN = "http://127.0.0.1:8765";
  async function api(path, o) {
    o = o || {};
    const H = Object.assign({ Origin: ORIGIN }, o.headers || {});
    if (o.body) H["Content-Type"] = "application/json";
    if (o.tok) H.Authorization = "Bearer " + o.tok;
    const r = await fetch(X.url + path, { method: o.method || (o.body ? "POST" : "GET"), headers: H, body: o.body ? JSON.stringify(o.body) : undefined });
    let j = {};
    try { j = await r.json(); } catch {}
    return { st: r.status, j, h: r.headers };
  }
  const rz = async (p, b) => (await fetch(X.rurl + p, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(b || {}) })).json();
  const hook = (event, o) => rz("/__webhook", Object.assign({ url: X.url + "/webhook/razorpay", secret: X.WEBHOOK_SECRET, event }, o));
  const don = async (ref) => (await db.doc("relief_donations/" + ref).get()).data();
  async function user(email, name) {
    const r = await fetch("http://127.0.0.1:9099/identitytoolkit.googleapis.com/v1/accounts:signUp?key=fake", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email, password: "secret123", returnSecureToken: true, displayName: name }) });
    const j = await r.json();
    return { uid: j.localId, tok: j.idToken };
  }
  const idem = () => crypto.randomUUID();
  const iss = async () => (await db.collection("relief_issues").get()).docs.map((d) => Object.assign({ id: d.id }, d.data()));

  // ---------- setup ----------
  const M = await user("mgr@test.local", "Manager");
  const U = await user("donor@test.local", "Donor U");
  const V = await user("other@test.local", "Other");
  await db.doc("relief_roles/" + M.uid).set({ role: "manager", active: true, email: "mgr@test.local" });
  const act = { ok: true, note: "verified", at: new Date().toISOString() };
  const cfgLive = { mode: "live", provider: "razorpay", api: "https://example.test/api", curs: ["INR", "GBP"], min: { INR: 10 }, max: { INR: 100000 }, general: true, act: { legal: act, permits: act, provider: act, server: act }, rev: 1 };
  await db.doc("relief_cfg/main").set(Object.assign({}, cfgLive, { mode: "preview" }));
  await db.doc("relief_projects/p1").set({ title: "Winter food parcels", pub: true, status: "active", accepting: true, cat: "food" });
  await db.doc("relief_projects/p2").set({ title: "Closed project", pub: true, status: "completed", accepting: false, cat: "water" });

  // ---------- health, closed, CORS ----------
  let r = await api("/health");
  ok("health: live keys, webhook set, not open in preview", r.st === 200 && r.j.keys === "live" && r.j.webhook === true && r.j.open === false, r.j);
  r = await api("/checkout", { body: { amt: 50000, cur: "INR", project: "p1", anon: true, idem: idem() } });
  ok("preview: checkout refused (donations closed)", r.st === 403 && r.j.error === "CLOSED", r);
  await db.doc("relief_cfg/main").set(Object.assign({}, cfgLive, { act: Object.assign({}, cfgLive.act, { permits: { ok: false } }) }));
  r = await api("/checkout", { body: { amt: 50000, cur: "INR", project: "p1", anon: true, idem: idem() } });
  ok("live without every activation check: refused", r.st === 403, r);
  await db.doc("relief_cfg/main").set(cfgLive);
  r = await api("/health");
  ok("health: open after activation", r.j.open === true, r.j);
  r = await fetch(X.url + "/checkout", { method: "OPTIONS", headers: { Origin: ORIGIN } });
  ok("CORS: allowed origin preflight", r.status === 204 && r.headers.get("access-control-allow-origin") === ORIGIN, r.status);
  r = await fetch(X.url + "/checkout", { method: "OPTIONS", headers: { Origin: "https://evil.example" } });
  ok("CORS: other origin preflight refused", r.status === 403 && !r.headers.get("access-control-allow-origin"), r.status);
  r = await api("/checkout", { headers: { Origin: "https://evil.example" }, body: { amt: 50000, cur: "INR", anon: true, idem: idem() } });
  ok("CORS: other origin request refused", r.st === 403 && r.j.error === "ORIGIN", r);

  // ---------- validation ----------
  const bad = [
    ["currency not accepted", { amt: 50000, cur: "USD", anon: true }, 400, "CURRENCY"],
    ["below minimum", { amt: 500, cur: "INR", anon: true }, 400, "AMOUNT"],
    ["above maximum", { amt: 100000 * 100 + 1, cur: "INR", anon: true }, 400, "AMOUNT"],
    ["not a whole number of paise", { amt: 1000.5, cur: "INR", anon: true }, 400, "AMOUNT"],
    ["closed project", { amt: 50000, cur: "INR", project: "p2", anon: true }, 409, "PROJECT_CLOSED"],
    ["unknown project", { amt: 50000, cur: "INR", project: "nope", anon: true }, 409, "PROJECT_CLOSED"],
    ["name missing when not anonymous", { amt: 50000, cur: "INR", anon: false, name: "  " }, 400, "NAME"],
  ];
  for (const [n, b, st, e] of bad) { r = await api("/checkout", { body: Object.assign({ idem: idem() }, b) }); ok("checkout refused: " + n, r.st === st && r.j.error === e, r); }
  r = await api("/checkout", { body: { amt: 50000, cur: "INR", anon: true, idem: "x" } });
  ok("checkout refused: bad idempotency key", r.st === 400 && r.j.error === "IDEM", r);
  ok("no donation records from refused requests", (await db.collection("relief_donations").get()).size === 0);

  // ---------- guest donation, paid through verify ----------
  const i1 = idem();
  const b1 = { amt: 50000, cur: "INR", project: "p1", anon: false, name: "Aisha\u0007  K", msg: "For the families", idem: i1 };
  r = await api("/checkout", { body: b1 });
  const A = r.j;
  ok("checkout: order created", r.st === 200 && A.state === "open" && /^order_/.test(A.order) && A.key === X.KEYS.live.keyId && A.amount === 50000 && A.currency === "INR" && /^AIR-\d{8}-[A-Z0-9]{8}$/.test(A.ref) && A.k && A.test === false, r);
  let d = await don(A.ref);
  ok("donation record: created, name cleaned, project title from server", d.status === "created" && d.name === "Aisha K" && d.ptitle === "Winter food parcels" && d.uid === null && d.order === A.order, d);
  ok("donation record: only a hash of the access key is stored", d.keyHash && !JSON.stringify(d).includes(A.k));
  const orders0 = (await (await fetch(X.rurl + "/__state")).json()).orders;
  r = await api("/checkout", { body: b1 });
  ok("retry with same idempotency key: same donation and order", r.j.ref === A.ref && r.j.order === A.order && r.j.k === A.k, r.j);
  ok("retry did not create a second order", (await (await fetch(X.rurl + "/__state")).json()).orders === orders0);
  r = await api("/checkout", { body: Object.assign({}, b1, { amt: 60000 }) });
  ok("same idempotency key with a different amount: refused", r.st === 409 && r.j.error === "CHANGED", r);
  r = await api("/status?ref=" + A.ref + "&k=wrongkey");
  ok("status: wrong key refused", r.st === 403, r);
  r = await api("/status?ref=" + A.ref + "&k=" + A.k);
  ok("status: created (not paid)", r.st === 200 && r.j.status === "created" && r.j.pay === null, r.j);
  const P1 = await rz("/__pay", { order: A.order, outcome: "captured" });
  r = await api("/verify", { body: { ref: A.ref, k: A.k, order: A.order, pay: P1.razorpay_payment_id, sig: "f".repeat(64) } });
  ok("verify: forged signature refused", r.st === 400 && r.j.error === "SIGNATURE", r);
  ok("forged signature did not mark it paid", (await don(A.ref)).status === "created");
  r = await api("/verify", { body: { ref: A.ref, k: "wrong", order: A.order, pay: P1.razorpay_payment_id, sig: P1.razorpay_signature } });
  ok("verify: wrong access key refused", r.st === 403, r);
  r = await api("/verify", { body: { ref: A.ref, k: A.k, order: A.order, pay: P1.razorpay_payment_id, sig: P1.razorpay_signature } });
  ok("verify: genuine payment confirmed", r.st === 200 && r.j.status === "succeeded" && r.j.receipt === "AIR-R-" + new Date().getUTCFullYear() + "-000001" && r.j.pay === P1.razorpay_payment_id, r.j);
  d = await don(A.ref);
  ok("donation: fee and paid date recorded from Razorpay", d.fee === P1.payment.fee && d.paidAt && d.hist.some((h) => h.s === "succeeded" && h.via === "verify"), d);
  let sup = (await db.doc("relief_supporters/" + A.ref).get()).data();
  ok("supporter entry: chosen name, no amount", sup && sup.name === "Aisha K" && sup.show === true && sup.amt === undefined && sup.ptitle === "Winter food parcels", sup);
  let aud = (await db.collection("relief_audit").where("ref", "==", A.ref).get()).docs.map((x) => x.data());
  ok("audit entry written by the payment server", aud.length === 1 && aud[0].act === "donation.paid" && aud[0].by === "server", aud);

  // ---------- webhooks: signature, duplicates ----------
  r = await hook("payment.captured", { payment: P1.razorpay_payment_id, eventId: "evt_dup_1" });
  ok("webhook: accepted", r.status === 200, r);
  r = await hook("payment.captured", { payment: P1.razorpay_payment_id, eventId: "evt_dup_1" });
  ok("webhook: same event id is skipped", r.status === 200 && r.body.duplicate === true, r);
  r = await hook("payment.captured", { payment: P1.razorpay_payment_id, eventId: "evt_dup_2" });
  d = await don(A.ref);
  ok("webhook: repeated payment does not count twice", d.receipt.endsWith("000001") && d.hist.filter((h) => h.s === "succeeded").length === 1 && (await db.doc("relief_counters/r_" + new Date().getUTCFullYear()).get()).data().n === 1, d);
  r = await hook("payment.captured", { payment: P1.razorpay_payment_id, eventId: "evt_bad", badSig: true });
  ok("webhook: bad signature refused", r.status === 400, r);
  ok("bad-signature event not recorded", !(await db.doc("relief_events/evt_bad").get()).exists);

  // ---------- signed-in donor: failed attempt, then success on the same order ----------
  r = await api("/checkout", { tok: U.tok, body: { amt: 100000, cur: "INR", project: "", anon: true, name: "ignored", idem: idem() } });
  const B = r.j;
  ok("signed-in checkout: linked to account, anonymous", r.st === 200 && (await don(B.ref)).uid === U.uid && (await don(B.ref)).name === "", r.j);
  const F1 = await rz("/__pay", { order: B.order, outcome: "failed" });
  await hook("payment.failed", { payment: F1.razorpay_payment_id });
  r = await api("/status?ref=" + B.ref, { tok: U.tok });
  ok("failed payment: status failed (owner reads with account, no key)", r.st === 200 && r.j.status === "failed" && !r.j.receipt, r.j);
  r = await api("/status?ref=" + B.ref, { tok: V.tok });
  ok("another user cannot read it", r.st === 403, r);
  const P2 = await rz("/__pay", { order: B.order, outcome: "captured" });
  await hook("order.paid", { payment: P2.razorpay_payment_id });
  d = await don(B.ref);
  ok("second attempt paid: failed -> succeeded", d.status === "succeeded" && d.receipt.endsWith("000002"), d);
  await hook("payment.failed", { payment: F1.razorpay_payment_id, eventId: "late_fail" });
  ok("late failure event does not undo a payment", (await don(B.ref)).status === "succeeded");
  sup = (await db.doc("relief_supporters/" + B.ref).get()).data();
  ok("anonymous supporter entry has no name", sup.anon === true && sup.name === "", sup);

  // ---------- amount mismatch, second payment, unknown payment ----------
  r = await api("/checkout", { body: { amt: 20000, cur: "INR", anon: true, idem: idem() } });
  const C = r.j;
  const PX = await rz("/__pay", { order: C.order, outcome: "captured", amount: 100 });
  await hook("payment.captured", { payment: PX.razorpay_payment_id });
  d = await don(C.ref);
  let I = await iss();
  ok("amount mismatch: not counted, issue raised", d.status === "pending" && !d.receipt && I.some((i) => i.type === "Amount does not match" && i.ref === C.ref), { d, I });
  const P1b = await rz("/__pay", { order: A.order, outcome: "captured" });
  await hook("payment.captured", { payment: P1b.razorpay_payment_id });
  I = await iss();
  ok("second payment on a paid donation: issue raised, donation unchanged", I.some((i) => i.type === "Second payment" && i.ref === A.ref) && (await don(A.ref)).pay === P1.razorpay_payment_id, I);
  await hook("payment.captured", { entity: { id: "pay_UNKNOWN0001", order_id: "order_UNKNOWN", amount: 100, currency: "INR", status: "captured", captured: true } });
  I = await iss();
  ok("payment for an unknown order: issue raised", I.some((i) => i.type === "Unknown payment"), I);

  // ---------- status sync when no webhook arrives; authorized payments are captured ----------
  r = await api("/checkout", { body: { amt: 30000, cur: "INR", anon: true, idem: idem() } });
  const E = r.j;
  await rz("/__pay", { order: E.order, outcome: "captured" });
  r = await api("/status?ref=" + E.ref + "&k=" + E.k);
  ok("status asks Razorpay when the webhook is missing", r.j.status === "succeeded" && (await don(E.ref)).hist.some((h) => h.via === "sync"), r.j);
  r = await api("/checkout", { body: { amt: 40000, cur: "INR", anon: true, idem: idem() } });
  const G = r.j;
  const PA = await rz("/__pay", { order: G.order, outcome: "authorized" });
  await hook("payment.authorized", { payment: PA.razorpay_payment_id });
  d = await don(G.ref);
  ok("authorized payment is captured by the server, then counted", d.status === "succeeded" && d.fee > 0, d);

  // ---------- refunds ----------
  r = await api("/refund", { body: { ref: A.ref, amt: 20000, why: "Donor asked" } });
  ok("refund without login refused", r.st === 401, r);
  r = await api("/refund", { tok: U.tok, body: { ref: A.ref, amt: 20000, why: "Donor asked" } });
  ok("refund by a non-manager refused", r.st === 403, r);
  r = await api("/refund", { tok: M.tok, body: { ref: A.ref, amt: 20000, why: "" } });
  ok("refund without a reason refused", r.st === 400 && r.j.error === "REASON", r);
  r = await api("/refund", { tok: M.tok, body: { ref: C.ref, amt: 100, why: "x" } });
  ok("refund of an unpaid donation refused", r.st === 409 && r.j.error === "NOT_PAID", r);
  r = await api("/refund", { tok: M.tok, body: { ref: A.ref, amt: 20000, why: "Donor asked" } });
  ok("manager refund requested (pending at Razorpay)", r.st === 200 && r.j.state === "pending" && /^rfnd_/.test(r.j.refund), r);
  const RF1 = r.j.refund;
  d = await don(A.ref);
  ok("pending refund is not counted yet", d.status === "succeeded" && d.refunded === 0 && d.rfq.length === 1 && d.rfq[0].st === "pending", d);
  r = await api("/refund", { tok: M.tok, body: { ref: A.ref, amt: 20000, why: "Donor asked" } });
  ok("same refund again within 2 minutes refused", r.st === 409 && r.j.error === "REPEAT", r);
  r = await api("/refund", { tok: M.tok, body: { ref: A.ref, amt: 40000, why: "too much" } });
  ok("refund above what is left refused (pending counted)", r.st === 409 && r.j.error === "TOO_MUCH", r);
  await hook("refund.processed", { refund: RF1, eventId: "evt_rf1" });
  await hook("refund.processed", { refund: RF1, eventId: "evt_rf1b" });
  d = await don(A.ref);
  ok("refund processed once: part refunded", d.status === "part_refunded" && d.refunded === 20000 && d.refunds.length === 1 && d.rfq[0].st === "processed", d);
  await rz("/__set", { refundMode: "processed" });
  r = await api("/refund", { tok: M.tok, body: { ref: A.ref, amt: 30000, why: "Project cancelled" } });
  d = await don(A.ref);
  ok("rest refunded immediately: refunded", r.j.state === "processed" && d.status === "refunded" && d.refunded === 50000 && d.refunds.length === 2, d);
  ok("fully refunded supporter hidden from the public list", (await db.doc("relief_supporters/" + A.ref).get()).data().show === false);
  const out = await rz("/__refund_outside", { payment: P2.razorpay_payment_id, amount: 10000 });
  await hook("refund.processed", { refund: out.id });
  d = await don(B.ref);
  aud = (await db.collection("relief_audit").where("ref", "==", B.ref).get()).docs.map((x) => x.data().sum);
  ok("refund made in the Razorpay dashboard is tracked", d.status === "part_refunded" && d.refunded === 10000 && aud.some((s) => /outside the app/.test(s)), { d, aud });
  await rz("/__set", { refundMode: "failed" });
  r = await api("/refund", { tok: M.tok, body: { ref: E.ref, amt: 5000, why: "Duplicate gift" } });
  d = await don(E.ref);
  I = await iss();
  ok("failed refund: not counted, issue raised", r.j.state === "failed" && d.refunded === 0 && d.status === "succeeded" && I.some((i) => i.type === "Refund failed" && i.ref === E.ref), { r: r.j, d });
  await rz("/__set", { refundMode: "pending" });
  aud = (await db.collection("relief_audit").where("ref", "==", A.ref).get()).docs.map((x) => x.data().act).sort();
  ok("refunds are in the audit log", JSON.stringify(aud) === JSON.stringify(["donation.paid", "refund.processed", "refund.processed", "refund.request", "refund.request"]), aud);

  // ---------- order creation failure ----------
  await rz("/__set", { failNextOrder: true });
  const i9 = idem();
  r = await api("/checkout", { body: { amt: 25000, cur: "INR", anon: true, idem: i9 } });
  ok("Razorpay order failure: clear message, nothing charged", r.st === 502 && /Nothing was charged/.test(r.j.message), r);
  const cancelled = (await db.collection("relief_donations").where("status", "==", "cancelled").get()).docs;
  ok("failed start recorded as cancelled", cancelled.length === 1, cancelled.length);
  r = await api("/checkout", { body: { amt: 25000, cur: "INR", anon: true, idem: i9 } });
  ok("retry after failure starts a fresh donation", r.st === 200 && r.j.ref !== cancelled[0].id, r);

  // ---------- test keys: managers only, marked as tests ----------
  X.cur.mode = "test";
  r = await api("/health");
  ok("health: test keys never count as open", r.j.keys === "test" && r.j.open === false, r.j);
  r = await api("/checkout", { body: { amt: 10000, cur: "INR", anon: true, idem: idem() } });
  ok("test keys: guests refused", r.st === 403, r);
  r = await api("/checkout", { tok: U.tok, body: { amt: 10000, cur: "INR", anon: true, idem: idem() } });
  ok("test keys: non-managers refused", r.st === 403, r);
  r = await api("/checkout", { tok: M.tok, body: { amt: 10000, cur: "INR", anon: false, name: "Manager", idem: idem() } });
  const T = r.j;
  ok("test keys: manager test payment allowed and marked", r.st === 200 && T.test === true && T.key === X.KEYS.test.keyId && (await don(T.ref)).test === true, r.j);
  const PT = await rz("/__pay", { order: T.order, outcome: "captured" });
  r = await api("/verify", { tok: M.tok, body: { ref: T.ref, order: T.order, pay: PT.razorpay_payment_id, sig: PT.razorpay_signature } });
  ok("test payment: TEST receipt, no supporter entry", r.j.status === "succeeded" && /^TEST-/.test(r.j.receipt) && !(await db.doc("relief_supporters/" + T.ref).get()).exists, r.j);
  r = await api("/refund", { tok: M.tok, body: { ref: B.ref, amt: 1000, why: "x" } });
  ok("test keys cannot refund a real donation", r.st === 409 && r.j.error === "KEYS", r);
  r = await api("/refund", { tok: M.tok, body: { ref: T.ref, amt: 10000, why: "Test refund" } });
  ok("test refund works with test keys", r.st === 200, r);
  X.cur.mode = "live";
  r = await api("/checkout", { tok: M.tok, body: { amt: 10000, cur: "INR", anon: true, idem: idem() } });
  ok("live keys: managers donate for real (not marked test)", r.st === 200 && r.j.test === false, r);

  // ---------- rate limit ----------
  let codes = [];
  for (let n = 0; n < 5; n++) codes.push((await api("/r2/checkout", { headers: { "X-Forwarded-For": "198.51.100.7, 203.0.113.9" }, body: { amt: 10000, cur: "INR", anon: true, idem: idem() } })).st);
  ok("too many checkouts from one place are slowed down", codes.slice(0, 3).every((c) => c === 200) && codes[3] === 429 && codes[4] === 429, codes);

  // ---------- Firestore rules: server-only collections are closed to the app ----------
  for (const c of ["relief_idem", "relief_events", "relief_index", "relief_counters", "relief_rate"]) {
    const L = await db.collection(c).limit(1).get();
    const id = L.docs[0] ? L.docs[0].id : "x";
    const g = await fetch(EMU + "/" + c + "/" + id, { headers: { Authorization: "Bearer " + M.tok } });
    ok("rules: " + c + " closed to the app (even managers)", g.status === 403, g.status);
  }
  let g = await fetch(EMU + "/relief_donations/" + B.ref, { headers: { Authorization: "Bearer " + U.tok } });
  ok("rules: donor reads own donation record", g.status === 200, g.status);
  g = await fetch(EMU + "/relief_donations/" + B.ref, { method: "PATCH", headers: { Authorization: "Bearer " + M.tok, "Content-Type": "application/json" }, body: JSON.stringify({ fields: { status: { stringValue: "refunded" } } }) });
  ok("rules: managers cannot edit donation records", g.status === 403, g.status);

  // ---------- no card data anywhere ----------
  const allowed = new Set(["ref", "uid", "amt", "cur", "project", "ptitle", "name", "anon", "msg", "status", "provider", "order", "pay", "keyHash", "created", "updated", "fee", "tax", "refunded", "refunds", "rfq", "hist", "paidAt", "receipt", "test", "sync", "lastPay", "error"]);
  const extra = new Set();
  (await db.collection("relief_donations").get()).docs.forEach((x) => Object.keys(x.data()).forEach((k) => { if (!allowed.has(k)) extra.add(k); }));
  ok("donation records hold only the expected fields (no card or bank data)", extra.size === 0, [...extra]);

  console.log(R.join("\n"));
  console.log(R.filter((x) => x.startsWith("FAIL")).length + " failed of " + R.length);
  X.close();
  process.exit(0);
})().catch((e) => { console.error(e); process.exit(1); });
