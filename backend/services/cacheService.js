const NodeCache = require('node-cache');

const TTL_SECONDS = Number(process.env.CACHE_TTL_SECONDS) || 60;

const cache = new NodeCache({
  stdTTL: TTL_SECONDS,
  checkperiod: Math.max(15, Math.floor(TTL_SECONDS / 2)),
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

const getCached = (key) => cache.get(key);

const setCached = (key, value, ttl = TTL_SECONDS) => cache.set(key, value, ttl);

const recordHit = (durationMs) => {
  stats.hits += 1;
  recordSample(stats.hitResponseTimesMs, durationMs);
};

const recordMiss = (durationMs) => {
  stats.misses += 1;
  recordSample(stats.missResponseTimesMs, durationMs);
};

const invalidateHubCache = () => {
  const keys = cache.keys().filter((k) => k.startsWith('hub'));
  if (keys.length) {
    cache.del(keys);
  }
  stats.invalidations += 1;
  stats.lastInvalidatedAt = new Date().toISOString();
};

const getCacheStats = () => {
  const total = stats.hits + stats.misses;
  return {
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
  getCached,
  setCached,
  recordHit,
  recordMiss,
  invalidateHubCache,
  getCacheStats,
};
