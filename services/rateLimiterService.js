const redisClient = require('../config/redis');


const checkRateLimit = async (clientId) => {
    // Implementation for checking rate limit

    const config = await getClientConfig(clientId);

    const CAPACITY = config.capacity;
    const REFILL_RATE = config.refillRate;

    const bucketKey = `bucket:${clientId}`;

    const bucket = await redisClient.hGetAll(bucketKey);

    if(!bucket || Object.keys(bucket).length === 0) {
        const now = Date.now();

        await redisClient.hSet(bucketKey, {
            tokens: CAPACITY,
            lastRefill: now
        });

        return {
        allowed: true,
        remaining: CAPACITY - 1
    };
    }

    let tokens = Number(bucket.tokens);
    let lastRefill = Number(bucket.lastRefill);
    const now = Date.now();

    const elapsedTime = (now - lastRefill) / 1000;
    const tokensToAdd = Math.floor(elapsedTime * REFILL_RATE);
    tokens = Math.min(CAPACITY, tokens + tokensToAdd);
    lastRefill = now;

    if(tokens < 1) {
        return {
            allowed: false,
            remaining: 0
        }
    }

        tokens--;

        await redisClient.hSet(bucketKey, {
            tokens,
            lastRefill
        });


    return { allowed: true, remaining: tokens }; // Example response
}

module.exports = {
    checkRateLimit
};