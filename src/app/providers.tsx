'use client';

import { QueryClientProvider } from '@tanstack/react-query';
import { queryClient } from '@/lib/queryClient';
import { AuthProvider } from '@/lib/auth';
import { Toaster } from '@/components/ui/sonner';

export function Providers({
  children,
  hasRefreshCookie,
}: {
  children: React.ReactNode;
  hasRefreshCookie: boolean;
}) {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider hasRefreshCookie={hasRefreshCookie}>
        {children}
        <Toaster richColors position="top-right" />
      </AuthProvider>
    </QueryClientProvider>
  );
}
