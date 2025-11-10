import Redis from 'ioredis';
import { config } from './env.js';

let redis;
let redisReady = false;

function createStub() {
  const noop = async () => null;
  return {
    set: noop,
    get: noop,
    keys: async () => [],
    duplicate: () => createStub(),
  };
}

export function getRedis() {
  if (redis) return redis;
  try {
    const client = new Redis(config.redisUrl, {
      lazyConnect: true,
      enableReadyCheck: false,
      maxRetriesPerRequest: 1,
      retryStrategy: (times) => (times > 2 ? null : 200),
      reconnectOnError: () => false,
    });
    // Safe wrappers to swallow errors so app keeps running if Redis is down
    const wrap = (method) => async (...args) => {
      try { return await client[method](...args); } catch { return null; }
    };
    const safeClient = {
      set: wrap('set'),
      get: wrap('get'),
      keys: async (pattern) => {
        try { return await client.keys(pattern); } catch { return []; }
      },
      duplicate: () => safeClient, // For adapter; if Redis is down adapter just becomes no-op
    };
  client.on('connect', () => { console.log('Redis connected'); redisReady = true; });
    client.on('error', (e) => {
      if (e?.code === 'ECONNREFUSED') {
        console.warn('Redis unavailable, using stub');
      } else {
        console.warn('Redis error', e?.message);
      }
    });
    // Do not force connect immediately; first command will attempt.
    redis = safeClient;
  } catch {
    redis = createStub();
  }
  return redis;
}

export function isRedisAvailable() {
  return redisReady;
}
