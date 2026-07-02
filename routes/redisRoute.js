const express = require('express');
const router = express.Router();

const {testRedis} = require('../controllers/redisController.js');

router.get("/test", testRedis);

module.exports = router;