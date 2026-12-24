# Al Ihsan Relief payment server

This folder holds the small server that handles real donations for **Al Ihsan Relief** (the Relief card in Al Ibada).
It runs as one Firebase Cloud Function in the existing `al-ibada` Firebase project and uses **Razorpay** as the
payment provider.

**It is not switched on.** Until it is deployed *and* a Relief manager finishes every step under "Steps to open donations" and opens
donations in Relief admin, the app stays in preview mode and nobody can pay.

## What it does

| Route | Who | What |
| --- | --- | --- |
| `POST /checkout` | donor | Checks the request again on the server (donations open, currency, minimum and maximum, project accepting), creates the donation record and a Razorpay order. Retrying with the same idempotency key returns the same order. |
| `POST /verify` | donor | Checks Razorpay's payment signature, then reads the payment from Razorpay itself and checks the order, amount and currency before recording it as paid. |
| `GET /status` | donor | Returns the donor's own donation (with the private key kept on their device, or their account). Asks Razorpay directly if a webhook is late. |
| `POST /refund` | Relief managers | Sends a refund to Razorpay with an idempotency key. It counts only when Razorpay confirms it. |
| `POST /webhook/razorpay` | Razorpay | Checks the `X-Razorpay-Signature` on the raw body, skips repeated `x-razorpay-event-id`s, and handles `payment.authorized`, `payment.captured`, `order.paid`, `payment.failed`, `refund.processed` and `refund.failed`. |
| `GET /health` | anyone | Says whether keys and the webhook secret are set (never shows them). |

Rules it keeps:

- The app never marks a payment as paid. Only a verified signature plus Razorpay's own payment record, or a signed webhook, can.
- A failed or pending payment is never shown or counted as a donation. A second payment, or an amount that does not match, is not counted and appears as a payment problem in Relief admin (Home and Money).
- Card and bank details never reach this server or Firestore: the donor types them on Razorpay's own checkout page.
- Every change it makes is written to the Relief audit log (by "Payment server").
- Receipt numbers are sequential per year (`AIR-R-2026-000001`).

Firestore collections it writes: `relief_donations`, `relief_supporters`, `relief_issues`, `relief_audit`, and the
server-only `relief_index`, `relief_idem`, `relief_events`, `relief_counters`, `relief_rate` (the security rules give
the app no access to these five).

## Before real donations

These are decisions and paperwork for the team, not code:

1. **Legal structure.** Al Ihsan Relief must not be called a registered charity, trust, foundation or NGO until it is one. Decide the legal form with a chartered accountant or lawyer, and record the registration in Relief admin → Home → *Get legal permission*.
2. **Fundraising permissions.** Any permission needed to collect public donations where you operate. In India, money from abroad (or in foreign currency) needs registration under the Foreign Contribution (Regulation) Act, 2010 (FCRA). Until that is in place, keep the accepted currencies to **INR only** in Relief admin → Settings.
3. **Razorpay approval.** Razorpay must approve the account for collecting donations, after its KYC, with the settlement bank account in the organisation's name.
4. **Server tested.** Deploy with *test* keys first and check a payment, a failed payment and a refund (steps below).

## Set up (one time)

You need a computer with Node.js 22 and the Firebase CLI (`npm install -g firebase-tools`, then `firebase login`).

1. **Blaze plan.** Cloud Functions need the Firebase project `al-ibada` on the pay-as-you-go Blaze plan (Firebase console → Usage and billing). Small use normally stays inside the free allowance, but set a budget alert.
2. **Razorpay test keys.** Razorpay Dashboard, in *Test mode* → Account & Settings → API keys → generate a key. Keep the secret private.
3. **Secrets.** In this `server` folder run, and paste each value when asked:
   ```
   firebase functions:secrets:set RAZORPAY_KEY_ID
   firebase functions:secrets:set RAZORPAY_KEY_SECRET
   firebase functions:secrets:set RAZORPAY_WEBHOOK_SECRET
   ```
   The webhook secret is any long random text you choose; you will type the same text into Razorpay in step 6.
4. **Deploy.**
   ```
   cd functions && npm ci && cd ..
   firebase deploy --only functions:relief
   ```
   When it asks for `RELIEF_ALLOWED_ORIGINS`, keep the default (`https://hadiabidameri.github.io,https://localhost,capacitor://localhost`) unless the website moves to another address.
   The deploy prints the function address, for example `https://asia-south1-al-ibada.cloudfunctions.net/reliefApi`.
5. **Tell the app.** In Al Ibada → Relief admin → Home → **Start** (or **Continue**), open the step *Connect the payment server*, paste the address and save it. Press **Check connection**: it should say *Test keys* and *Webhook secret: Set*.
6. **Webhook.** Razorpay Dashboard (Test mode) → Account & Settings → Webhooks → Add new webhook:
   - URL: the address from step 4 followed by `/webhook/razorpay`
   - Secret: the same text as `RAZORPAY_WEBHOOK_SECRET`
   - Events: `payment.authorized`, `payment.captured`, `payment.failed`, `order.paid`, `refund.processed`, `refund.failed`
7. **Security rules.** Publish the latest `firestore.rules` (Firebase console → Firestore → Rules).
8. **Test.** While the server has test keys, only Relief managers can pay, and every payment is marked as a test, never counted and never shown on the supporters list. As a manager, open Relief, choose an amount, press **Continue**, then *Make a test payment*. Use Razorpay's test cards or UPI to try a successful payment and a failed one. Then in Relief admin → Donations → *Test payments*, refund one. When all three work, record *Payment server deployed and tested*.

## Going live

Only after the three paperwork checks above are really done:

1. Generate **live** API keys in Razorpay (Live mode), set `RAZORPAY_KEY_ID` and `RAZORPAY_KEY_SECRET` again with the live values, set up the same webhook in **Live mode**, and deploy again.
2. In Relief admin → Home → **Continue**: mark each step as done with its proof, check the connection says *Live keys*, then press **Open donations**. The security rules refuse "live" unless every check is recorded and the server address starts with `https://`.
3. To stop donations at any time, press **Close donations**. Refunds still work while closed.

## Optional clean-up

In the Firebase console → Firestore → TTL policies, you can add policies on the field `exp` for the collections
`relief_idem`, `relief_rate` and `relief_events`, so old retry keys, rate counters and webhook ids are removed automatically.

## Tests

The tests run the same server code against the Firebase emulator and a fake Razorpay that uses real HMAC signatures:

```
# in another terminal: firebase emulators:start --only auth,firestore --project al-ibada  (with the site's firestore.rules)
cd server/functions && npm ci
node ../test/run-tests.js
```

They check refused requests, retries, forged signatures, repeated and badly signed webhooks, failed then successful
payments, amount mismatches, second payments, late webhooks, refunds (pending, processed, failed, made in the
Razorpay dashboard), test keys, rate limits, and that the app cannot read or change server-only records.
