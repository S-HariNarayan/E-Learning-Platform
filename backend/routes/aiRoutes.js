const express = require('express');
const router = express.Router();
const { askAssistant } = require('../controllers/aiController');

// Using a standard POST route for AI queries
router.post('/ask', askAssistant);

module.exports = router;
