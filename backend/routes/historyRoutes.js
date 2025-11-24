const express = require("express");
const router = express.Router();
const { getHistoryByEmail, deleteHistoryById } = require("../controllers/historyController");

// Get history by userEmail
router.get("/:userEmail", getHistoryByEmail);

// Delete a history by ID
router.delete("/:id", deleteHistoryById);

module.exports = router;
