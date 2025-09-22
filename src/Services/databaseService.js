// src/services/databaseService.js - Complete fix with debugging
const { getDB, isConnected, getConnectionStatus } = require("../config/database");

// Store individual sensor readings with extensive debugging
async function addHistoricalData(field, value) {
    try {
        // console.log("📝 addHistoricalData called:");
        // console.log("   Field:", field);
        // console.log("   Value:", value);
        
        // Check connection status
        const status = getConnectionStatus();
        // console.log("   Connection status:", status);
        
        if (!isConnected()) {
            console.log("❌ Database not connected, cannot store historical data");
            return false;
        }

        const db = getDB();
        console.log("   Database obtained:", db.databaseName);
        
        const collection = db.collection('historical_data');
        // console.log("   Collection obtained: historical_data");
        
        // Store UTC timestamp
        const utcTimestamp = new Date();
        
        const document = {
            field_name: field,  // Store exact MQTT field name
            value: parseFloat(value) || 0,
            timestamp: utcTimestamp
        };
        
        // console.log("   Document to insert:", document);
        
        const result = await collection.insertOne(document);
        // console.log("   Insert result:", result);
        
        // Convert to IST for logging
        const istTime = utcTimestamp.toLocaleString("en-IN", {
            timeZone: "Asia/Kolkata",
        });
        
        console.log(`✅ Historical data stored successfully:`);
        // console.log(`   Field: ${field}`);
        // console.log(`   Value: ${value}`);
        // console.log(`   Time: ${istTime}`);
        // console.log(`   Document ID: ${result.insertedId}`);
        
        return true;
        
    } catch (error) {
        console.error("❌ Historical data storage error:");
        console.error("   Error message:", error.message);
        console.error("   Stack trace:", error.stack);
        console.error("   Connection status:", getConnectionStatus());
        return false;
    }
}

// Enhanced debug version of insertMachineData
// async function insertMachineData(currentData, dataChanged) {
//     try {
//         console.log("\n=== 💾 insertMachineData DEBUG SESSION ===");
//         console.log("🔍 Function called with:");
//         console.log("   - Data changed:", dataChanged);
//         console.log("   - Current data keys:", Object.keys(currentData));
//         console.log("   - Current data values:", currentData);
        
//         // Check database connection
//         console.log("\n🔗 Database Connection Check:");
//         console.log("   - isConnected():", isConnected());
        
//         if (!isConnected()) {
//             console.log("❌ Database not connected, cannot store machine data");
//             return false;
//         }

//         // Get database and collection with full debug
//         console.log("\n📂 Database Access:");
//         const db = getDB();
//         console.log("   - Database name:", db.databaseName);
//         console.log("   - Database object:", !!db);
        
//         const collection = db.collection('machine_data');
//         console.log("   - Collection name: 'machine_data'");
//         console.log("   - Collection object:", !!collection);
        
//         // Check if collection exists and get current count
//         console.log("\n📊 Pre-Insert Collection Status:");
//         try {
//             const preCount = await collection.countDocuments();
//             console.log("   - Documents before insert:", preCount);
            
//             // Get last document to compare
//             const lastDoc = await collection.findOne({}, { sort: { created_at: -1 } });
//             console.log("   - Last document timestamp:", lastDoc ? lastDoc.created_at : "No documents");
//         } catch (countError) {
//             console.log("   - Count error:", countError.message);
//         }
        
//         // Prepare document
//         const document = {
//             machine_running: currentData.machine_running || null,
//             actual_stock: currentData.actual_stock || null,
//             production_length: currentData.production_length || null,
//             feed_l: currentData.feed_l || null,
//             feed_r: currentData.feed_r || null,
//             input_od: currentData.input_od || null,
//             input_thickness: currentData.input_thickness || null,
//             output_od: currentData.output_od || null,
//             output_thickness: currentData.output_thickness || null,
//             created_at: new Date()
//         };
        
//         console.log("\n📝 Document to Insert:");
//         console.log(JSON.stringify(document, null, 2));
        
//         // Perform insert with full error handling
//         console.log("\n⚡ Performing Insert Operation:");
//         const result = await collection.insertOne(document);
        
//         console.log("✅ Insert Operation Result:");
//         console.log("   - Acknowledged:", result.acknowledged);
//         console.log("   - Inserted ID:", result.insertedId);
//         console.log("   - Insert ID type:", typeof result.insertedId);
        
