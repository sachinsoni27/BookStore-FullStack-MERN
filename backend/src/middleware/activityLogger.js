const Activity = require('../models/activity.model');

const sanitizePath = (path) => path
    .split('?')[0]
    .replace(/\/[^/]+@[^/]+/g, '/:email')
    .replace(/\/[a-f\d]{24}(?=\/|$)/gi, '/:id');

const activityLogger = (req, res, next) => {
    if (req.originalUrl.split('?')[0] === '/api/activity/events') {
        return next();
    }

    res.on('finish', () => {
        const verifiedUser = req.user;
        const requestActor = [req.body?.email, req.params?.email, req.body?.username]
            .find((value) => typeof value === 'string');
        const actorLabel = (verifiedUser?.username || requestActor || 'anonymous').slice(0, 200);

        Activity.create({
            action: `${req.method} ${sanitizePath(req.originalUrl)}`,
            actorId: verifiedUser?.id,
            actorLabel,
            actorRole: verifiedUser?.role,
            actorSource: verifiedUser ? 'verified-token' : actorLabel === 'anonymous' ? 'anonymous' : 'request',
            method: req.method,
            path: sanitizePath(req.originalUrl),
            statusCode: res.statusCode,
            succeeded: res.statusCode < 400,
        }).catch((error) => {
            console.error('Failed to store API activity', error);
        });
    });

    next();
};

module.exports = activityLogger;