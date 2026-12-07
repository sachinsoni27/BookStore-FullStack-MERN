require('dotenv').config();

const crypto = require('crypto');
const mongoose = require('mongoose');
const Book = require('./src/books/book.model');
const User = require('./src/users/user.model');

const books = [
    {
        title: 'The First Days',
        description: 'A gripping survival story set in a world changed overnight.',
        category: 'horror',
        trending: true,
        coverImage: 'book-7.png',
        oldPrice: 59.99,
        newPrice: 49.99,
    },
    {
        title: 'The Hunger Games',
        description: 'A young competitor fights to survive a televised contest.',
        category: 'fiction',
        trending: true,
        coverImage: 'book-8.png',
        oldPrice: 21.99,
        newPrice: 16.99,
    },
    {
        title: 'Harry Potter and the Order of the Phoenix',
        description: 'Harry returns to Hogwarts as a new threat grows in the wizarding world.',
        category: 'adventure',
        trending: false,
        coverImage: 'book-9.png',
        oldPrice: 27.99,
        newPrice: 18.99,
    },
    {
        title: 'Pride and Prejudice',
        description: 'Elizabeth Bennet navigates family expectations and an unexpected romance.',
        category: 'fiction',
        trending: true,
        coverImage: 'book-10.png',
        oldPrice: 14.99,
        newPrice: 10.99,
    },
    {
        title: 'The Alchemist',
        description: 'A young shepherd travels in search of a treasure and a deeper purpose.',
        category: 'adventure',
        trending: true,
        coverImage: 'book-19.png',
        oldPrice: 35.99,
        newPrice: 27.99,
    },
];

const upsertUser = async ({ username, password, role, updatePassword }) => {
    let user = await User.findOne({ username });

    if (!user) {
        user = new User({ username, password, role });
    } else {
        user.role = role;
        if (updatePassword) user.password = password;
    }

    await user.save();
};

const seed = async () => {
    if (process.env.SEED_CONFIRM !== 'YES') {
        throw new Error('Set SEED_CONFIRM=YES to confirm database seeding.');
    }
    if (!process.env.DB_URL) {
        throw new Error('DB_URL is required.');
    }
    if (!process.env.ADMIN_SEED_PASSWORD) {
        throw new Error('ADMIN_SEED_PASSWORD is required.');
    }

    const databaseHost = new URL(process.env.DB_URL).hostname;
    const isLocalDatabase = ['localhost', '127.0.0.1', 'mongo'].includes(databaseHost);
    if (!isLocalDatabase && process.env.ALLOW_REMOTE_SEED !== 'YES') {
        throw new Error('Remote database seeding is disabled. Set ALLOW_REMOTE_SEED=YES only after verifying the target database.');
    }

    await mongoose.connect(process.env.DB_URL);

    await upsertUser({
        username: 'admin@gmail.com',
        password: process.env.ADMIN_SEED_PASSWORD,
        role: 'admin',
        updatePassword: true,
    });

    const demoUser = await User.findOne({ username: 'demo.reader@example.com' });
    if (!demoUser) {
        await upsertUser({
            username: 'demo.reader@example.com',
            password: crypto.randomBytes(32).toString('hex'),
            role: 'user',
            updatePassword: false,
        });
    }

    const results = await Book.bulkWrite(books.map((book) => ({
        updateOne: {
            filter: { title: book.title },
            update: { $set: book },
            upsert: true,
        },
    })));

    console.log(`Seed complete: admin account, demo reader, and ${books.length} sample books.`);
    console.log(`Books inserted: ${results.upsertedCount}; existing books updated: ${results.modifiedCount}.`);
};

seed()
    .catch((error) => {
        console.error('Seed failed:', error.message);
        process.exitCode = 1;
    })
    .finally(async () => {
        if (mongoose.connection.readyState !== 0) {
            await mongoose.disconnect();
        }
    });