//         // Verify insertion by querying back
//         console.log("\n🔍 Verification - Query Back Inserted Document:");
//         try {
//             const insertedDoc = await collection.findOne({ _id: result.insertedId });
//             if (insertedDoc) {
//                 console.log("✅ Document successfully found after insert:");
//                 console.log("   - ID matches:", insertedDoc._id.toString() === result.insertedId.toString());
//                 console.log("   - Created at:", insertedDoc.created_at);
//                 console.log("   - Machine running:", insertedDoc.machine_running);
//             } else {
//                 console.log("❌ Document NOT found after insert - this is a problem!");
//             }
//         } catch (verifyError) {
//             console.log("❌ Verification query failed:", verifyError.message);
//         }
        
//         // Check final count
//         console.log("\n📊 Post-Insert Collection Status:");
//         try {
//             const postCount = await collection.countDocuments();
//             console.log("   - Documents after insert:", postCount);
            
//             // List recent documents
//             const recentDocs = await collection.find({}).sort({ created_at: -1 }).limit(3).toArray();
//             console.log("   - Recent documents count:", recentDocs.length);
//             recentDocs.forEach((doc, index) => {
//                 console.log(`   - Doc ${index + 1}: ${doc.created_at} - ID: ${doc._id}`);
//             });
//         } catch (finalCountError) {
//             console.log("   - Final count error:", finalCountError.message);
//         }
        
//         console.log("\n=== 💾 insertMachineData DEBUG END ===\n");
        
//         if (dataChanged) {
//             console.log("✅ Data CHANGE inserted successfully");
//         } else {
//             console.log("✅ INITIAL data inserted successfully");
//         }
        
//         return true;
        
//     } catch (error) {
//         console.error("\n❌ insertMachineData ERROR:");
//         console.error("   - Error message:", error.message);
//         console.error("   - Error code:", error.code);
//         console.error("   - Stack trace:", error.stack);
//         return false;
//     }
// }


// Get latest machine data with debugging
// async function getCurrentMachineDataFromDB() {
//     try {
//         console.log("📊 getCurrentMachineDataFromDB called");
        
//         if (!isConnected()) {
//             console.log("❌ Database not connected, returning empty data");
//             return {};
//         }

//         const db = getDB();
//         const collection = db.collection('machine_data');
        
//         const data = await collection
//             .findOne(
//                 {},
//                 { sort: { created_at: -1 } }
//             );
        
//         console.log("   Query result:", data ? "Found data" : "No data found");
        
//         return data || {};
//     } catch (error) {
//         console.error("❌ getCurrentMachineDataFromDB error:", error.message);
//         return {};
//     }
// }

// Test database operations
// async function testDatabaseOperations() {
//     try {
//         console.log("🧪 Testing database operations...");
        
//         if (!isConnected()) {
//             console.log("❌ Cannot test - database not connected");
//             return false;
//         }

//         const db = getDB();
        
//         // Test collections exist
//         const collections = await db.listCollections().toArray();
//         const collectionNames = collections.map(c => c.name);
//         console.log("   Available collections:", collectionNames);
        
//         // Check if required collections exist
//         const requiredCollections = ['machine_data', 'machine_data'];
//         for (const collName of requiredCollections) {
//             if (collectionNames.includes(collName)) {
//                 console.log(`   ✅ Collection '${collName}' exists`);
//             } else {
//                 console.log(`   ❌ Collection '${collName}' missing`);
//             }
//         }
        
//         // Test insert to historical_data
//         await addHistoricalData("TEST_FIELD", 123.45);
        
//         console.log("✅ Database operations test completed");
//         return true;
        
//     } catch (error) {
//         console.error("❌ Database operations test failed:", error.message);
//         return false;
//     }
// }

