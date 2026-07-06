const express = require('express');
const router = express.Router();

const {register} = require("../mertics/metrics.js");

router.get("/", async (req, res) => {
    try {
        res.set('Content-Type', register.contentType);
        res.end(await register.metrics());
    }
    catch (error) {
        console.error('Error fetching metrics:', error);
        res.status(500).send('Error fetching metrics');
    }
});

module.exports = router;