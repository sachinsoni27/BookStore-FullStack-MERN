const express = require('express');
const { createAOrder, createDemoOrder, getOrderByEmail, cancelOrder, getAllOrders, updateOrderStatus } = require('./order.controller');
const { createStripeCheckoutSession } = require("../payments/stripe.controller");
const verifyAdminToken = require('../middleware/verifyAdminToken');

const router =  express.Router();

// create order endpoint
router.post("/", createAOrder);
router.post("/demo/checkout", createDemoOrder);
router.post("/stripe/checkout", createStripeCheckoutSession);
router.get("/admin", verifyAdminToken, getAllOrders);
router.patch("/:orderId/status", verifyAdminToken, updateOrderStatus);

// get orders by user email 
router.get("/email/:email", getOrderByEmail);
router.patch("/:orderId/cancel", cancelOrder);

module.exports = router;