const rateLimiterService = require('../services/rateLimiterService.js');
const {
    totalRequests,
    allowedRequests,
    blockedRequests,
    requestDuration
} = require("../mertics/metrics.js");

const createRateLimitMiddleware = (options = {}) => {
	const {
		clientIdSource = 'body',
		clientIdHeader = 'x-client-id'
	} = options;

	return async (req, res, next) => {
		const endTimer = requestDuration.startTimer();
		totalRequests.inc();
		const route = req.route?.path || req.path;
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
				endTimer({
					method: req.method,
					route,
					status: 400
				});

				return res.status(400).json({
					message: 'clientId is required'
				});
			}

			const result = await rateLimiterService.checkRateLimit(clientId.trim());

			res.set({
				'X-RateLimit-Limit': result.capacity,
				'X-RateLimit-Remaining': result.remaining
			});


			if (!result.allowed) {
				blockedRequests.inc();
				endTimer({
					method: req.method,
					route,
					status: 429
				});
				return res.status(429).json({
					message: 'Too many requests',
					remaining: result.remaining,
					capacity: result.capacity
				});
			}
			req.rateLimit = result;
			req.clientId = clientId.trim();
			allowedRequests.inc();
			endTimer({
				method: req.method,
				route,
				status: 200
			});
			return next();
		} catch (error) {
			const statusCode = error.statusCode || 500;

			endTimer({
				method: req.method,
				route,
				status: statusCode
			});

			return res.status(statusCode).json({
				success: false,
				message: statusCode === 500 ? 'Internal Server Error' : error.message
			});
		}
	};
};

module.exports = {
	createRateLimitMiddleware
};
