'use client';

import Header from "./header";
import { Footer } from "./footer";
import ScrollToTopButton from "./scroll-to-top-button";
import { ReactNode } from 'react';

interface PageLayoutProps {
  children: ReactNode;
  hideNavbar?: boolean;
}

export default function PageLayout({ children, hideNavbar = false }: PageLayoutProps) {
  return (
    <>
      {!hideNavbar && <Header />}
      {children}
      <Footer />
      <ScrollToTopButton />
    </>
  );
}
