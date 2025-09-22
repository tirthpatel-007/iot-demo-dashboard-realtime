// src/controllers/debugController.js
const { supabase } = require("../config/database");


async function getTimezoneInfo(req, res) {
    const now = new Date();
    const istOffset = 5.5 * 60 * 60 * 1000;
    const istTime = new Date(now.getTime() + istOffset);

    res.json({
        server_utc: now.toISOString(),
        server_local: now.toLocaleString(),
        calculated_ist: istTime.toISOString(),
        calculated_ist_local: istTime.toLocaleString(),
        timezone_offset_hours: now.getTimezoneOffset() / -60,
    });
}

// app.get("/api/debug/recent/:field")
async function getRecentFieldData(req, res) {
    try {
        const { field } = req.params;
        const { data, error } = await supabase
            .from("historical_data")
            .select("*")
            .eq("field_name", field)
            .order("timestamp", { ascending: false })
            .limit(10);

        if (error) throw error;

        res.json({
            field: field,
            recent_data: data,
            count: data.length,
            latest_timestamp: data[0]?.timestamp || null,
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
}

//  app.get("/api/debug/all-fields")
async function getAllFieldsSummary(req, res) {
    try {
        const { data, error } = await supabase
            .from("historical_data")
            .select("field_name, COUNT(*) as count, MAX(timestamp) as latest")
            .order("latest", { ascending: false });

        if (error) throw error;
        res.json(data);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
}

//  app.get("/api/debug/all-data")
async function getAllData(req, res) {
    try {
        const { data, error } = await supabase
            .from("historical_data")
            .select("field_name, value, timestamp")
            .order("timestamp", { ascending: false })
            .limit(50);

        if (error) throw error;

        // Group by field name to see what we have
        const fieldGroups = {};
        data.forEach((row) => {
            if (!fieldGroups[row.field_name]) {
                fieldGroups[row.field_name] = [];
            }
            fieldGroups[row.field_name].push({
                value: row.value,
                timestamp: row.timestamp,
            });
        });

        res.json({
            total_records: data.length,
            fields_found: Object.keys(fieldGroups),
            field_data: fieldGroups,
            raw_recent_50: data,
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
}

//  app.get("/api/debug/stored-fields")
async function getStoredFields(req, res) {
    try {
        // Get all records and count manually
        const { data, error } = await supabase
            .from("historical_data")
            .select("field_name")
            .order("field_name");

        if (error) throw error;

        // Count field names manually
        const fieldCounts = {};
        data.forEach((row) => {
            if (fieldCounts[row.field_name]) {
                fieldCounts[row.field_name]++;
            } else {
                fieldCounts[row.field_name] = 1;
            }
        });

        // Convert to array format
        const stored_fields = Object.entries(fieldCounts).map(
            ([field_name, count]) => ({
                field_name,
                count,
            })
        );

        res.json({
            stored_fields: stored_fields,
            total_records: data.length,
            unique_fields: Object.keys(fieldCounts),
        });
    } catch (error) {
        console.error("❌ Debug route error:", error);
        res.status(500).json({ error: error.message });
    }
}

// EXPORT all functions
module.exports = {
    getTimezoneInfo,
    getRecentFieldData,
    getAllFieldsSummary,
    getAllData,
    getStoredFields
};
