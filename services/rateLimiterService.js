const redisClient = require('../config/redis');
const cacheService = require('./cacheService');

const BUCKET_TTL = 24 * 60 * 60;

const createRateLimitError = (message, statusCode) => {
    const error = new Error(message);
    error.statusCode = statusCode;
    return error;
};

const checkRateLimit = async (clientId) => {
    const normalizedClientId = typeof clientId === 'string' ? clientId.trim() : clientId;
    const { capacity, refillRate } = await cacheService.getClientConfig(normalizedClientId);
    const bucketKey = `bucket:${normalizedClientId}`;
    const bucket = await redisClient.hGetAll(bucketKey);
    const now = Date.now();

    let tokens = capacity;

    if (bucket && Object.keys(bucket).length > 0) {
        const storedTokens = Number(bucket.tokens);
        const lastRefill = Number(bucket.lastRefill);

        // Invalid or stale bucket data is safely reset using the current client config.
        if (Number.isFinite(storedTokens) && Number.isFinite(lastRefill)) {
            const elapsedSeconds = Math.max(0, now - lastRefill) / 1000;
            tokens = Math.min(capacity, storedTokens + (elapsedSeconds * refillRate));
        }
    }

    const allowed = tokens >= 1;

    if (allowed) {
        tokens -= 1;
    }

    await redisClient.hSet(bucketKey, {
        tokens,
        lastRefill: now
    });

    await redisClient.expire(bucketKey, BUCKET_TTL);

    return {
        allowed,
        remaining: Math.max(0, Math.floor(tokens))
    };
};

module.exports = {
    checkRateLimit
};
