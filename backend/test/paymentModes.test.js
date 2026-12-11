const test = require("node:test");
const assert = require("node:assert/strict");
const { isDemoPaymentEnabled } = require("../src/payments/paymentModes");

test("enables demo payments by default outside production and disables them in production", () => {
  const originalNodeEnv = process.env.NODE_ENV;
  const originalDemoSetting = process.env.ENABLE_DUMMY_PAYMENTS;

  try {
    delete process.env.NODE_ENV;
    delete process.env.ENABLE_DUMMY_PAYMENTS;
    assert.equal(isDemoPaymentEnabled(), true);

    process.env.NODE_ENV = "production";
    assert.equal(isDemoPaymentEnabled(), false);

    process.env.NODE_ENV = "development";
    process.env.ENABLE_DUMMY_PAYMENTS = "false";
    assert.equal(isDemoPaymentEnabled(), false);
  } finally {
    if (originalNodeEnv === undefined) delete process.env.NODE_ENV;
    else process.env.NODE_ENV = originalNodeEnv;
    if (originalDemoSetting === undefined) delete process.env.ENABLE_DUMMY_PAYMENTS;
    else process.env.ENABLE_DUMMY_PAYMENTS = originalDemoSetting;
  }
});
