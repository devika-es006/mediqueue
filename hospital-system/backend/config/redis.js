const { createClient } = require('redis');

let redisClient;

const connectRedis = async () => {
  redisClient = createClient({ url: process.env.REDIS_URL || 'redis://127.0.0.1:6379' });

  redisClient.on('error', (err) => console.error('[Redis] Client Error', err));
  redisClient.on('connect', () => console.log('[Redis] Connected'));

  await redisClient.connect();
  return redisClient;
};

const getRedisClient = () => {
  if (!redisClient) {
    throw new Error('Redis client not initialized. Call connectRedis() first.');
  }
  return redisClient;
};

module.exports = { connectRedis, getRedisClient };
