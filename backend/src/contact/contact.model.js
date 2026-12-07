const mongoose = require('mongoose');

const contactMessageSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
        trim: true,
        minlength: 2,
        maxlength: 100,
    },
    email: {
        type: String,
        required: true,
        trim: true,
        lowercase: true,
        maxlength: 254,
        match: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
    },
    message: {
        type: String,
        required: true,
        trim: true,
        minlength: 5,
        maxlength: 5000,
    },
    status: {
        type: String,
        enum: ['new', 'read', 'replied'],
        default: 'new',
    },
}, { timestamps: true });

contactMessageSchema.index({ createdAt: -1, _id: -1 });

module.exports = mongoose.model('ContactMessage', contactMessageSchema);