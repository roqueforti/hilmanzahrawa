const buckets = new Map<string, number[]>();

export interface RateLimitResult {
  allowed: boolean;
  remaining: number;
  resetAt: number;
}

export function checkRateLimit(
  key: string,
  limit: number = 60,
  windowMs: number = 60_000
): RateLimitResult {
  const now = Date.now();
  const cutoff = now - windowMs;
  const timestamps = (buckets.get(key) || []).filter((t) => t > cutoff);

  if (timestamps.length >= limit) {
    const oldest = timestamps[0] || now;
    return {
      allowed: false,
      remaining: 0,
      resetAt: oldest + windowMs,
    };
  }

  timestamps.push(now);
  buckets.set(key, timestamps);

  // Prevent unbounded growth in long-lived instances
  if (buckets.size > 1000) {
    for (const [k, list] of buckets.entries()) {
      if (list.every((t) => t <= cutoff)) buckets.delete(k);
    }
  }

  return {
    allowed: true,
    remaining: Math.max(0, limit - timestamps.length),
    resetAt: now + windowMs,
  };
}
