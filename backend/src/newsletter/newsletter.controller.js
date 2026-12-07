const NewsletterSubscriber = require('./newsletter.model');

const subscribeToNewsletter = async (req, res) => {
    const email = typeof req.body?.email === 'string'
        ? req.body.email.trim().toLowerCase()
        : '';

    if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        return res.status(400).json({ message: 'Please enter a valid email address.' });
    }

    try {
        await NewsletterSubscriber.create({ email });
    } catch (error) {
        if (error.code !== 11000) {
            if (error.name === 'ValidationError') {
                return res.status(400).json({ message: 'Please enter a valid email address.' });
            }

            console.error('Error saving newsletter subscription', error);
            return res.status(500).json({ message: 'Unable to subscribe right now. Please try again.' });
        }
    }

    return res.status(200).json({ message: 'Thanks for subscribing to our reading notes.' });
};

module.exports = { subscribeToNewsletter };
