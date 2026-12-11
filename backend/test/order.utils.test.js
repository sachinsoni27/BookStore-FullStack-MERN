const test = require("node:test");
const assert = require("node:assert/strict");
const { buildOrderDetails, toMinorUnits } = require("../src/orders/order.utils");

const firstBookId = "64b000000000000000000001";
const secondBookId = "64b000000000000000000002";
const books = [
  { _id: firstBookId, title: "First book", newPrice: 12.34, coverImage: "first.jpg" },
  { _id: secondBookId, title: "Second book", newPrice: 5.5, coverImage: "second.jpg" },
];
const orderInput = {
  name: "Reader",
  email: "reader@example.com",
  phone: "+911234567890",
  address: { street: "1 Main Street", city: "Delhi", country: "India" },
  productIds: [firstBookId, secondBookId],
  totalPrice: 0.01,
  items: [{ title: "Tampered item", price: 0.01 }],
};

test("builds INR order items and total from current catalog prices", () => {
  const details = buildOrderDetails(orderInput, books);

  assert.equal(details.totalPrice, 17.84);
  assert.equal(details.currency, "INR");
  assert.deepEqual(details.items.map(({ title, price }) => ({ title, price })), [
    { title: "First book", price: 12.34 },
    { title: "Second book", price: 5.5 },
  ]);
});

test("rejects missing catalog books and malformed product IDs", () => {
  assert.throws(() => buildOrderDetails(orderInput, books.slice(0, 1)), /no longer available/);
  assert.throws(() => buildOrderDetails({ ...orderInput, productIds: ["not-an-id"] }, books), /valid books/);
});

test("converts rupee amounts to paise without floating point drift", () => {
  assert.equal(toMinorUnits(12.34), 1234);
  assert.equal(toMinorUnits(12.345), 1235);
  assert.throws(() => toMinorUnits(-1), /invalid/);
});
