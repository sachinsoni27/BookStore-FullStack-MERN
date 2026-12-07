const mongoose = require('mongoose');

const activitySchema = new mongoose.Schema({
    action: {
        type: String,
        required: true,
    },
    actorId: String,
    actorLabel: {
        type: String,
        default: 'anonymous',
    },
    actorRole: String,
    actorSource: {
        type: String,
        enum: ['verified-token', 'request', 'anonymous'],
        required: true,
    },
    method: {
        type: String,
        required: true,
    },
    path: {
        type: String,
        required: true,
    },
    resourceId: String,
    resourceLabel: String,
    statusCode: Number,
    succeeded: Boolean,
}, { timestamps: true });

activitySchema.index({ createdAt: -1 });
activitySchema.index({ actorId: 1, createdAt: -1 });

const Activity = mongoose.model('Activity', activitySchema);

module.exports = Activity;