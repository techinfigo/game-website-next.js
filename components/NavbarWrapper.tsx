'use client';

import React from 'react';
import { usePathname } from 'next/navigation';
import Navbar from './Navbar';
import { useAuth } from '@/providers/AuthProvider';

const NavbarWrapper: React.FC = () => {
  const { openLogin, isLoggedIn, logout, profile } = useAuth();
  const pathname = usePathname();

  // Standalone ad landing pages carry no site chrome.
  if (pathname?.startsWith('/webinar')) return null;

  return (
    <Navbar 
      openLogin={openLogin}
      isLoggedIn={isLoggedIn}
      onLogout={logout}
      profile={profile}
    />
  );
};

export default NavbarWrapper;
