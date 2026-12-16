'use client';

import React from 'react';
import { usePathname } from 'next/navigation';

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isHomePage = pathname === '/';

  return (
    <div
      className={`min-h-screen flex flex-col transition-colors duration-200 ${
        isHomePage ? 'bg-white' : 'bg-[#EEF2F6]'
      }`}
    >
      {children}
    </div>
  );
}
