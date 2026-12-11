const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const objectIdPattern = /^[a-f\d]{24}$/i;

const toMinorUnits = (price) => {
  const amount = Number(price);
  if (!Number.isFinite(amount) || amount < 0) {
    throw new Error("Book price is invalid");
  }

  return Math.round((amount + Number.EPSILON) * 100);
};

const buildOrderDetails = (body, books) => {
  const name = typeof body?.name === "string" ? body.name.trim() : "";
  const email = typeof body?.email === "string" ? body.email.trim().toLowerCase() : "";
  const phone = typeof body?.phone === "string" ? body.phone.trim() : "";
  const address = body?.address || {};
  const street = typeof address.street === "string" ? address.street.trim() : "";
  const city = typeof address.city === "string" ? address.city.trim() : "";
  const productIds = body?.productIds;

  if (!name || name.length > 120 || !emailPattern.test(email) || email.length > 254 || !phone || phone.length > 30) {
    throw new Error("Enter valid customer and contact details");
  }

  if (!street || street.length > 200 || !city || city.length > 100) {
    throw new Error("Enter a valid delivery address");
  }

  if (
    !Array.isArray(productIds) ||
    productIds.length === 0 ||
    productIds.length > 50 ||
    productIds.some((id) => typeof id !== "string" || !objectIdPattern.test(id)) ||
    new Set(productIds.map((id) => id.toLowerCase())).size !== productIds.length
  ) {
    throw new Error("Select valid books to place your order");
  }

  const booksById = new Map(books.map((book) => [String(book._id).toLowerCase(), book]));
  if (booksById.size !== productIds.length || productIds.some((id) => !booksById.has(id.toLowerCase()))) {
    throw new Error("One or more books are no longer available");
  }

  const items = productIds.map((id) => {
    const book = booksById.get(id.toLowerCase());
    const amount = toMinorUnits(book.newPrice);
    return {
      productId: book._id,
      title: book.title,
      price: amount / 100,
      image: book.coverImage || "",
      quantity: 1,
    };
  });
  const totalMinorUnits = items.reduce((total, item) => total + toMinorUnits(item.price), 0);

  return {
    name,
    email,
    address: {
      street,
      city,
      country: typeof address.country === "string" ? address.country.trim() : "",
      state: typeof address.state === "string" ? address.state.trim() : "",
      zipcode: typeof address.zipcode === "string" ? address.zipcode.trim() : "",
    },
    phone,
    productIds: items.map((item) => item.productId),
    items,
    totalPrice: totalMinorUnits / 100,
    currency: "INR",
  };
};

module.exports = { buildOrderDetails, toMinorUnits };
