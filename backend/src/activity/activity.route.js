const express = require('express');
const Activity = require('../models/activity.model');

const router = express.Router();
const allowedActions = new Set([
    'cart.added',
    'cart.removed',
    'cart.cleared',
    'saved_book.added',
    'saved_book.removed',
    'saved_books.cleared',
    'page.view',
    'auth.signed_in',
    'auth.signed_out',
]);

router.post('/events', async (req, res) => {
    const { action, actorLabel, resourceId, resourceLabel } = req.body || {};

    if (!allowedActions.has(action)) {
        return res.status(400).json({ message: 'Invalid activity action' });
    }

    try {
        await Activity.create({
            action,
            actorLabel: typeof actorLabel === 'string' ? actorLabel.slice(0, 200) : 'anonymous',
            actorSource: typeof actorLabel === 'string' && actorLabel && actorLabel !== 'anonymous'
                ? 'request'
                : 'anonymous',
            method: 'CLIENT_EVENT',
            path: '/client',
            resourceId: typeof resourceId === 'string' ? resourceId.slice(0, 100) : undefined,
            resourceLabel: typeof resourceLabel === 'string' ? resourceLabel.slice(0, 200) : undefined,
            statusCode: 200,
            succeeded: true,
        });

        res.status(201).json({ message: 'Activity recorded' });
    } catch (error) {
        console.error('Failed to store client activity', error);
        res.status(500).json({ message: 'Failed to record activity' });
    }
});

module.exports = router;