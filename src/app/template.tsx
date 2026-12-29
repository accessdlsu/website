'use client';

import { ReactNode } from 'react';
import { usePathname } from 'next/navigation';
import PageLayout from '@/components/page-layout';
import { PixelPageTransition } from '@/components/site/PixelPageTransition';

interface TemplateProps {
  children: ReactNode;
}

export default function Template({ children }: TemplateProps) {
  const pathname = usePathname();
  if (pathname === '/playground/navbar') {
    return children;
  }
  const hideNavbar = pathname?.startsWith('/playground/migration') ?? false;

  return (
    <PageLayout hideNavbar={hideNavbar}>
      <PixelPageTransition />
      {children}
    </PageLayout>
  );
}
