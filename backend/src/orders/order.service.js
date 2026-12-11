const Book = require("../books/book.model");
const { buildOrderDetails } = require("./order.utils");

const loadOrderDetails = async (body) => {
  const productIds = body?.productIds;
  if (!Array.isArray(productIds) || productIds.length === 0 || productIds.length > 50) {
    throw Object.assign(new Error("Select valid books to place your order"), { statusCode: 400 });
  }
  if (
    productIds.some((id) => typeof id !== "string" || !/^[a-f\d]{24}$/i.test(id)) ||
    new Set(productIds.map((id) => id.toLowerCase())).size !== productIds.length
  ) {
    throw Object.assign(new Error("Select valid books to place your order"), { statusCode: 400 });
  }

  const books = await Book.find({ _id: { $in: productIds } })
    .select("title newPrice coverImage")
    .lean();
  try {
    return buildOrderDetails(body, books);
  } catch (error) {
    throw Object.assign(error, { statusCode: 400 });
  }
};

module.exports = { loadOrderDetails };
