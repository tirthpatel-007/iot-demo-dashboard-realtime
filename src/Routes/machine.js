
const express = require("express");
const router = express.Router();

// IMPORT the controller functions
const { getLatestData, getHealthStatus } = require("../Controllers.js/machinecontroller");

// Connect routes to controller functions
router.get("/latest", getLatestData); 
router.get("/health", getHealthStatus); 


module.exports = router;
