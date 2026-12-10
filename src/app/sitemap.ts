import type { MetadataRoute } from 'next';
import { getSiteUrl } from '@/lib/siteUrl';
import { navigationData } from '@/lib/navigation';
import { query } from '@/lib/db';

export const dynamic = 'force-dynamic';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const siteUrl = getSiteUrl();
  const now = new Date();

  const staticPaths = new Set<string>([
    '/',
    '/privacy',
    '/contact/careers/apply',
  ]);

  for (const grand of navigationData) {
    for (const major of grand.majors) {
      if (major.link && major.link.startsWith('/')) {
        staticPaths.add(major.link);
      }
      for (const sub of major.subMenus) {
        if (sub.link && sub.link.startsWith('/')) {
          staticPaths.add(sub.link);
        }
      }
    }
  }

  // Exclude hidden routes if configured in DB
  let hiddenKeys = new Set<string>(['business/finished/pharmacy', 'about/location']);
  try {
    const hiddenRows = await query<any[]>(
      'SELECT page_key FROM admin_contents WHERE is_hidden = 1'
    );
    if (Array.isArray(hiddenRows)) {
      hiddenKeys = new Set(hiddenRows.map((r) => String(r.page_key || '').replace(/^\//, '')));
    }
  } catch (err) {
    console.error('Sitemap hidden menu lookup error:', err);
  }

  const entries: MetadataRoute.Sitemap = [];

  for (const path of staticPaths) {
    const rel = path.replace(/^\//, '');
    if (rel && hiddenKeys.has(rel)) continue;

    const isHome = path === '/';
    const enPath = isHome ? '/en' : `/en${path}`;

    entries.push({
      url: `${siteUrl}${isHome ? '' : path}`,
      lastModified: now,
      changeFrequency: isHome ? 'weekly' : 'monthly',
      priority: isHome ? 1.0 : 0.8,
      alternates: {
        languages: {
          ko: `${siteUrl}${isHome ? '' : path}`,
          en: `${siteUrl}${enPath}`,
        },
      },
    });

    entries.push({
      url: `${siteUrl}${enPath}`,
      lastModified: now,
      changeFrequency: isHome ? 'weekly' : 'monthly',
      priority: isHome ? 0.9 : 0.7,
    });
  }

  // Dynamic product detail pages
  try {
    const products = await query<any[]>('SELECT id FROM products ORDER BY id ASC');
    if (Array.isArray(products)) {
      for (const p of products) {
        entries.push({
          url: `${siteUrl}/business/finished/search/${p.id}`,
          lastModified: now,
          changeFrequency: 'monthly',
          priority: 0.6,
        });
      }
    }
  } catch (err) {
    console.error('Sitemap products lookup error:', err);
  }

  return entries;
}
