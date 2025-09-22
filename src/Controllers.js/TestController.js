// src/controllers/testController.js
const { client, topic } = require("../config/mqtt");

// POST version (original)
async function sendTestMQTT(req, res) {
    const testData = {
        MQTT: [
            {
                name: "ActualStock",
                data: Math.floor(Math.random() * 100),
            },
        ],
    };
    client.publish(topic, JSON.stringify(testData));
    res.json({ message: "Test data sent", data: testData });
}

// GET version for browser testing
async function getTestMQTT(req, res) {
    const testData = {
        MQTT: [
            {
                name: "ActualStock",
                data: Math.floor(Math.random() * 100),
            },
        ],
    };
    client.publish(topic, JSON.stringify(testData));
    res.json({ 
        message: "Test MQTT data sent via GET", 
        data: testData,
        note: "This endpoint published MQTT data"
    });
}

// POST version (original)
async function testMCRunningParse(req, res) {
    const { parseMCRunning } = require("../utils/dataParser");
    
    const testData = {
        timestamp: 1757577903,
        date: "11/09/2025 08:05:03",
        data: "[0]",
        name: "MCRunning",
    };

    const parsed = parseMCRunning(testData);

    res.json({
        input_data: testData.data,
        parsed_value: parsed,
        expected: "data '[0]' should parse to 'start'",
        test_passed: parsed === "start",
    });
}

// GET version for browser testing
async function getTestMCRunning(req, res) {
    const { parseMCRunning } = require("../utils/dataParser");
    
    const testData = {
        timestamp: 1757577903,
        date: "11/09/2025 08:05:03",
        data: "[0]",
        name: "MCRunning",
    };

    const parsed = parseMCRunning(testData);

    res.json({
        method: "GET",
        input_data: testData.data,
        parsed_value: parsed,
        expected: "data '[0]' should parse to 'start'",
        test_passed: parsed === "start",
        note: "This is the GET version for browser testing"
    });
}

// EXPORT all functions
module.exports = {
    sendTestMQTT,     // POST
    testMCRunningParse, // POST
    getTestMQTT,      // GET - new
    getTestMCRunning  // GET - new
};
