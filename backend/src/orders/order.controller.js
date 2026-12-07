const Order = require("./order.model");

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

    const order = await Order.findByIdAndUpdate(
      orderId,
      { $set: { status } },
      { new: true, runValidators: true }
    );

    if (!order) {
      return res.status(404).json({ message: "Order not found" });
    }

    res.status(200).json(order);
  } catch (error) {
    console.error("Error updating order status", error);
    const status = error.name === "CastError" ? 400 : 500;
    res.status(status).json({ message: status === 400 ? "Invalid order ID" : "Failed to update order status" });
  }
};

const createAOrder = async (req, res) => {
  try {
    const newOrder =  await Order(req.body);
    const savedOrder = await newOrder.save();
    res.status(200).json(savedOrder);
  } catch (error) {
    console.error("Error creating order", error);
    const status = error.name === "ValidationError" || error.name === "CastError" ? 400 : 500;
    res.status(status).json({ message: status === 400 ? "Invalid order data" : "Failed to create order" });
  }
};

const getOrderByEmail = async (req, res) => {
  try {
    const {email} = req.params;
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

    if (!email) {
      return res.status(400).json({ message: "Email is required" });
    }

    const order = await Order.findOneAndUpdate(
      { _id: orderId, email, status: { $ne: "cancelled" } },
      { $set: { status: "cancelled" } },
      { new: true, runValidators: true }
    );

    if (!order) {
      const existingOrder = await Order.exists({ _id: orderId, email });
      return res.status(existingOrder ? 409 : 404).json({
        message: existingOrder ? "Order is already cancelled" : "Order not found",
      });
    }

    res.status(200).json(order);
  } catch (error) {
    console.error("Error cancelling order", error);
    const status = error.name === "CastError" ? 400 : 500;
    res.status(status).json({ message: status === 400 ? "Invalid order ID" : "Failed to cancel order" });
  }
}

module.exports = {
  createAOrder,
  getOrderByEmail,
  cancelOrder,
  getAllOrders,
  updateOrderStatus,
};
