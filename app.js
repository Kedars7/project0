const express = require('express');

const healthRoute = require('./routes/healthRoute.js');
const redisRoute = require('./routes/redisRoute.js');
const rateLimiterRoute = require('./routes/rateLimiterRoute.js');
const clientRoute = require('./routes/clientRoute.js');
const metricsRoute = require('./routes/metricsRoute.js');

const testRoute = require('./routes/testRoute.js');

const app = express();

app.use(express.json());
app.use('/api/v1/test', testRoute);

app.use('/health', healthRoute);
app.use('/api/v1/redis', redisRoute);
app.use('/api/v1/rate-limit', rateLimiterRoute);
app.use('/api/v1/client', clientRoute);
app.use('/api/v1/metrics', metricsRoute);

app.get('/', (req, res) => {
    res.status(200).json({
        message: 'Welcome to the API',
        status: "running"
    });
});

app.use((req, res) => {
    res.status(404).json({
        message: 'Route not found',
        status: "error"
    })
})

module.exports = app;