/**
 * Small fixed-window in-memory rate limiter for public abuse controls.
 *
 * This is intentionally simple for the single-instance MVP. In a multi-instance
 * deployment the store must be replaced with a shared backend (for example
 * Redis) so limits apply across all server instances.
 */

export interface RateLimitOptions {
  /** Maximum number of requests allowed inside the window. */
  limit: number;
  /** Window duration in milliseconds. */
  windowMs: number;
  /** Injectable clock for deterministic tests. */
  now?: number;
}

export interface RateLimitResult {
  allowed: boolean;
  limit: number;
  remaining: number;
  /** Seconds until the current window resets. */
  retryAfterSeconds: number;
  resetAt: number;
}

interface RateLimitBucket {
  count: number;
  resetAt: number;
}

const MAX_BUCKETS = 10_000;

const buckets = new Map<string, RateLimitBucket>();

function pruneExpired(now: number): void {
  for (const [key, bucket] of buckets) {
    if (bucket.resetAt <= now) {
      buckets.delete(key);
    }
  }
}

export function checkRateLimit(
  key: string,
  options: RateLimitOptions,
): RateLimitResult {
  const now = options.now ?? Date.now();
  const limit = Math.max(1, Math.trunc(options.limit));
  const windowMs = Math.max(1, Math.trunc(options.windowMs));

  let bucket = buckets.get(key);

  if (!bucket || bucket.resetAt <= now) {
    bucket = { count: 0, resetAt: now + windowMs };
    buckets.set(key, bucket);
  }

  const retryAfterSeconds = Math.max(
    1,
    Math.ceil((bucket.resetAt - now) / 1000),
  );

  if (bucket.count >= limit) {
    return {
      allowed: false,
      limit,
      remaining: 0,
      retryAfterSeconds,
      resetAt: bucket.resetAt,
    };
  }

  bucket.count += 1;

  if (buckets.size > MAX_BUCKETS) {
    pruneExpired(now);

    // Still over the cap: drop the oldest insertion-order entry.
    while (buckets.size > MAX_BUCKETS) {
      const oldestKey = buckets.keys().next().value;
      if (oldestKey === undefined) break;
      buckets.delete(oldestKey);
    }
  }

  return {
    allowed: true,
    limit,
    remaining: Math.max(0, limit - bucket.count),
    retryAfterSeconds,
    resetAt: bucket.resetAt,
  };
}

/**
 * Clears limiter state. Intended for tests and controlled administrative use.
 */
export function resetRateLimits(): void {
  buckets.clear();
}
