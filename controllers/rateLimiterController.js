const rateLimiterService = require('../services/rateLimiterService.js');

const checkRateLimit = async (req, res) => {

        const { clientId } = req.body;
        try {
            const result = await rateLimiterService.checkRateLimit(clientId);
            res.status(200).json({
                result
            })
        }
        catch(error) {
            res.status(500).json({
                message: 'Error checking rate limit',
                error: error.message
            })
        }

};

module.exports = {
    checkRateLimit
}