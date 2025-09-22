
const express = require("express");
const router = express.Router();

// Import controller
const { 
    getTimezoneInfo, 
    getRecentFieldData, 
    getAllFieldsSummary, 
    getAllData, 
    getStoredFields 
} = require("../Controllers.js/debugController");

// Route definitions
router.get("/timezone", getTimezoneInfo);
router.get("/recent/:field", getRecentFieldData);
router.get("/all-fields", getAllFieldsSummary);
router.get("/all-data", getAllData);
router.get("/stored-fields", getStoredFields);

// EXPORT
module.exports = router;
