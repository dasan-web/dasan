import { query } from '@/lib/db';

export const DEFAULT_HIDDEN_KEYS = ['business/finished/pharmacy', 'about/location', 'header/eng'];

export async function getHiddenNavigationKeys(): Promise<{ hiddenKeys: string[]; fromDb: boolean }> {
  try {
    const results = await query<{ page_key: string }[]>(
      'SELECT page_key FROM admin_contents WHERE is_hidden = 1'
    );

    const hiddenKeys = Array.isArray(results)
      ? results.map((row) => {
          let key = row.page_key || '';
          if (key.startsWith('seo/')) {
            key = key.substring(4);
          }
          return key;
        }).filter(Boolean)
      : [];

    return { hiddenKeys, fromDb: true };
  } catch (err) {
    console.error('Failed to load hidden navigation keys:', err);
    return { hiddenKeys: DEFAULT_HIDDEN_KEYS, fromDb: false };
  }
}
