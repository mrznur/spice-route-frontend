'use client';

import { useEffect, type ReactNode } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/auth';

export function PublicOnlyRoute({ children }: { children: ReactNode }) {
  const { user, isLoading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!isLoading && user) {
      router.replace(
        user.role === 'SUPER_ADMIN' ? '/admin' : '/dashboard'
      );
    }
  }, [user, isLoading, router]);

  if (isLoading || user) {
    return (
      <div
        className="min-h-screen flex items-center justify-center"
        style={{ background: 'var(--ds-bg)' }}
      >
        <div className="w-8 h-8 rounded-full border-2 border-[var(--ds-accent)] border-t-transparent animate-spin" />
      </div>
    );
  }

  return <>{children}</>;
}
