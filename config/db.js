
const { MongoClient } = require('mongodb');

const uri = process.env.MONGODB_URI;

const client = new MongoClient(uri);

const clientPromise = client.connect();

let db;

async function connectDB() {
    try {
        await client.connect();

        db = client.db('financial_website');

        console.log('MongoDB connected successfully');

        return db;
    } catch (error) {
        console.error('MongoDB connection error:', error);
        throw error;
    }
}

function getDB() {
    if (!db) {
        throw new Error('Database has not been connected');
    }

    return db;
}

function getClient() {
    return client;
}

module.exports = { connectDB, getDB, clientPromise, getClient };
