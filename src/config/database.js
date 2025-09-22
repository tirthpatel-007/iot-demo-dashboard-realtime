// src/config/database.js - MongoDB Configuration
const { MongoClient } = require('mongodb');

let client;
let db;
let isConnected = false;

async function connectMongoDB() {
    try {
        console.log("🔄 Connecting to MongoDB Atlas...");
        console.log("📍 Connection URI:", process.env.MONGODB_URI ? "Found" : "Missing");
        
        if (!process.env.MONGODB_URI) {
            throw new Error("MONGODB_URI environment variable is not set");
        }

        // Create MongoDB client with options
        client = new MongoClient(process.env.MONGODB_URI, {
            maxPoolSize: 10,
            serverSelectionTimeoutMS: 5000,
            socketTimeoutMS: 45000,
        });
        
        // Connect to MongoDB
        await client.connect();
        console.log("🔗 MongoDB client connected");
        
        // Select database - IMPORTANT: Must match your Compass database name
        db = client.db('Iot-factory-dashboard-demo');  // Make sure this matches your Compass database name
        // console.log("📂 Database 'Iot-factory-dashboard-demo' selected");
        
        // Test connection with ping
        const pingResult = await db.admin().ping();
        console.log("🏓 MongoDB ping successful:", pingResult);
        
        // List existing collections to verify connection
        const collections = await db.listCollections().toArray();
        const collectionNames = collections.map(c => c.name);
        console.log("📋 Found collections:", collectionNames);
        
        // Set connection flag
        isConnected = true;
        console.log("✅ MongoDB connected and ready");
        
        return true;
        
    } catch (error) {
        console.error("❌ MongoDB connection failed:");
        console.error("   Error:", error.message);
        console.error("   Full error:", error);
        isConnected = false;
        db = null;
        client = null;
        return false;
    }
}

async function testConnection() {
    try {
        await db.admin().ping();
        console.log("✅ MongoDB connection test successful");
        return true;
    } catch (error) {
        console.error("❌ MongoDB connection test failed:", error);
        return false;
    }
}

function getDB() {
    if (!isConnected || !db) {
        console.error("❌ getDB() called but database not ready:");
        console.error("   isConnected:", isConnected);
        console.error("   db exists:", !!db);
        throw new Error('Database not initialized. Connection status: ' + isConnected);
    }
    return db;
}

function getConnectionStatus() {
    return {
        isConnected,
        hasClient: !!client,
        hasDB: !!db,
        dbName: db ? db.databaseName : null
    };
}

async function testConnection() {
    try {
        if (!db) {
            console.log("⚠️ No database instance for testing");
            return false;
        }
        
        console.log("🔍 Testing database connection...");
        const result = await db.admin().ping();
        console.log("✅ Database connection test passed:", result);
        
        // Also test a simple query
        const collections = await db.listCollections().toArray();
        console.log("📊 Available collections:", collections.map(c => c.name));
        
        return true;
    } catch (error) {
        console.error("❌ Database connection test failed:", error.message);
        isConnected = false;
        return false;
    }
}

async function closeMongoDB() {
    try {
        if (client) {
            await client.close();
            console.log("🔌 MongoDB connection closed");
        }
        isConnected = false;
        db = null;
        client = null;
    } catch (error) {
        console.error("❌ Error closing MongoDB connection:", error);
    }
}

module.exports = {
    connectMongoDB,
    testConnection,
    getDB,
    getConnectionStatus,
    closeMongoDB,
    isConnected: () => isConnected
};
