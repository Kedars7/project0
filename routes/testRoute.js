const express = require('express');
const router = express.Router();

//call rate limiter middleware
const { createRateLimitMiddleware } = require('../middleware/rateLimiterMiddleware.js');

router.get('/', createRateLimitMiddleware({ clientIdSource: 'headers' }), (req, res) => {
    res.status(200).json({
        message: 'Test route accessed',
        status: "success"
    });
});

router.post('/', createRateLimitMiddleware({ clientIdSource: 'body' }), (req, res) => {
    res.status(200).json({
        message: 'Test route accessed',
        status: "success"
    });
});

module.exports = router;