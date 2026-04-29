# Payment demo — documentation

## 1. Integration steps

### Prerequisites

- **Node.js** (v18+ recommended).
- **Stripe** test keys: publishable (`pk_test_…`), secret (`sk_test_…`) — [Dashboard → Developers → API keys](https://dashboard.stripe.com/).
- **Razorpay** test keys: Key ID (`rzp_test_…`), Key Secret — Razorpay Dashboard.

### Setup

1. Copy environment template and fill keys:

   ```bash
   copy .env.example .env
   ```

   Set `STRIPE_PUBLISHABLE_KEY`, `STRIPE_SECRET_KEY`, `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, and optionally `PORT`.

2. Install dependencies and verify env shape (does not print secrets):

   ```bash
   npm install
   npm run verify
   ```

3. Start the server:

   ```bash
   npm start
   ```

4. Open the app in the browser at **`http://localhost:<PORT>/`** (default port **3000**). Do **not** open `index.html` via `file://`; the UI loads config from **`GET /api/public-config`** and payment APIs must be same-origin or reachable via the configured base URL.

### What each piece does

| Piece | Role |
|--------|------|
| **`server.js`** | Express app: loads `.env`, exposes `/health`, `/api/public-config`, `POST /stripe/create-payment-intent`, `POST /razorpay/create-order`, `POST /stripe/refund`, serves `public/`. |
| **Stripe (server)** | Creates a **PaymentIntent** (₹499 → `49900` paise, `inr`) with automatic payment methods enabled; returns `client_secret` to the browser. |
| **Stripe (browser)** | Stripe.js initializes with **publishable key only**; Card Element mounts in a modal; **`confirmCardPayment`** completes the intent. |
| **Razorpay (server)** | Creates an **order** with the same amount in paise and `INR`. |
| **Razorpay (browser)** | Loads Razorpay Checkout script; opens checkout with `order_id`, amount, currency, and client-side Key ID. |

### Optional checks

- **`GET /health`** — confirms the server is up (includes `port` in JSON).
- **`npm run verify`** — validates that required env vars exist and match expected prefixes.

---

## 2. Stripe vs Razorpay

| Topic | Stripe | Razorpay |
|--------|--------|----------|
| **Primary model here** | **PaymentIntent** created on the server; client confirms with **client secret** + card (Elements). | **Order** created on the server; client opens **Razorpay Checkout** with **order_id** + Key ID. |
| **Secret vs public** | **Secret key** (`sk_test_…`) only on server. **Publishable key** (`pk_test_…`) in browser — loaded via `/api/public-config`, not hardcoded as a secret. | **Key ID** is public in checkout options; **Key Secret** stays on the server for order creation. |
| **Currency / amount** | Amount in **smallest currency unit** (paise for INR); `currency: "inr"`. | Amount in **paise**; `currency: "INR"` for orders. |
| **UI in this demo** | Custom **modal** + Stripe **Card Element** (hosted fields). | Razorpay’s **hosted modal** (`checkout.js`). |
| **Success / cancel** | Success → redirect with query param; closing Stripe modal without paying → same “cancel” idea as Razorpay dismiss (`failure.html`). | Success in `handler`; dismiss in `modal.ondismiss` → `failure.html`. |
| **Refunds** | Example route: **`POST /stripe/refund`** with `{ paymentIntentId }`. | Not implemented in this scaffold (would use Razorpay refund APIs separately). |

**When to prefer which (conceptually):** Stripe is common for global cards and a unified API; Razorpay is oriented toward India-centric payments and local methods. This repo uses **both** side by side for comparison and demos.

---

## 3. Challenges and learnings

### Technical

- **Publishable vs secret (Stripe)** — The browser must use **`pk_test_…`** only. Putting a **secret** key in frontend code is unsafe and breaks the intended flow. Publishable keys cannot be derived from the secret key; they must be copied from the Dashboard.
- **Serving the app** — Relative API paths (`/api/...`) fail when the page is opened as **`file://`**. The app expects **`http(s)`** to the same host as the API (or an explicit base URL for local dev).
- **Environment drift** — Shell `PORT` vs `.env` `PORT`: the server preserves `PORT` if set before loading dotenv so one-off port overrides work.
- **Port already in use** — A second `npm start` fails until the previous process is stopped or `PORT` is changed.

### Product / UX

- **Modal parity** — Razorpay ships its own checkout UI; Stripe here uses **Elements** inside a **custom modal** so the interaction feels similar (overlay, dismiss, redirect on cancel).
- **Demo vs production** — Success pages here assume **client-side** redirect after payment. Production apps should **verify payments server-side** (e.g. Stripe webhooks, Razorpay signature verification) before fulfilling orders.

### Learnings

- **Single amount source** — Keeping **₹499** as `49900` paise in both integrations avoids mismatches between providers.
- **Minimal surface** — Exposing only **`stripePublishableKey`** and **`razorpayKeyId`** from `/api/public-config` avoids leaking secrets while still letting the client initialize checkout.
- **Operational** — `npm run verify` catches missing keys early before a live demo.

---

*Last updated for the payment-demo scaffold; adjust URLs and Dashboard paths if your Stripe/Razorpay account regions differ.*
