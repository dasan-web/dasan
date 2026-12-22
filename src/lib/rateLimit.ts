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

function normalizeIpValue(raw: string | null | undefined): string | null {
  if (!raw) return null;
  let cleaned = raw.trim().replace(/^::ffff:/i, '');
  if (cleaned === '::1') cleaned = '127.0.0.1';
  if (!cleaned || cleaned.length > 64) return null;
  // Accept standard IPv4 / IPv6 characters only (blocks header injection / arbitrary strings)
  if (!/^[0-9a-fA-F:.]+$/.test(cleaned)) return null;
  return cleaned;
}

/**
 * Extract client IP preferring edge/proxy-guaranteed headers over client-spoofable X-Forwarded-For leftmost entries.
 */
export function getClientIp(request: Request): string {
  // 1. Platform-guaranteed edge IP headers (overwritten by Vercel / Cloudflare)
  const vercelIp = normalizeIpValue(request.headers.get('x-vercel-forwarded-for')?.split(',')[0]);
  if (vercelIp) return vercelIp;

  const cfIp = normalizeIpValue(request.headers.get('cf-connecting-ip'));
  if (cfIp) return cfIp;

  // 2. Reverse-proxy single-hop IP header (e.g. Nginx `proxy_set_header X-Real-IP $remote_addr`)
  const realIp = normalizeIpValue(request.headers.get('x-real-ip'));
  if (realIp) return realIp;

  // 3. Fallback to rightmost non-empty X-Forwarded-For hop (harder to spoof than leftmost client entry)
  const forwarded = request.headers.get('x-forwarded-for');
  if (forwarded) {
    const parts = forwarded.split(',').map((p) => p.trim()).filter(Boolean);
    const rightmost = normalizeIpValue(parts[parts.length - 1]);
    if (rightmost) return rightmost;
  }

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
