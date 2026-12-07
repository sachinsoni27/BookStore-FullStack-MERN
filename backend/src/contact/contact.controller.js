const ContactMessage = require('./contact.model');

const createContactMessage = async (req, res) => {
    const { name, email, message } = req.body || {};

    if ([name, email, message].some((value) => typeof value !== 'string')) {
        return res.status(400).json({ message: 'Name, email, and message are required.' });
    }

    try {
        await ContactMessage.create({ name, email, message });
        res.status(201).json({ message: 'Your message was received.' });
    } catch (error) {
        if (error.name === 'ValidationError') {
            return res.status(400).json({ message: 'Please check your name, email, and message.' });
        }

        console.error('Error saving contact message', error);
        res.status(500).json({ message: 'Unable to save your message right now. Please try again.' });
    }
};

const getContactMessages = async (req, res) => {
    const requestedPage = Number(req.query.page ?? 1);
    if (!Number.isInteger(requestedPage) || requestedPage < 1) {
        return res.status(400).json({ message: 'Page must be a positive whole number.' });
    }

    const pageSize = 20;

    try {
        const total = await ContactMessage.countDocuments();
        const totalPages = Math.max(1, Math.ceil(total / pageSize));
        const page = Math.min(requestedPage, totalPages);
        const messages = await ContactMessage.find()
            .sort({ createdAt: -1, _id: -1 })
            .skip((page - 1) * pageSize)
            .limit(pageSize)
            .select('name email message status createdAt')
            .lean();

        return res.status(200).json({ messages, total, page, totalPages });
    } catch (error) {
        console.error('Error fetching contact messages', error);
        return res.status(500).json({ message: 'Failed to load user feedback.' });
    }
};

module.exports = { createContactMessage, getContactMessages };