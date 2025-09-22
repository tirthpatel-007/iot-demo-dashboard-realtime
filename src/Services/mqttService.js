// src/services/mqttService.js
const { client, topic } = require("../config/mqtt");
// const { supabase } = require("../config/database");
const { 
    getCurrentMachineData,
    setCurrentMachineData,
    updateMachineField,
    getHasInitialInsert,
    setHasInitialInsert 
} = require("./stateSevrvices");
const { parseMCRunning, FIELD_MAPPING } = require("../utils/dataParser");
const { sendWhatsAppAlert } = require("./whatsappService");
const { broadcastDataUpdate } = require("./socketService");
const { addHistoricalData } = require("./databaseService");

// MQTT Connection Handler
function initializeMQTT() {
    client.on("connect", () => {
        console.log("🔗 Connected to Cloud MQTT broker");
        client.subscribe(topic, (err) => {
            if (err) {
                console.error("❌ Subscription failed:", err);
            } else {
                console.log(`✅ Subscribed to topic: ${topic}`);
            }
        });
    });

  
    client.on("message", async (topic, message) => {
        console.log("\n📨 Raw MQTT Message Received:");
        console.log("Message:", message.toString());
        
        try {
            const payload = JSON.parse(message.toString());
            
            if (payload.MQTT && payload.MQTT.length > 0) {
                console.log("🔄 Processing MQTT array...");
                let dataChanged = false;
                let currentData = getCurrentMachineData();

                // Process each item in the MQTT array
                for (const dataObj of payload.MQTT) {
                    const name = dataObj.name;
                    let value = dataObj.data;
                    console.log(`Processing: ${name} = ${value}`);

                    // Special handling for MCRunning field
                    if (name === "MCRunning") {
                        value = parseMCRunning(dataObj);
                        console.log(
                            `🏭 MCRunning parsed: raw="${dataObj.data}" → processed="${value}"`
                        );
                    } else {
                        // Parse other field values
                        if (typeof value === "string") {
                            try {
                                const parsed = JSON.parse(value);
                                value = Array.isArray(parsed) ? parsed[0] : parsed;
                            } catch (e) {
                                // If parsing fails, keep original value
                            }
                        }
                        
                        if (typeof value === "string" && !isNaN(value)) {
                            value = Number(value);
                        }
                    }

                    // Field mapping
                    if (FIELD_MAPPING[name]) {
                        const fieldName = FIELD_MAPPING[name];
                        const oldValue = currentData[fieldName];

                        // CHECK FOR ACTUAL CHANGE
                        if (oldValue !== value) {
                            dataChanged = true;
                            console.log(
                                `📝 Field CHANGED: ${fieldName}: ${oldValue} → ${value}`
                            );
                        } else {
                            console.log(`📊 Field unchanged: ${fieldName}: ${value}`);
                        }

                        // Update current data
                        updateMachineField(fieldName, value);

                        // Store for historical analysis
                        await addHistoricalData(name, value);

                        if (
                            fieldName === "machine_running" &&
                            oldValue &&  // Make sure we have a previous value
                            oldValue !== value  // And it actually changed
                        ) {
                            if (value === "stop") {
                                console.log("🚨 MACHINE STOPPED - Sending WhatsApp Alert");
                                
                                // CALL YOUR WHATSAPP FUNCTION HERE
                                await sendWhatsAppAlert("Mayur", "1234");
                                
                            } 
                        
                        }
                    }
                }

                // Broadcast updated data
                const updatedData = getCurrentMachineData();
                broadcastDataUpdate(updatedData);

                // SMART DATABASE INSERT: Only when data actually changed
                if (!getHasInitialInsert() || dataChanged) {
                    await insertCurrentMachineData(updatedData, dataChanged);
                } else {
                    console.log(`⏭️ No data changes detected - skipping database insert`);
                }

            } else {
                console.log("⚠️ No MQTT array found in data");
            }

        } catch (err) {
            console.error("❌ Message handling error:", err);
        }
    });
}


async function insertCurrentMachineData(currentData, dataChanged) {
    try {
        const machineDoc = {
            machine_running: currentData.machine_running || null,
            actual_stock: currentData.actual_stock || null,
            production_length: currentData.production_length || null,
            feed_l: currentData.feed_l || null,
            feed_r: currentData.feed_r || null,
            input_od: currentData.input_od || null,
            input_thickness: currentData.input_thickness || null,
            output_od: currentData.output_od || null,
            output_thickness: currentData.output_thickness || null,
        };

        await insertCurrentMachineData(machineDoc);

        if (!getHasInitialInsert()) {
            console.log(`✅ INITIAL data inserted successfully`);
            setHasInitialInsert(true);
        } else {
            console.log(`✅ Data CHANGE inserted successfully`);
        }

    } catch (err) {
        console.error("❌ MongoDB Insert Error:", err);
    }
}

// Get MQTT client status
function getMQTTStatus() {
    return client.connected;
}

// EXPORT
module.exports = {
    initializeMQTT,
    getMQTTStatus
};
