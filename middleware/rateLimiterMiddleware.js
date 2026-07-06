const rateLimiterService = require('../services/rateLimiterService.js');

const createRateLimitMiddleware = (options = {}) => {
	const {
		clientIdSource = 'body',
		clientIdHeader = 'x-client-id'
	} = options;

	return async (req, res, next) => {
		try {
			let clientId;

			if (clientIdSource === 'params') {
				clientId = req.params?.clientId;
			} else if (clientIdSource === 'headers') {
				clientId = req.headers[clientIdHeader];
			} else {
				clientId = req.body?.clientId;
			}

			if (!clientId || typeof clientId !== 'string' || !clientId.trim()) {
				return res.status(400).json({
					message: 'clientId is required'
				});
			}

			const result = await rateLimiterService.checkRateLimit(clientId.trim());

                        res.set({
    "X-RateLimit-Limit": result.capacity,
    "X-RateLimit-Remaining": result.remaining
});


			if (!result.allowed) {
				return res.status(429).json({
					message: 'Too many requests',
					remaining: result.remaining,
					capacity: result.capacity
				});
			}
			req.rateLimit = result;
            req.clientId = clientId.trim();
			return next();
		} catch (error) {
			console.error(error);

return res.status(500).json({
    success: false,
    message: "Internal Server Error"
});
		}
	};
};

module.exports = {
	createRateLimitMiddleware
};
