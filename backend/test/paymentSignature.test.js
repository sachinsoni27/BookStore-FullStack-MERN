const test = require("node:test");
const assert = require("node:assert/strict");
const crypto = require("node:crypto");
const { isValidRazorpaySignature } = require("../src/orders/paymentSignature");

const secret = "test-key-secret";
const orderId = "order_test123";
const paymentId = "pay_test456";
const signature = crypto
  .createHmac("sha256", secret)
  .update(`${orderId}|${paymentId}`)
  .digest("hex");

test("accepts a matching Razorpay payment signature", () => {
  assert.equal(isValidRazorpaySignature(orderId, paymentId, signature, secret), true);
});

test("rejects altered or malformed Razorpay payment signatures", () => {
  assert.equal(isValidRazorpaySignature(orderId, "pay_other", signature, secret), false);
  assert.equal(isValidRazorpaySignature(orderId, paymentId, "not-a-signature", secret), false);
  assert.equal(isValidRazorpaySignature(orderId, paymentId, signature, ""), false);
});
