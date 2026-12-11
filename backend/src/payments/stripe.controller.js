const Stripe = require("stripe");
const mongoose = require("mongoose");
const Order = require("../orders/order.model");
const { loadOrderDetails } = require("../orders/order.service");
const { toMinorUnits } = require("../orders/order.utils");

let stripeClient;

const getStripeClient = () => {
  if (!process.env.STRIPE_SECRET_KEY) {
    const error = new Error("Stripe is not configured. Set STRIPE_SECRET_KEY on the backend.");
    error.statusCode = 503;
    throw error;
  }

  if (!stripeClient) {
    stripeClient = new Stripe(process.env.STRIPE_SECRET_KEY);
  }
  return stripeClient;
};

const getFrontendOrigin = () => {
  const configuredUrl = process.env.FRONTEND_URL || "http://localhost:5173";
  try {
    const url = new URL(configuredUrl);
    if (!["http:", "https:"].includes(url.protocol)) throw new Error();
    return url.origin;
  } catch {
    const error = new Error("FRONTEND_URL must be a valid HTTP or HTTPS URL.");
    error.statusCode = 500;
    throw error;
  }
};

const createStripeCheckoutSession = async (req, res) => {
  let order;
  try {
    const stripe = getStripeClient();
    const details = await loadOrderDetails(req.body);
    if (toMinorUnits(details.totalPrice) < 50) {
      return res.status(400).json({ message: "The order total must be at least ₹0.50 for online payment." });
    }

    order = await Order.create({
      ...details,
      paymentMethod: "stripe",
      paymentStatus: "pending",
    });

    const frontendOrigin = getFrontendOrigin();
    const session = await stripe.checkout.sessions.create({
      mode: "payment",
      customer_email: order.email,
      client_reference_id: String(order._id),
      line_items: order.items.map((item) => ({
        quantity: item.quantity,
        price_data: {
          currency: order.currency.toLowerCase(),
          unit_amount: toMinorUnits(item.price),
          product_data: { name: item.title.slice(0, 255) },
        },
      })),
      metadata: { orderId: String(order._id) },
      payment_intent_data: { metadata: { orderId: String(order._id) } },
      success_url: `${frontendOrigin}/payment/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${frontendOrigin}/checkout?payment=cancelled`,
    });

    order.stripeCheckoutSessionId = session.id;
    await order.save();
    return res.status(201).json({ url: session.url });
  } catch (error) {
    if (order?._id) {
      try {
        await Order.deleteOne({ _id: order._id, paymentStatus: "pending" });
      } catch (cleanupError) {
        console.error("Failed to remove incomplete Stripe order", cleanupError);
      }
    }
    console.error("Error creating Stripe checkout session", error);
    return res.status(error.statusCode || 500).json({
      message: error.statusCode ? error.message : "Unable to start secure checkout",
    });
  }
};

const findOrderForSession = async (session) => {
  const orderId = session?.metadata?.orderId;
  if (
    session?.mode !== "payment" ||
    typeof session.id !== "string" ||
    typeof orderId !== "string" ||
    session.client_reference_id !== orderId ||
    !mongoose.isValidObjectId(orderId)
  ) {
    const error = new Error("Stripe session metadata is invalid");
    error.statusCode = 400;
    throw error;
  }

  const order = await Order.findOne({ _id: orderId, stripeCheckoutSessionId: session.id });
  if (!order) {
    const error = new Error("Order for Stripe session was not found");
    error.statusCode = 404;
    throw error;
  }

  if (
    session.currency !== order.currency.toLowerCase() ||
    session.amount_total !== toMinorUnits(order.totalPrice)
  ) {
    const error = new Error("Stripe session does not match the stored order");
    error.statusCode = 409;
    throw error;
  }
  return order;
};

const syncSessionPaymentStatus = async (session, eventType) => {
  const order = await findOrderForSession(session);
  let paymentStatus;

  if (session.status === "complete" && session.payment_status === "paid") {
    paymentStatus = "paid";
  } else if (session.status === "expired" || eventType === "checkout.session.async_payment_failed") {
    paymentStatus = "failed";
  } else {
    paymentStatus = "pending";
  }

  const update = { paymentStatus };
  if (paymentStatus === "paid") {
    update.stripePaymentIntentId = typeof session.payment_intent === "string"
      ? session.payment_intent
      : session.payment_intent?.id;
  }

  await Order.updateOne(
    {
      _id: order._id,
      stripeCheckoutSessionId: session.id,
      paymentStatus: "pending",
    },
    { $set: update }
  );
  const currentOrder = await Order.findById(order._id).select("paymentStatus");
  return currentOrder.paymentStatus;
};

const handleStripeWebhook = async (req, res) => {
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!webhookSecret) {
    return res.status(503).json({ message: "Stripe webhook is not configured." });
  }

  let event;
  try {
    event = getStripeClient().webhooks.constructEvent(
      req.body,
      req.headers["stripe-signature"],
      webhookSecret
    );
  } catch (error) {
    console.error("Stripe webhook signature verification failed", error.message);
    return res.status(error.statusCode || 400).json({ message: "Invalid Stripe webhook signature." });
  }

  try {
    const session = event.data.object;
    if (
      event.type === "checkout.session.completed" ||
      event.type === "checkout.session.async_payment_succeeded" ||
      event.type === "checkout.session.async_payment_failed" ||
      event.type === "checkout.session.expired"
    ) {
      await syncSessionPaymentStatus(session, event.type);
    }
    return res.status(200).json({ received: true });
  } catch (error) {
    console.error("Failed to process Stripe webhook event", error);
    return res.status(error.statusCode || 500).json({ message: "Failed to process Stripe webhook." });
  }
};

const getStripeSessionStatus = async (req, res) => {
  try {
    const { sessionId } = req.params;
    if (!/^cs_(test|live)_[A-Za-z0-9]+$/.test(sessionId)) {
      return res.status(400).json({ message: "Invalid Stripe session ID." });
    }

    const session = await getStripeClient().checkout.sessions.retrieve(sessionId);
    const paymentStatus = await syncSessionPaymentStatus(session);
    return res.status(200).json({ paymentStatus });
  } catch (error) {
    console.error("Error checking Stripe payment status", error);
    return res.status(error.statusCode || 500).json({
      message: error.statusCode ? error.message : "Unable to check payment status",
    });
  }
};

module.exports = {
  createStripeCheckoutSession,
  getStripeSessionStatus,
  handleStripeWebhook,
};
