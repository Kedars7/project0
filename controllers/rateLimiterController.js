const rateLimiterService = require('../services/rateLimiterService.js');

const checkRateLimit = async (req, res) => {
    try {
        const { clientId } = req.body || {};
        const result = await rateLimiterService.checkRateLimit(clientId);

        return res.status(200).json({ result });
    } catch (error) {
        const statusCode = error.statusCode || 500;

        return res.status(statusCode).json({
            message: statusCode === 500 ? 'Error checking rate limit' : error.message,
            ...(statusCode === 500 && { error: error.message })
        });
    }

};

module.exports = {
    checkRateLimit
}
