"use strict";
/* Minimal Razorpay REST client (orders, payments, capture, refunds). Card details never pass through here:
   the donor types them into Razorpay's own checkout, and Razorpay sends back only payment ids. */
const API = () => (process.env.RAZORPAY_API_BASE || "https://api.razorpay.com/v1").replace(/\/+$/, "");

function razorpay(keyId, keySecret) {
  if (!keyId || !keySecret) throw new Error("RAZORPAY_KEYS_MISSING");
  const auth = "Basic " + Buffer.from(keyId + ":" + keySecret).toString("base64");
  async function call(method, path, body, headers) {
    const ctl = new AbortController();
    const timer = setTimeout(() => ctl.abort(), 15000);
    try {
      const r = await fetch(API() + path, {
        method,
        headers: Object.assign({ Authorization: auth, "Content-Type": "application/json" }, headers || {}),
        body: body ? JSON.stringify(body) : undefined,
        signal: ctl.signal,
      });
      const j = await r.json().catch(() => ({}));
      if (!r.ok) {
        const e = new Error("RAZORPAY_" + r.status + ": " + ((j.error && j.error.description) || ""));
        e.status = r.status;
        e.provider = j.error || {};
        throw e;
      }
      return j;
    } finally {
      clearTimeout(timer);
    }
  }
  const id = (s) => encodeURIComponent(String(s));
  return {
    createOrder: (o) => call("POST", "/orders", o),
    fetchPayment: (p) => call("GET", "/payments/" + id(p)),
    orderPayments: (o) => call("GET", "/orders/" + id(o) + "/payments"),
    capture: (p, amount, currency) => call("POST", "/payments/" + id(p) + "/capture", { amount, currency }),
    // X-Refund-Idempotency: repeating the same request never creates a second refund
    refund: (p, body, idem) => call("POST", "/payments/" + id(p) + "/refund", body, { "X-Refund-Idempotency": idem }),
  };
}
module.exports = razorpay;
