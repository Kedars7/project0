const express = require('express');
const router = express.Router();
const { checkRateLimit } = require('../controllers/rateLimiterController.js');

router.post("/check", checkRateLimit);

module.exports = router;