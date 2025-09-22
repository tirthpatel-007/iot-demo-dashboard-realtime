
const express = require("express");
const router = express.Router();


const { getFieldHistory } = require("../Controllers.js/historicalController");


router.get("/:field", getFieldHistory); // /api/historical/:field


module.exports = router;
