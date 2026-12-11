const express = require("express");
const stripeRoutes = require("./stripe.route");
const { isDemoPaymentEnabled } = require("./paymentModes");

const router = express.Router();

router.get("/methods", (req, res) => {
  res.status(200).json({
    stripe: Boolean(process.env.STRIPE_SECRET_KEY),
    demo: isDemoPaymentEnabled(),
  });
});

router.use("/stripe", stripeRoutes);

module.exports = router;
