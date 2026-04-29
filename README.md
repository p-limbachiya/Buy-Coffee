# Payment demo

A small **Express** app that demos **Stripe** (PaymentIntent + Card Element in a modal) and **Razorpay** (order + Checkout) for a fixed **₹499** “Buy Me a Coffee” flow. Intended for learning and presentations—not production.

## Requirements

- [Node.js](https://nodejs.org/) v18+
- Stripe test keys (`pk_test_…`, `sk_test_…`)
- Razorpay test keys (`rzp_test_…` Key ID + Key Secret)

## Quick start

```bash
git clone <your-repo-url>
cd payment-demo
copy .env.example .env
# Edit .env with your keys
npm install
npm run verify
npm start
```

Open **http://localhost:3000/** (or your `PORT`). Use the app over **HTTP** from this server—do not open `public/index.html` via `file://`.

## Scripts

| Command | Description |
|--------|-------------|
| `npm start` | Runs `node server.js` |
| `npm run verify` | Checks that `.env` keys exist and match expected prefixes (does not print secrets) |

## Project layout

| Path | Purpose |
|------|---------|
| `server.js` | API routes, Stripe/Razorpay SDK, static files |
| `public/index.html` | Landing page, Stripe modal, Razorpay checkout trigger |
| `public/common.css` | Shared styles |
| `public/success.html` / `failure.html` | Result pages |
| `scripts/verify-setup.js` | Env validation for `npm run verify` |
| `.env.example` | Template for environment variables |
| `DOCUMENTATION.md` | Integration steps, Stripe vs Razorpay, challenges & learnings |

## API (local)

- `GET /health` — Health check
- `GET /api/public-config` — Publishable Stripe key + Razorpay Key ID for the browser
- `POST /stripe/create-payment-intent` — Returns `{ clientSecret }`
- `POST /razorpay/create-order` — Returns Razorpay order JSON
- `POST /stripe/refund` — Body: `{ "paymentIntentId": "pi_..." }`

## Security notes

- Never commit **`.env`** (it is gitignored). Rotate keys if exposed.
- Only **publishable** Stripe keys belong in the client; **secret** keys stay on the server.

## More detail

See **[DOCUMENTATION.md](./DOCUMENTATION.md)** for integration steps, a Stripe vs Razorpay comparison, and notes on challenges and learnings.

## License

Use and modify as needed for demos and education.
