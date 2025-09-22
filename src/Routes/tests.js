// src/routes/test.js
const express = require("express");
const router = express.Router();

// Import controller
const { 
    sendTestMQTT, 
    testMCRunningParse,
    getTestMQTT,     
    getTestMCRunning 
} = require("../Controllers.js/TestController");

// Route definitions
router.post("/mqtt", sendTestMQTT);
router.post("/mcrunning-parse", testMCRunningParse);

router.get("/mqtt", getTestMQTT);
router.get("/mcrunning-parse", getTestMCRunning);


module.exports = router;
