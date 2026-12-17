import { NextResponse } from 'next/server';
import { getHiddenNavigationKeys } from '@/lib/hiddenMenus';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export async function GET() {
  const { hiddenKeys } = await getHiddenNavigationKeys();
  return NextResponse.json({ hiddenKeys });
}
