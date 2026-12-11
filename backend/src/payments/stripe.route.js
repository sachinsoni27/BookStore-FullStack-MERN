const express = require("express");
const { getStripeSessionStatus, handleStripeWebhook } = require("./stripe.controller");

const router = express.Router();

router.post("/webhook", express.raw({ type: "application/json" }), handleStripeWebhook);
router.get("/sessions/:sessionId", getStripeSessionStatus);

module.exports = router;
