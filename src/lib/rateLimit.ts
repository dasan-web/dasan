type Bucket = {
  timestamps: number[];
};

const globalForRateLimit = globalThis as unknown as {
  __dasanRateLimitBuckets?: Map<string, Bucket>;
};

const buckets =
  globalForRateLimit.__dasanRateLimitBuckets ??
  (globalForRateLimit.__dasanRateLimitBuckets = new Map<string, Bucket>());

let lastCleanup = 0;

function cleanupStaleBuckets(now: number) {
  if (now - lastCleanup < 60_000) return;
  lastCleanup = now;
  const maxRetentionMs = 60 * 60 * 1000;
  for (const [key, bucket] of buckets.entries()) {
    const fresh = bucket.timestamps.filter((t) => now - t < maxRetentionMs);
    if (fresh.length === 0) {
      buckets.delete(key);
    } else {
      bucket.timestamps = fresh;
    }
  }
}

export function getClientIp(request: Request): string {
  const forwarded = request.headers.get('x-forwarded-for');
  if (forwarded) {
    const first = forwarded.split(',')[0]?.trim();
    if (first) return first;
  }
  const realIp = request.headers.get('x-real-ip')?.trim();
  if (realIp) return realIp;
  return 'unknown';
}

export function checkRateLimit(
  key: string,
  maxAttempts: number,
  windowMs: number
): { allowed: boolean; remaining: number; retryAfterSec: number } {
  const now = Date.now();
  cleanupStaleBuckets(now);

  const bucket = buckets.get(key) ?? { timestamps: [] };
  bucket.timestamps = bucket.timestamps.filter((t) => now - t < windowMs);

  if (bucket.timestamps.length >= maxAttempts) {
    const oldest = bucket.timestamps[0];
    const retryAfterSec = Math.max(1, Math.ceil((oldest + windowMs - now) / 1000));
    buckets.set(key, bucket);
    return { allowed: false, remaining: 0, retryAfterSec };
  }

  bucket.timestamps.push(now);
  buckets.set(key, bucket);
  return {
    allowed: true,
    remaining: Math.max(0, maxAttempts - bucket.timestamps.length),
    retryAfterSec: 0,
  };
}

/**
 * Clear all in-memory login rate-limit buckets for a specific admin username
 * (used when a super admin unlocks an account).
 */
export function clearLoginRateLimitForUsername(username: string): number {
  const suffix = `:${username.trim().toLowerCase()}`;
  let cleared = 0;
  for (const key of Array.from(buckets.keys())) {
    if (key.startsWith('admin:login:') && key.endsWith(suffix)) {
      buckets.delete(key);
      cleared++;
    }
  }
  return cleared;
}
