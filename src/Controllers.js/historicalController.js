
const { getDB  } = require("../config/database");
const { getHistoricalData } = require("../Services/databaseService");


async function getFieldHistory(req, res) {
    try {
        const { field } = req.params;
        const { start, end, limit = 1000 } = req.query;
        
        console.log(`📊 Historical API request: field="${field}"`);
        console.log(`📊 Query params - start: ${start}, end: ${end}, limit: ${limit}`);
        
        // CORRECT field mapping (Frontend → MQTT field names)
        const fieldMap = {
            actualStock: "ActualStock",
            productionLength: "ProductionLength_Meter", 
            machineRunning: "MCRunning",
            feedL: "Feed_L",
            feedR: "Feed_R", 
            inputOd: "InputOD",
            outputOd: "OutputOD",
            inputThickness: "InputThickness",
            outputThickness: "OutputThickness",
        };
        
        const dbFieldName = fieldMap[field] || field;
        console.log(`📊 Field mapping: frontend="${field}" → database="${dbFieldName}"`);
        
        // Check if getHistoricalData function exists
        if (typeof getHistoricalData !== 'function') {
            console.error(`❌ getHistoricalData is not a function:`, typeof getHistoricalData);
            throw new Error('getHistoricalData function not properly imported');
        }
        
        // Default to last 24 hours if no range specified
        const endTime = end ? new Date(end) : new Date();
        const startTime = start ? new Date(start) : new Date(Date.now() - 24 * 60 * 60 * 1000);
        
        console.log(`📅 Time range: ${startTime.toISOString()} to ${endTime.toISOString()}`);
        
        // Call the function correctly
        const data = await getHistoricalData(
            dbFieldName, 
            startTime.toISOString(), 
            endTime.toISOString(), 
            parseInt(limit)
        );
        
        console.log(`✅ Retrieved ${data.length} data points for ${field}`);
        
        // Return data in the format expected by your frontend
        res.json(data);
        
    } catch (error) {
        console.error("❌ Historical API error:", error.message);
        console.error("❌ Stack trace:", error.stack);
        res.status(500).json({ 
            error: error.message,
            field_requested: req.params.field,
            stack: error.stack
        });
    }
}

async function getMachineChangeEvents(req, res) {
    try {
        const { hours = 24 } = req.query;
        const events = await getMachineEvents(parseInt(hours));
        
        res.json({
            events: events,
            count: events.length,
            hours_requested: hours
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
}

// EXPORT
module.exports = {
    getFieldHistory,
    getMachineChangeEvents
};
