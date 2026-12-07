const crypto = require('crypto');
const getFirebaseAdminAuth = require('./firebaseAdmin');

const createCustomerAccount = async (req, res) => {
    const displayName = typeof req.body?.displayName === 'string'
        ? req.body.displayName.trim()
        : '';
    const email = typeof req.body?.email === 'string'
        ? req.body.email.trim().toLowerCase()
        : '';

    if (!displayName || displayName.length > 100) {
        return res.status(400).json({ message: 'Name must be between 1 and 100 characters.' });
    }
    if (
        email.length > 254
        || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
    ) {
        return res.status(400).json({ message: 'Enter a valid email address.' });
    }

    let firebaseAuth;
    try {
        firebaseAuth = getFirebaseAdminAuth();
    } catch (error) {
        console.error('Firebase Admin SDK is not configured', error);
        return res.status(503).json({
            message: 'Customer account creation is unavailable. Configure Firebase Admin SDK credentials and project ID.',
        });
    }

    try {
        const user = await firebaseAuth.createUser({
            displayName,
            email,
            emailVerified: false,
            password: crypto.randomBytes(32).toString('hex'),
        });

        return res.status(201).json({
            user: {
                uid: user.uid,
                email: user.email,
                displayName: user.displayName,
            },
        });
    } catch (error) {
        if (error.code === 'auth/email-already-exists') {
            return res.status(409).json({ message: 'An account already exists for that email address.' });
        }
        if (['auth/invalid-email', 'auth/invalid-display-name', 'auth/invalid-password'].includes(error.code)) {
            return res.status(400).json({ message: 'Check the name and email address, then try again.' });
        }
        if (['app/invalid-credential', 'auth/insufficient-permission'].includes(error.code)) {
            console.error('Firebase Admin SDK credentials cannot create customer accounts', error);
            return res.status(503).json({
                message: 'Firebase Admin SDK credentials are invalid or lack permission to create users.',
            });
        }

        console.error('Failed to create Firebase customer account', error);
        return res.status(500).json({ message: 'Unable to create the customer account right now.' });
    }
};

module.exports = { createCustomerAccount };
