import React from 'react';
import { redirect } from 'next/navigation';
import { getValidAdminSession } from '@/lib/auth';

export default async function ManagementDashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getValidAdminSession();

  if (!session) {
    redirect('/management/login');
  }

  return <>{children}</>;
}
