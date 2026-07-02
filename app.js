const express = require('express');

const healthRoute = require('./routes/healthRoute.js');
const redisRoute = require('./routes/redisRoute.js');
const rateLimiterRoute = require('./routes/rateLimiterRoute.js');
// const clientRoute = require('./routes/clientRoute.js');

const app = express();

app.use(express.json());

app.use('/health', healthRoute);
app.use('/api/v1/redis', redisRoute);
app.use('/api/v1/rate-limit', rateLimiterRoute);
// app.use('/api/v1/client',clientRoute);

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