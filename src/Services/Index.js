// src/services/index.js
const { initializeMQTT } = require("./mqttService");
const { initializeSocketIO } = require("./socketService");
const http = require("http");

// Initialize all services
async function startServices(app) {
    try {
        // Create HTTP server
        const server = http.createServer(app);
        
        // Initialize Socket.IO
        initializeSocketIO(server);
        console.log("✅ Socket.IO service initialized");
        
        // Initialize MQTT
        initializeMQTT();
        console.log("✅ MQTT service initialized");
        
        return server;
    } catch (error) {
        console.error("❌ Services initialization failed:", error);
        throw error;
    }
}

// EXPORT
module.exports = {
    startServices
};
