const fs = require('fs');
const path = require('path');

const redisClient = require('../config/redis');
const cacheService = require('./cacheService');

const luaScript = fs.readFileSync(path.join(__dirname, "../scripts/tokenBucket.lua"), "utf8");

const BUCKET_TTL = 24 * 60 * 60;

const createRateLimitError = (message, statusCode) => {
    const error = new Error(message);
    error.statusCode = statusCode;
    return error;
};

const checkRateLimit = async (clientId) => {
    const normalizedClientId = typeof clientId === 'string' ? clientId.trim() : clientId;
    const bucketKey = `bucket:${normalizedClientId}`;
    const { capacity, refillRate } = await cacheService.getClientConfig(normalizedClientId);

    const result = await redisClient.eval(luaScript, {
        keys: [bucketKey],
        arguments: [
            capacity.toString(),
            refillRate.toString(),
            Date.now().toString(),
            BUCKET_TTL.toString()
        ]
    });

    const allowed = result[0] === 1;
    const remaining = Math.max(0, Math.floor(result[1]));

    return {
        allowed,
        remaining,
        capacity
    };

};

module.exports = {
    checkRateLimit
};
