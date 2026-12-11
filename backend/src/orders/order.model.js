const mongoose =  require('mongoose');

const orderItemSchema = new mongoose.Schema({
    productId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Book',
    },
    title: {
        type: String,
        required: true,
    },
    price: {
        type: Number,
        required: true,
        min: 0,
    },
    image: String,
    quantity: {
        type: Number,
        default: 1,
        min: 1,
    },
}, { _id: false });

const orderSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
    },
    email:{
        type: String,
        required: true,
    },
    address: {
        street: {
            type: String,
            required: true,
        },
        city: {
            type: String,
            required: true,
        },
        country: String,
        state: String,
        zipcode: String,
    },
    phone: {
        type: String,
        required: true,
    },
    productIds:[
        {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Book',
            required: true,
        }
    ],
    items: [orderItemSchema],
    status: {
        type: String,
        enum: ['processing', 'shipped', 'delivered', 'cancelled'],
        default: 'processing',
    },
    totalPrice: {
        type: Number,
        required: true,
    },
    currency: {
        type: String,
        enum: ['INR'],
        default: 'INR',
    },
    paymentMethod: {
        type: String,
        enum: ['cash_on_delivery', 'stripe', 'demo'],
        default: 'cash_on_delivery',
    },
    paymentStatus: {
        type: String,
        enum: ['pending', 'paid', 'failed'],
        default: 'pending',
    },
    stripeCheckoutSessionId: String,
    stripePaymentIntentId: String,
}, {
    timestamps: true,
})

const Order =  mongoose.model('Order', orderSchema);

module.exports = Order;