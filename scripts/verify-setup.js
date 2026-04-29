// npm run verify — checks .env keys exist (values not printed).
const fs = require("fs");
const path = require("path");
const envPath = path.join(__dirname, "..", ".env");
if (!fs.existsSync(envPath)) {
  console.error("No .env — copy .env.example to .env");
  process.exit(1);
}
require("dotenv").config({ path: envPath, override: true });

const checks = [
  ["STRIPE_PUBLISHABLE_KEY", (v) => v?.startsWith("pk_test_")],
  ["STRIPE_SECRET_KEY", (v) => v?.startsWith("sk_test_")],
  ["RAZORPAY_KEY_ID", (v) => v?.startsWith("rzp_test_")],
  ["RAZORPAY_KEY_SECRET", (v) => v?.length > 8],
];

let ok = true;
for (const [name, valid] of checks) {
  if (!valid(process.env[name])) {
    console.error("Bad/missing:", name);
    ok = false;
  } else console.log("OK", name);
}
process.exit(ok ? 0 : 1);
