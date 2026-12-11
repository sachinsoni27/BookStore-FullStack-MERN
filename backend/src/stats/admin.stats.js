const mongoose = require('mongoose');
const express = require('express');
const Order = require('../orders/order.model');
const Book = require('../books/book.model');
const Activity = require('../models/activity.model');
const verifyAdminToken = require('../middleware/verifyAdminToken');
const router = express.Router();
const settledOrders = {
    $and: [
        {
            $or: [
                { paymentStatus: 'paid' },
                { paymentMethod: { $exists: false } },
            ],
        },
        { status: { $ne: 'cancelled' } },
    ],
};


// Function to calculate admin stats
router.get("/", verifyAdminToken, async (req, res) => {
    try {
        // 1. Total number of orders
        const totalOrders = await Order.countDocuments();

        // 2. Total sales (sum of all totalPrice from orders)
        const totalSales = await Order.aggregate([
            { $match: settledOrders },
            {
                $group: {
                    _id: null,
                    totalSales: { $sum: "$totalPrice" },
                }
            }
        ]);

        // 4. Trending books statistics: 
        const trendingBooksCount = await Book.aggregate([
            { $match: { trending: true } },  // Match only trending books
            { $count: "trendingBooksCount" }  // Return the count of trending books
        ]);
        
        // If you want just the count as a number, you can extract it like this:
        const trendingBooks = trendingBooksCount.length > 0 ? trendingBooksCount[0].trendingBooksCount : 0;

        // 5. Total number of books
        const totalBooks = await Book.countDocuments();

        const ordersToFulfill = await Order.countDocuments({
            $and: [
                {
                    $or: [
                        { paymentMethod: { $ne: 'stripe' } },
                        { paymentStatus: 'paid' },
                    ],
                },
                {
                    $or: [
                        { status: { $in: ['processing', 'shipped'] } },
                        { status: { $exists: false } },
                    ],
                },
            ],
        });

        const pageViewsLast24Hours = await Activity.countDocuments({
            action: 'page.view',
            createdAt: { $gte: new Date(Date.now() - 24 * 60 * 60 * 1000) },
        });

        const topCustomers = await Order.aggregate([
            { $match: settledOrders },
            {
                $group: {
                    _id: '$email',
                    name: { $first: '$name' },
                    totalOrders: { $sum: 1 },
                    totalSpent: { $sum: '$totalPrice' },
                    averageOrderValue: { $avg: '$totalPrice' },
                },
            },
            { $sort: { averageOrderValue: -1, totalSpent: -1 } },
            { $limit: 8 },
        ]);

        const ordersByStatus = await Order.aggregate([
            {
                $group: {
                    _id: { $ifNull: ['$status', 'processing'] },
                    count: { $sum: 1 },
                },
            },
            { $sort: { _id: 1 } },
        ]);

        // 6. Monthly sales (group by month and sum total sales for each month)
        const monthlySales = await Order.aggregate([
            {
                $group: {
                    _id: { $dateToString: { format: "%Y-%m", date: "$createdAt" } },  // Group by year and month
                    totalSales: {
                        $sum: {
                            $cond: [
                                {
                                    $and: [
                                        { $ne: ["$status", "cancelled"] },
                                        {
                                            $or: [
                                                { $eq: ["$paymentStatus", "paid"] },
                                                { $eq: [{ $type: "$paymentMethod" }, "missing"] },
                                            ],
                                        },
                                    ],
                                },
                                "$totalPrice",
                                0,
                            ],
                        },
                    },
                    totalOrders: { $sum: 1 }  // Count total orders for each month
                }
            },
            { $sort: { _id: 1 } }  
        ]);

        // Result summary
        res.status(200).json({  totalOrders,
            totalSales: totalSales[0]?.totalSales || 0,
            trendingBooks,
            totalBooks,
            ordersToFulfill,
            pageViewsLast24Hours,
            topCustomers,
            ordersByStatus,
            monthlySales, });
      
    } catch (error) {
        console.error("Error fetching admin stats:", error);
        res.status(500).json({ message: "Failed to fetch admin stats" });
    }
})

module.exports = router;