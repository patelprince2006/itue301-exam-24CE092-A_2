const NodeCache = require('node-cache');

const TTL_SECONDS = 60;
const HUBS_CACHE_KEY = 'hubs:all';

const cache = new NodeCache({
  stdTTL: TTL_SECONDS,
  checkperiod: 30,
  useClones: true,
});

const stats = {
  hits: 0,
  misses: 0,
  invalidations: 0,
  hitResponseTimesMs: [],
  missResponseTimesMs: [],
  lastInvalidatedAt: null,
};

const recordSample = (arr, value) => {
  arr.push(Number(value.toFixed(3)));
  if (arr.length > 100) arr.shift();
};

const avg = (arr) => {
  if (!arr.length) return 0;
  const sum = arr.reduce((acc, n) => acc + n, 0);
  return Number((sum / arr.length).toFixed(3));
};

const getCached = (key = HUBS_CACHE_KEY) => cache.get(key);

const setCached = (key = HUBS_CACHE_KEY, value, ttl = TTL_SECONDS) => cache.set(key, value, ttl);

const recordHit = (durationMs) => {
  stats.hits += 1;
  recordSample(stats.hitResponseTimesMs, durationMs);
};

const recordMiss = (durationMs) => {
  stats.misses += 1;
  recordSample(stats.missResponseTimesMs, durationMs);
};

const invalidateHubCache = () => {
  cache.del(HUBS_CACHE_KEY);
  stats.invalidations += 1;
  stats.lastInvalidatedAt = new Date().toISOString();
};

const getCacheStats = () => {
  const total = stats.hits + stats.misses;
  return {
    cacheKey: HUBS_CACHE_KEY,
    ttlSeconds: TTL_SECONDS,
    keysCount: cache.keys().length,
    hits: stats.hits,
    misses: stats.misses,
    hitRatePercent: total > 0 ? Number(((stats.hits / total) * 100).toFixed(1)) : 0,
    invalidations: stats.invalidations,
    avgHitTimeMs: avg(stats.hitResponseTimesMs),
    avgMissTimeMs: avg(stats.missResponseTimesMs),
    lastInvalidatedAt: stats.lastInvalidatedAt,
  };
};

module.exports = {
  cache,
  HUBS_CACHE_KEY,
  getCached,
  setCached,
  recordHit,
  recordMiss,
  invalidateHubCache,
  getCacheStats,
};
