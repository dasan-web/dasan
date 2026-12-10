const DEFAULT_SITE_URL = 'https://www.dspharm.com';

/**
 * Return the canonical public site origin without a trailing slash.
 * Uses NEXT_PUBLIC_SITE_URL when configured, defaulting to https://www.dspharm.com.
 */
export function getSiteUrl(): string {
  const raw = (process.env.NEXT_PUBLIC_SITE_URL || '').trim();
  if (!raw) return DEFAULT_SITE_URL;
  try {
    const parsed = new URL(raw.startsWith('http://') || raw.startsWith('https://') ? raw : `https://${raw}`);
    return `${parsed.protocol}//${parsed.host}`;
  } catch {
    return DEFAULT_SITE_URL;
  }
}

export function getSiteUrlObject(): URL {
  return new URL(getSiteUrl());
}
