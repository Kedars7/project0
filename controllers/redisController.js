const redisClient = require('../config/redis.js');

const testRedis = async (req, res) => {
    try {
        await redisClient.set('testKey', 'Hello Redis!');
        const value = await redisClient.get('testKey');

        res.status(200).json({
            success: true,
            message: 'Redis is working!',
            data: value
        })
    }
    catch(error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

module.exports = {
    testRedis
}