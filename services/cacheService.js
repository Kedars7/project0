const redisClient = require('../config/redis.js');
const Client = require('../models/clientModel.js');

const CACHE_KEY_PREFIX = 'client:config:';

const createCacheError = (message, statusCode) => {
    const error = new Error(message);
    error.statusCode = statusCode;
    return error;
};

const getCacheKey = (clientId) => `${CACHE_KEY_PREFIX}${clientId}`;

const normalizeConfig = (client) => {
    const capacity = Number(client.capacity);
    const refillRate = Number(client.refillRate);
    const enabled = client.enabled !== false;

    if (!Number.isInteger(capacity) || capacity < 1 || !Number.isFinite(refillRate) || refillRate <= 0) {
        throw createCacheError('Client has an invalid rate limit configuration', 500);
    }

    return { capacity, refillRate, enabled };
};

const hydrateCache = async (clientId, config) => {
    await redisClient.hSet(getCacheKey(clientId), {
        capacity: config.capacity,
        refillRate: config.refillRate,
        enabled: config.enabled ? 'true' : 'false'
    });

    return config;
};

const getClientConfig = async (clientId) => {
    if (!clientId || typeof clientId !== 'string') {
        throw createCacheError('clientId is required', 400);
    }

    const normalizedClientId = clientId.trim();
    const cacheKey = getCacheKey(normalizedClientId);
    const cachedConfig = await redisClient.hGetAll(cacheKey);

    if (cachedConfig && Object.keys(cachedConfig).length > 0) {
        const capacity = Number(cachedConfig.capacity);
        const refillRate = Number(cachedConfig.refillRate);
        const enabled = cachedConfig.enabled !== 'false';

        if (!Number.isInteger(capacity) || capacity < 1 || !Number.isFinite(refillRate) || refillRate <= 0) {
            await redisClient.del(cacheKey);
        } else if (!enabled) {
            throw createCacheError('Client is disabled', 403);
        } else {
            return { capacity, refillRate };
        }
    }

    const client = await Client.findOne({ clientId: normalizedClientId });

    if (!client) {
        throw createCacheError('Client not found', 404);
    }

    const config = normalizeConfig(client);

    if (!config.enabled) {
        throw createCacheError('Client is disabled', 403);
    }

    await hydrateCache(normalizedClientId, config);

    return {
        capacity: config.capacity,
        refillRate: config.refillRate
    };
};

const cacheClientConfig = async (client) => {
    const clientData = typeof client.toObject === 'function' ? client.toObject() : client;
    const normalizedClientId = typeof clientData.clientId === 'string' ? clientData.clientId.trim() : clientData.clientId;
    const config = normalizeConfig({ ...clientData, clientId: normalizedClientId });

    if (!config.enabled) {
        await redisClient.del(getCacheKey(normalizedClientId));
        return null;
    }

    await hydrateCache(normalizedClientId, config);
    return config;
};

const deleteClientConfig = async (clientId) => {
    if (!clientId || typeof clientId !== 'string') {
        return;
    }

    await redisClient.del(getCacheKey(clientId.trim()));
};

module.exports = {
    getClientConfig,
    cacheClientConfig,
    deleteClientConfig
};