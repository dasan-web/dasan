import React from 'react';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: '관리자 포털 | 다산제약',
  robots: {
    index: false,
    follow: false,
    nocache: true,
    googleBot: {
      index: false,
      follow: false,
      noimageindex: true,
    },
  },
};

export default function ManagementLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="management-root select-text min-h-screen">
      {children}
    </div>
  );
}
