const express = require("express");
const app = express();
const cors = require("cors");

const mongoose = require("mongoose");
const port = process.env.PORT || 5000;
require('dotenv').config()
const activityLogger = require('./src/middleware/activityLogger');
const paymentRoutes = require("./src/payments/payment.route");

// middleware
app.use(cors({
    origin: (origin, callback) => {
        const isLocalDevelopmentOrigin =
            process.env.NODE_ENV !== "production" &&
            /^http:\/\/(localhost|127\.0\.0\.1):\d+$/.test(origin || "");
        const isAllowedOrigin =
            !origin ||
            origin === "http://localhost:5173" ||
            origin === "https://book-app-frontend-tau.vercel.app" ||
            isLocalDevelopmentOrigin;

        callback(null, isAllowedOrigin);
    },
    credentials: true
}))

app.use("/api/payments", paymentRoutes);
app.use(express.json());
app.use('/api', activityLogger);

// routes
const bookRoutes = require('./src/books/book.route');
const orderRoutes = require("./src/orders/order.route")
const userRoutes =  require("./src/users/user.route")
const adminRoutes = require("./src/stats/admin.stats")
const adminUserRoutes = require("./src/users/adminUser.route")
const activityRoutes = require('./src/activity/activity.route');
const contactRoutes = require('./src/contact/contact.route');
const newsletterRoutes = require('./src/newsletter/newsletter.route');

app.use("/api/books", bookRoutes)
app.use("/api/orders", orderRoutes)
app.use("/api/auth", userRoutes)
app.use("/api/admin", adminRoutes)
app.use("/api/admin/users", adminUserRoutes)
app.use("/api/activity", activityRoutes)
app.use("/api/contact", contactRoutes)
app.use("/api/newsletter", newsletterRoutes)

async function main() {
  await mongoose.connect(process.env.DB_URL);
  app.use("/", (req, res) => {
    res.send("Book Store Server is running!");
  });
}

main().then(() => console.log("Mongodb connect successfully!")).catch(err => console.log(err));

app.listen(port, () => {
  console.log(`Example app listening on port ${port}`);
});
