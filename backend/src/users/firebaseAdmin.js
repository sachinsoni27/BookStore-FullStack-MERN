const { applicationDefault, getApps, initializeApp } = require('firebase-admin/app');
const { getAuth } = require('firebase-admin/auth');

const appName = 'bookstore-admin';

const getFirebaseAdminAuth = () => {
    const projectId = process.env.FIREBASE_PROJECT_ID;
    if (!projectId) {
        throw new Error('FIREBASE_PROJECT_ID is required for customer account management.');
    }

    const app = getApps().find((registeredApp) => registeredApp.name === appName)
        || initializeApp({
            credential: applicationDefault(),
            projectId,
        }, appName);

    return getAuth(app);
};

module.exports = getFirebaseAdminAuth;
