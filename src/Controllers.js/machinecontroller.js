
const { getDB } = require("../config/database"); 
const { client } = require("../config/mqtt");
const {getCurrentStateFromHistorical} = require('../Services/databaseService')
const { 
    getCurrentMachineData, 
    getConnectedClients,
    getHasInitialInsert 
} = require("../Services/stateSevrvices");

async function getLatestData(req, res) {
    try {
        console.log("📊 API: Getting latest machine data...");
        
        // Get current state from historical data
        const data = await getCurrentStateFromHistorical();
        
        console.log(`✅ Returning current state with ${Object.keys(data).length} fields`);
        res.json(data);
    } catch (err) {
        console.error("❌ Get latest data error:", err);
        res.status(500).json({ error: "Database error" });
    }
}

async function getHealthStatus(req, res) {
    res.json({
        status: "healthy",
        mqtt_connected: client.connected,
        db_connected: !!supabase,
        connected_clients: getConnectedClients(),
        current_data: getCurrentMachineData(),
        timestamp: new Date().toISOString(),
    });
}

// EXPORT the functions
module.exports = {
    getLatestData,
    getHealthStatus
};