async function getHistoricalData(dbFieldName, startTime = null, endTime = null, limit = 1000) {
    // console.log(`🔍 getHistoricalData function called with:`);
    // console.log(`   - dbFieldName: "${dbFieldName}"`);
    // console.log(`   - startTime: ${startTime}`);
    // console.log(`   - endTime: ${endTime}`);
    // console.log(`   - limit: ${limit}`);
    
    try {
        // Check database connection
        // console.log(`🔗 Checking database connection...`);
        // console.log(`   - isConnected(): ${isConnected()}`);
        
        if (!isConnected()) {
            console.log("⚠️ Database not connected, returning empty array");
            return [];
        }

        // console.log(`📂 Getting database instance...`);
        const db = getDB();
        // console.log(`   - Database name: ${db.databaseName}`);
        
        // console.log(`📊 Getting historical_data collection...`);
        const collection = db.collection('historical_data');
        
        // Build query
        let query = { field_name: dbFieldName };
        console.log(`🔍 Base query:`, query);
        
        // Add time filtering
        if (startTime && endTime) {
            query.timestamp = {
                $gte: new Date(startTime),
                $lte: new Date(endTime)
            };
            console.log(`📅 Added time filter:`, query.timestamp);
        } else {
            const last24h = new Date(Date.now() - 24 * 60 * 60 * 1000);
            query.timestamp = { $gte: last24h };
            console.log(`📅 Added default 24h filter:`, query.timestamp);
        }
        
        console.log(`🔍 Final MongoDB query:`, JSON.stringify(query, null, 2));
        
        // Execute query
        console.log(`⚡ Executing MongoDB query...`);
        const data = await collection
            .find(query)
            .sort({ timestamp: 1 })
            .limit(parseInt(limit))
            .toArray();
        
        console.log(`📊 Raw MongoDB result: ${data.length} documents found`);
        
        if (data.length === 0) {
            // Debug - check what fields actually exist
            console.log(`🔍 No data found. Checking available fields...`);
            const allFields = await collection.distinct('field_name');
            console.log(`📋 Available fields in database:`, allFields);
            
            // Check if any data exists at all
            const totalCount = await collection.countDocuments();
            console.log(`📊 Total documents in collection: ${totalCount}`);
        }
        
        // Transform data
        const processedData = data.map(doc => ({
            timestamp: doc.timestamp.toISOString(),
            value: doc.value
        }));
        
        console.log(`✅ Processed ${processedData.length} data points for "${dbFieldName}"`);
        
        if (processedData.length > 0) {
            console.log(`📅 First data point: ${processedData[0].timestamp} = ${processedData[0].value}`);
            console.log(`📅 Last data point: ${processedData[processedData.length - 1].timestamp} = ${processedData[processedData.length - 1].value}`);
        }
        
        return processedData;
        
    } catch (error) {
        console.error("❌ getHistoricalData error:", error.message);
        console.error("❌ Stack trace:", error.stack);
        return [];
    }
}

async function getCurrentStateFromHistorical() {
    try {
        const db = getDB();
        const collection = db.collection('historical_data');
        
        // Get latest value for each field using aggregation
        const pipeline = [
            {
                $sort: { timestamp: -1 }
            },
            {
                $group: {
                    _id: '$field_name',
                    latest_value: { $first: '$value' },
                    latest_timestamp: { $first: '$timestamp' }
                }
            }
        ];
        
        const results = await collection.aggregate(pipeline).toArray();
        
        // Convert to machine state format
        const currentState = {};
        const fieldMapping = {
            'ActualStock': 'actual_stock',
            'ProductionLength_Meter': 'production_length',
            'MCRunning': 'machine_running',
            'Feed_L': 'feed_l',
            'Feed_R': 'feed_r',
            'InputOD': 'input_od',
            'InputThickness': 'input_thickness',
            'OutputOD': 'output_od',
            'OutputThickness': 'output_thickness'
        };
        
        results.forEach(item => {
            const mappedField = fieldMapping[item._id];
            if (mappedField) {
                currentState[mappedField] = item.latest_value;
            }
        });
        
        return currentState;
    } catch (error) {
        console.error("Error getting current state:", error);
        return {};
    }
}

async function getLastFieldValue(fieldName) {
    try {
        const db = getDB();
        const collection = db.collection('historical_data');
        
        const lastEntry = await collection
            .findOne(
                { field_name: fieldName },
                { sort: { timestamp: -1 } }
            );
            
        return lastEntry ? lastEntry.value : null;
    } catch (error) {
        console.error("Error getting last field value:", error);
        return null;
    }
}

module.exports = {
    // insertMachineData,
    addHistoricalData,
    // getCurrentMachineDataFromDB,
    getHistoricalData,
    getCurrentStateFromHistorical,
    getLastFieldValue
    // testDatabaseOperations
};
