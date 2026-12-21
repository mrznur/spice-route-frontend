
import type { Metadata } from 'next';
import type { ReactNode } from 'react';

import { PublicOnlyRoute } from '@/components/auth/PublicOnlyRoute';

export const metadata: Metadata = {
  robots: {
    index: false,
    follow: false,
    noarchive: true,
  },
};

export default function AuthLayout({
  children,
}: {
  children: ReactNode;
}) {
  return <PublicOnlyRoute>{children}</PublicOnlyRoute>;
}
