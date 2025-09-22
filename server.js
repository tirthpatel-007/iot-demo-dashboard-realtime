
require("dotenv").config();

const express = require("express");
const cors = require("cors");
const path = require("path");
const http = require("http");


// console.log("🚀 Starting IoT Factory Server...");
// console.log("📂 Project directory:", __dirname);
// console.log("🔑 Environment check:");
// console.log("   MONGODB_URI:", process.env.MONGODB_URI ? "✅ Found" : "❌ Missing");
// console.log("   MQTT_BROKER:", process.env.MQTT_BROKER ? "✅ Found" : "❌ Missing");

const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, "src", "public")));

// Import services
const { startServices } = require("./src/Services/Index");
const { connectMongoDB, testConnection, getConnectionStatus } = require("./src/config/database");
const { testDatabaseOperations } = require("./src/Services/databaseService")

// IMPORT and USE the machine routes
const machineRoutes = require("./src/Routes/machine");
const historicalRoutes = require("./src/Routes/historical");
const debugRoutes = require("./src/Routes/debug");
const testRoutes = require("./src/Routes/tests");

// Routes
app.use("/api/machine", machineRoutes);
app.use("/api/historical", historicalRoutes); 
app.use("/api/debug", debugRoutes);
app.use("/api/test", testRoutes);


app.get("/", (req, res) => {
    res.sendFile(path.join(__dirname, "src", "public", "dashboard.html"));
});

process.on('SIGINT', async () => {
    console.log('\n🛑 Received SIGINT, shutting down gracefully...');
    const { closeMongoDB } = require("./src/config/database");
    await closeMongoDB();
    process.exit(0);
});

async function startServer() {
    try {
        console.log("\n=== DATABASE CONNECTION ===");
        
        // STEP 1: Connect to MongoDB with detailed logging
        const mongoConnected = await connectMongoDB();
        
        if (!mongoConnected) {
            console.error("❌ CRITICAL: Cannot start server - MongoDB connection failed");
            console.error("🔧 Please check:");
            console.error("   1. MONGODB_URI in .env file");
            console.error("   2. MongoDB Atlas cluster is running");
            console.error("   3. IP whitelist includes your IP");
            console.error("   4. Username/password are correct");
            process.exit(1);
        }
        
        // STEP 2: Test connection
        console.log("\n=== CONNECTION TEST ===");
        const testResult = await testConnection();
        if (!testResult) {
            console.error("❌ Connection test failed");
            process.exit(1);
        }
        
       
        
        // STEP 4: Show connection status
        console.log("\n=== CONNECTION STATUS ===");
        const status = getConnectionStatus();
        console.log("   Status:", status);
        
        // STEP 5: Create HTTP server
        console.log("\n=== SERVER INITIALIZATION ===");
        const server = http.createServer(app);
        
        // STEP 6: Initialize Socket.IO AFTER database is ready
        const { initializeSocketIO } = require("./src/Services/socketService");
        initializeSocketIO(server);
        console.log("✅ Socket.IO service initialized");
        
        // STEP 7: Initialize MQTT AFTER database is ready
        const { initializeMQTT } = require("./src/Services/mqttService");
        initializeMQTT();
        console.log("✅ MQTT service initialized");
        
        // STEP 8: Start listening
        const PORT = process.env.PORT || 3000;
        server.listen(PORT, "0.0.0.0", () => {
            console.log("\n=== SERVER READY ===");
            console.log(`✅ Server running on port ${PORT}`);
            console.log(`✅ Database: ${status.dbName}`);
            console.log(`✅ Dashboard: http://localhost:${PORT}`);
            console.log(`✅ Ready to receive MQTT messages!`);
        });
        
    } catch (error) {
        console.error("❌ FATAL ERROR during server startup:");
        console.error(error);
        process.exit(1);
    }
}

startServer().catch(console.error);


// startServer().catch((error) => {
//     console.error("❌ Unhandled error:", error);
//     process.exit(1);
// });
