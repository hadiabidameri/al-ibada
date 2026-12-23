"use strict";
/* Cloud Function entry for the Al Ihsan Relief payment server. Deploying it does NOT open donations:
   with live keys it accepts donations only after a Relief manager records every activation check and
   switches donations to live in Relief admin; with test keys (rzp_test_...) only Relief managers can make
   test payments, which are marked as tests and never counted. See ../README.md. */
const { onRequest } = require("firebase-functions/v2/https");
const { defineSecret, defineString } = require("firebase-functions/params");
const { initializeApp } = require("firebase-admin/app");
const { getFirestore, FieldValue } = require("firebase-admin/firestore");
const { getAuth } = require("firebase-admin/auth");
const makeRelief = require("./relief-core");
const razorpay = require("./razorpay");

initializeApp();
const KEY_ID = defineSecret("RAZORPAY_KEY_ID");
const KEY_SECRET = defineSecret("RAZORPAY_KEY_SECRET");
const WEBHOOK_SECRET = defineSecret("RAZORPAY_WEBHOOK_SECRET");
const ORIGINS = defineString("RELIEF_ALLOWED_ORIGINS", {
  default: "https://hadiabidameri.github.io,https://localhost,capacitor://localhost",
  description: "Websites and apps allowed to call the payment server, comma separated",
});

let api = null;
exports.reliefApi = onRequest(
  { region: "asia-south1", secrets: [KEY_ID, KEY_SECRET, WEBHOOK_SECRET], cors: false, maxInstances: 5, concurrency: 40, timeoutSeconds: 30, memory: "256MiB", invoker: "public" },
  (req, res) => {
    api = api || makeRelief({
      db: getFirestore(),
      FieldValue,
      verifyToken: (t) => getAuth().verifyIdToken(t),
      secrets: () => ({ keyId: KEY_ID.value(), keySecret: KEY_SECRET.value(), webhookSecret: WEBHOOK_SECRET.value() }),
      provider: razorpay,
      origins: ORIGINS.value().split(",").map((s) => s.trim()).filter(Boolean),
    });
    return api.handle(req, res);
  }
);
