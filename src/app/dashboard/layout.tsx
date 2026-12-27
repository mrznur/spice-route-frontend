
'use client';

import { useState, useEffect } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { useAuth } from '@/lib/auth';
import { Sidebar } from '@/components/layout/Sidebar';
import { Header } from '@/components/layout/Header';
import { FloatingPlanLauncher } from '@/components/FloatingPlanLauncher';

const OWNER_ONLY_PATHS = [
  '/dashboard/staff',
  '/dashboard/managers',
  '/dashboard/settings',
  '/dashboard/subscription',
];

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { user, isLoading } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);

  const isOwnerOnlyPath = OWNER_ONLY_PATHS.some(
    (path) => pathname === path || pathname.startsWith(`${path}/`),
  );

  const requiredStaffRole = pathname.startsWith('/dashboard/kitchen')
    ? 'KITCHEN_STAFF'
    : pathname.startsWith('/dashboard/waiter')
      ? 'WAITER'
      : null;

  const hasRoleAccess = !user
    ? false
    : user.role === 'SUPER_ADMIN'
      ? false
      : user.role === 'WAITER'
        ? requiredStaffRole === 'WAITER'
        : user.role === 'KITCHEN_STAFF'
          ? requiredStaffRole === 'KITCHEN_STAFF'
          : user.role === 'MANAGER'
            ? !isOwnerOnlyPath
            : user.role === 'OWNER'
              ? true
              : true;

  useEffect(() => {
    if (isLoading) return;

    if (!user) {
      router.replace('/login');
    } else if (user.mustChangePassword) {
      router.replace('/first-login');
    } else if (user.role === 'SUPER_ADMIN') {
      router.replace('/admin');
    } else if (!hasRoleAccess) {
      if (requiredStaffRole && user.role !== requiredStaffRole) {
        router.replace('/dashboard/orders');
      } else if (user.role === 'WAITER') {
        router.replace('/dashboard/waiter');
      } else if (user.role === 'KITCHEN_STAFF') {
        router.replace('/dashboard/kitchen');
      } else {
        router.replace('/dashboard');
      }
    }
  }, [user, isLoading, hasRoleAccess, requiredStaffRole, router]);

  if (isLoading) {
    return (
      <div
        className="min-h-screen flex items-center justify-center"
        style={{ background: 'var(--ds-bg)' }}
      >
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 rounded-full border-2 border-[var(--ds-accent)] border-t-transparent animate-spin" />
          <p className="text-xs" style={{ color: 'var(--ds-text-2)' }}>
            Loading…
          </p>
        </div>
      </div>
    );
  }

  if (!user || user.mustChangePassword || !hasRoleAccess) {
    return null;
  }

  const showPlanLauncher =
    pathname !== '/dashboard' && pathname !== '/dashboard/subscription';
  const canManagePlan = user.role === 'OWNER';

  return (
    <div
      className="dashboard-shell flex h-screen overflow-hidden"
      style={{ background: 'var(--ds-bg)' }}
    >
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/60 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <div
        className={`
          fixed inset-y-0 left-0 z-50 flex-shrink-0
          transition-transform duration-200
          lg:static lg:translate-x-0
          ${sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
        `}
      >
        <Sidebar
          collapsed={collapsed}
          onClose={() => setSidebarOpen(false)}
          onToggleCollapse={() => setCollapsed((value) => !value)}
        />
      </div>

      <div className="flex flex-1 flex-col min-w-0 overflow-hidden">
        <Header onMenuClick={() => setSidebarOpen(true)} />

        <main className="min-h-0 flex-1 overflow-y-auto px-3 py-5 sm:px-5 lg:p-7">
          {showPlanLauncher && canManagePlan && <FloatingPlanLauncher />}
          {children}
        </main>
      </div>
    </div>
  );
}
