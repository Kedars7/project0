const client = require("prom-client");

const register = new client.Registry();

// Create a counter metric for total requests
client.collectDefaultMetrics({ register });

const totalRequests = new client.Counter({
    name: "total_requests",
    help: "Total number of incoming requests",
    registers: [register]
});

const allowedRequests = new client.Counter({
    name: "allowed_requests",
    help: "Total number of allowed requests",
    registers: [register]
});

const blockedRequests = new client.Counter({
    name: "blocked_requests",
    help: "Total blocked requests",
    registers: [register]
});

const requestDuration = new client.Histogram({
    name: "request_duration_seconds",
    help: "Duration of HTTP requests",
    labelNames: ["method", "route", "status"],
    buckets: [
        0.005,
        0.01,
        0.025,
        0.05,
        0.1,
        0.25,
        0.5,
        1,
        2
    ],
    registers: [register]
})

const redisOperations = new client.Counter({
    name: "redis_operations_total",
    help: "Total Redis operations performed",
    registers: [register]
});

const redisDuration = new client.Histogram({
    name: "redis_operation_duration_seconds",
    help: "Duration of Redis operations",
    buckets: [
         0.001,
        0.005,
        0.01,
        0.025,
        0.05,
        0.1
    ],
    registers: [register]
});

module.exports = {
    register,

    totalRequests,
    allowedRequests,
    blockedRequests,
    requestDuration,
    redisOperations,
    redisDuration
}