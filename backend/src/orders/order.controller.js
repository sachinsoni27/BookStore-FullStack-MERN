const Order = require("./order.model");
const { loadOrderDetails } = require("./order.service");
const { isDemoPaymentEnabled } = require("../payments/paymentModes");

const getAllOrders = async (req, res) => {
  try {
    const orders = await Order.find().sort({ createdAt: -1 });
    res.status(200).json(orders);
  } catch (error) {
    console.error("Error fetching all orders", error);
    res.status(500).json({ message: "Failed to fetch orders" });
  }
};

const updateOrderStatus = async (req, res) => {
  try {
    const { orderId } = req.params;
    const { status } = req.body || {};
    const allowedStatuses = Order.schema.path('status').enumValues;

    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({ message: "Invalid order status" });
    }

    const order = await Order.findById(orderId);

    if (!order) {
      return res.status(404).json({ message: "Order not found" });
    }

    if (
      order.paymentMethod === "stripe" &&
      order.paymentStatus !== "paid" &&
      ["shipped", "delivered"].includes(status)
    ) {
      return res.status(409).json({ message: "A Stripe order cannot be fulfilled before payment completes." });
    }

    if (order.paymentMethod === "stripe" && order.paymentStatus === "pending" && status === "cancelled") {
      return res.status(409).json({ message: "A Stripe order cannot be cancelled while its checkout session is active." });
    }

    if (order.paymentMethod === "stripe" && order.paymentStatus === "paid" && status === "cancelled") {
      return res.status(409).json({ message: "Paid online orders require a refund before they can be cancelled." });
    }

    order.status = status;
    if (status === "delivered" && order.paymentMethod !== "stripe") {
      order.paymentStatus = "paid";
    }
    await order.save();
    res.status(200).json(order);
  } catch (error) {
    console.error("Error updating order status", error);
    const status = error.name === "CastError" ? 400 : 500;
    res.status(status).json({ message: status === 400 ? "Invalid order ID" : "Failed to update order status" });
  }
};

const createAOrder = async (req, res) => {
  try {
    const orderDetails = await loadOrderDetails(req.body);
    const savedOrder = await Order.create({
      ...orderDetails,
      paymentMethod: "cash_on_delivery",
      paymentStatus: "pending",
    });
    res.status(201).json(savedOrder);
  } catch (error) {
    console.error("Error creating order", error);
    const status = error.statusCode || (
      error.name === "ValidationError" ||
      error.name === "CastError" ||
      error.name === "Error"
        ? 400
        : 500
    );
    res.status(status).json({ message: status === 400 ? error.message : "Failed to create order" });
  }
};

const createDemoOrder = async (req, res) => {
  if (!isDemoPaymentEnabled()) {
    return res.status(404).json({ message: "Demo payment is disabled." });
  }

  try {
    const orderDetails = await loadOrderDetails(req.body);
    const savedOrder = await Order.create({
      ...orderDetails,
      paymentMethod: "demo",
      paymentStatus: "paid",
    });
    return res.status(201).json({
      orderId: savedOrder._id,
      paymentStatus: savedOrder.paymentStatus,
      message: "Demo payment completed. No real money was charged.",
    });
  } catch (error) {
    console.error("Error creating demo payment order", error);
    const status = error.statusCode || (
      error.name === "ValidationError" ||
      error.name === "CastError" ||
      error.name === "Error"
        ? 400
        : 500
    );
    return res.status(status).json({ message: status === 400 ? error.message : "Failed to create demo order" });
  }
};

const getOrderByEmail = async (req, res) => {
  try {
    const email = req.params.email.trim().toLowerCase();
    const orders = await Order.find({email}).sort({createdAt: -1});
    if(!orders) {
      return res.status(404).json({ message: "Order not found" });
    }
    res.status(200).json(orders);
  } catch (error) {
    console.error("Error fetching orders", error);
    res.status(500).json({ message: "Failed to fetch order" });
  }
}

const cancelOrder = async (req, res) => {
  try {
    const { orderId } = req.params;
    const email = req.body?.email;

    if (typeof email !== "string" || !email.trim()) {
      return res.status(400).json({ message: "Email is required" });
    }

    const normalizedEmail = email.trim().toLowerCase();
    const order = await Order.findOne({ _id: orderId, email: normalizedEmail, status: { $ne: "cancelled" } });

    if (!order) {
      const existingOrder = await Order.exists({ _id: orderId, email: normalizedEmail });
      return res.status(existingOrder ? 409 : 404).json({
        message: existingOrder ? "Order is already cancelled" : "Order not found",
      });
    }

    if (order.paymentMethod === "stripe" && order.paymentStatus !== "failed") {
      return res.status(409).json({ message: "Online orders cannot be cancelled here. Contact support for assistance." });
    }

    order.status = "cancelled";
    await order.save();
    res.status(200).json(order);
  } catch (error) {
    console.error("Error cancelling order", error);
    const status = error.name === "CastError" ? 400 : 500;
    res.status(status).json({ message: status === 400 ? "Invalid order ID" : "Failed to cancel order" });
  }
}

module.exports = {
  createAOrder,
  createDemoOrder,
  getOrderByEmail,
  cancelOrder,
  getAllOrders,
  updateOrderStatus,
};
