const path = require("path");
const savedPort = process.env.PORT;
require("dotenv").config({ path: path.join(__dirname, ".env"), override: true });
if (savedPort !== undefined) process.env.PORT = savedPort;

const express = require("express");
const cors = require("cors");
const Stripe = require("stripe");
const Razorpay = require("razorpay");

const stripeSecret = process.env.STRIPE_SECRET_KEY;
const stripe = stripeSecret ? new Stripe(stripeSecret) : null;
const rk = process.env.RAZORPAY_KEY_ID;
const rs = process.env.RAZORPAY_KEY_SECRET;
const razorpay = rk && rs ? new Razorpay({ key_id: rk, key_secret: rs }) : null;

const app = express();
const port = Number(process.env.PORT) || 3000;

app.use(cors());
app.use(express.json());

const err = (res, code, msg) => res.status(code).json({ error: msg });

app.get("/health", (_, res) => res.json({ status: "ok", port }));

app.get("/api/public-config", (_, res) =>
  res.json({
    stripePublishableKey: (process.env.STRIPE_PUBLISHABLE_KEY || "").trim(),
    razorpayKeyId: (process.env.RAZORPAY_KEY_ID || "").trim(),
  })
);

app.post("/stripe/create-payment-intent", async (req, res) => {
  try {
    if (!stripe) return err(res, 500, "Set STRIPE_SECRET_KEY in .env");
    const pi = await stripe.paymentIntents.create({
      amount: 49900,
      currency: "inr",
      automatic_payment_methods: { enabled: true },
    });
    res.json({ clientSecret: pi.client_secret });
  } catch (e) {
    err(res, 500, e.message);
  }
});

app.post("/razorpay/create-order", async (req, res) => {
  try {
    if (!razorpay) return err(res, 500, "Set RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET in .env");
    const order = await razorpay.orders.create({
      amount: 49900,
      currency: "INR",
      receipt: `receipt_${Date.now()}`,
    });
    res.json(order);
  } catch (e) {
    err(res, 500, e.message);
  }
});

app.post("/stripe/refund", async (req, res) => {
  try {
    if (!stripe) return err(res, 500, "Set STRIPE_SECRET_KEY in .env");
    const refund = await stripe.refunds.create({ payment_intent: req.body.paymentIntentId });
    res.json({ refund: refund.id, status: refund.status });
  } catch (e) {
    err(res, 500, e.message);
  }
});

app.use(express.static(path.join(__dirname, "public")));

const server = app.listen(port, () => {
  console.log(`\n  http://localhost:${port}/  (health: /health)\n`);
  if (!(process.env.STRIPE_PUBLISHABLE_KEY || "").trim()) {
    console.warn("  Add STRIPE_PUBLISHABLE_KEY (pk_test_…) to .env for Stripe UI.\n");
  }
});

server.on("error", (e) => {
  console.error(e.code === "EADDRINUSE" ? `\nPort ${port} in use — close other process or change PORT in .env\n` : e);
  process.exit(1);
});
