
'use client';

import Link from 'next/link';
import Image from 'next/image';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import {
  LayoutDashboard,
  GitBranch,
  Users,
  QrCode,
  Utensils,
  ClipboardList,
  ChefHat,
  LogOut,
  X,
  ChevronLeft,
  ChevronRight,
  TrendingUp,
  MessageSquare,
  Settings,
  CreditCard,
  ReceiptText,
  CpuAi,
  Loader2,
} from 'lucide-react';

import { useAuth } from '@/lib/auth';
import api from '@/lib/api';
import { useMyRestaurant, getLogoUrl } from '@/hooks/useRestaurant';
import { cn } from '@/lib/utils';

interface NavItem {
  href: string;
  label: string;
  icon: React.ReactNode;
  ownerOnly?: boolean;
  staffRole?: 'WAITER' | 'KITCHEN_STAFF';
}

interface NavGroup {
  label: string;
  items: NavItem[];
}

const navGroups: NavGroup[] = [
  {
    label: 'Overview',
    items: [
      { href: '/dashboard', label: 'Dashboard', icon: <LayoutDashboard className="h-4 w-4" /> },
      { href: '/dashboard/performance', label: 'Performance', icon: <TrendingUp className="h-4 w-4" /> },
      { href: '/dashboard/feedback', label: 'Feedback', icon: <MessageSquare className="h-4 w-4" /> },
      { href: '/dashboard/ai', label: 'AI Insights', icon: <CpuAi className="h-4 w-4" /> },
    ],
  },
  {
    label: 'Restaurant',
    items: [
      { href: '/dashboard/branches', label: 'Branches', icon: <GitBranch className="h-4 w-4" /> },
      { href: '/dashboard/qr', label: 'Tables & QR', icon: <QrCode className="h-4 w-4" /> },
      { href: '/dashboard/menu', label: 'Menu', icon: <Utensils className="h-4 w-4" /> },
      { href: '/dashboard/orders', label: 'Orders', icon: <ClipboardList className="h-4 w-4" /> },
      { href: '/dashboard/bills', label: 'Bills & payments', icon: <ReceiptText className="h-4 w-4" /> },
      { href: '/dashboard/kitchen', label: 'Kitchen display', icon: <ChefHat className="h-4 w-4" />, staffRole: 'KITCHEN_STAFF' },
      { href: '/dashboard/waiter', label: 'Serving queue', icon: <ClipboardList className="h-4 w-4" />, staffRole: 'WAITER' },
      { href: '/dashboard/staff', label: 'Staff', icon: <Users className="h-4 w-4" />, ownerOnly: true },
      { href: '/dashboard/managers', label: 'Team', icon: <Users className="h-4 w-4" />, ownerOnly: true },
    ],
  },
  {
    label: 'Admin',
    items: [
      { href: '/dashboard/settings', label: 'Settings', icon: <Settings className="h-4 w-4" />, ownerOnly: true },
      { href: '/dashboard/subscription', label: 'Billing & Plan', icon: <CreditCard className="h-4 w-4" />, ownerOnly: true },
    ],
  },
];

interface SidebarProps {
  collapsed?: boolean;
  onClose?: () => void;
  onToggleCollapse?: () => void;
}

export function Sidebar({
  collapsed = false,
  onClose,
  onToggleCollapse,
}: SidebarProps) {
  const pathname = usePathname();
  const router = useRouter();

  const { user, logout, isOwner } = useAuth();

  // Managers cannot access /api/restaurants/me. Their authenticated profile
  // already includes the tenant restaurant name, so use that scoped endpoint.
  const { data: managerProfile, isLoading: managerProfileLoading } = useQuery<{ restaurantName?: string }>({
    queryKey: ['manager-restaurant-branding', user?.id],
    queryFn: async () => {
      const { data } = await api.get('/api/users/me');
      return data;
    },
    enabled: !!user && user.role === 'MANAGER',
    staleTime: 5 * 60 * 1000,
  });

  // Restaurant branding
  const {
    data: restaurant,
    isLoading: restaurantLoading,
  } = useMyRestaurant(
    !!user && (user.role === 'OWNER' || user.role === 'MANAGER'),
  );

  const restaurantName = user?.role === 'MANAGER'
    ? managerProfile?.restaurantName
    : restaurant?.name;
  const brandingLoading = user?.role === 'MANAGER'
    ? managerProfileLoading
    : restaurantLoading;

  const restaurantLogo = restaurant
    ? restaurant.hasLogo
      ? getLogoUrl(restaurant.slug)
      : restaurant.logoUrl
    : null;

  const restaurantInitials =
    restaurantName
      ?.trim()
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0])
      .join('')
      .toUpperCase() || 'R';

  // Track logo loading and failures by URL.
  const [logoLoadedSrc, setLogoLoadedSrc] = useState<string | null>(null);
  const [failedLogoSrc, setFailedLogoSrc] = useState<string | null>(null);

  const isLogoLoading =
    !!restaurantLogo &&
    logoLoadedSrc !== restaurantLogo &&
    failedLogoSrc !== restaurantLogo;

  // Navigation loading
  const [pendingHref, setPendingHref] = useState<string | null>(null);

  useEffect(() => {
    setPendingHref(null);
  }, [pathname]);

  async function handleLogout() {
    await logout();
    router.replace('/login');
  }

  function isActive(href: string) {
    if (href === '/dashboard') {
      return pathname === '/dashboard';
    }

    return pathname.startsWith(href);
  }

  const initials =
    user?.name
      ?.split(' ')
      .map((n) => n[0])
      .slice(0, 2)
      .join('')
      .toUpperCase() ?? '?';

  const roleLabel: Record<string, string> = {
    OWNER: 'Owner',
    MANAGER: 'Manager',
    SUPER_ADMIN: 'Super Admin',
    WAITER: 'Waiter',
    KITCHEN_STAFF: 'Kitchen Staff',
  };

  // Shared restaurant logo presentation.
  function RestaurantLogo({ size = 36 }: { size?: number }) {
    const showSkeleton = brandingLoading || isLogoLoading;

    return (
      <div
        className="relative flex flex-shrink-0 items-center justify-center overflow-hidden rounded"
        style={{ width: size, height: size }}
      >
        {restaurantLogo && failedLogoSrc !== restaurantLogo ? (
          <Image
            key={restaurantLogo}
            src={restaurantLogo}
            alt={`${restaurantName ?? 'Restaurant'} logo`}
            fill
            unoptimized
            sizes={`${size}px`}
            className="object-contain"
            style={{
              opacity: logoLoadedSrc === restaurantLogo ? 1 : 0,
              transition: 'opacity 150ms ease',
            }}
            onLoad={() => setLogoLoadedSrc(restaurantLogo)}
            onError={() => setFailedLogoSrc(restaurantLogo)}
          />
        ) : null}

        {showSkeleton && (
          <div
            className="absolute inset-0 animate-pulse rounded"
            style={{ background: 'var(--ds-elevated)' }}
          />
        )}

        {!brandingLoading &&
          !isLogoLoading &&
          (!restaurantLogo || failedLogoSrc === restaurantLogo) && (
            <span
              className="flex h-full w-full items-center justify-center text-xs font-bold"
              style={{
                background: 'var(--ds-accent)',
                color: 'var(--ds-cream)',
              }}
            >
              {restaurantInitials}
            </span>
          )}
      </div>
    );
  }

  return (
    <aside
      className={cn(
        'flex h-full flex-col select-none transition-all duration-200 flex-shrink-0',
        collapsed ? 'w-14' : 'w-[260px]',
      )}
      style={{
        background: 'var(--ds-sidebar)',
        borderRight: '1px solid var(--ds-border)',
      }}
    >
      {/* Branding */}
      <div
        className={cn(
          'flex items-center h-16 flex-shrink-0 px-3',
          collapsed ? 'justify-center' : 'justify-between',
        )}
        style={{ borderBottom: '1px solid var(--ds-border)' }}
      >
        {!collapsed ? (
          <Link
            href="/dashboard"
            className="logo-link flex items-center gap-2.5 min-w-0"
          >
            <RestaurantLogo />

            <div className="min-w-0 flex-1">
              {brandingLoading ? (
                <>
                  <div
                    className="h-3.5 w-28 animate-pulse rounded"
                    style={{ background: 'var(--ds-elevated)' }}
                  />
                  <div
                    className="mt-1.5 h-2.5 w-20 animate-pulse rounded"
                    style={{ background: 'var(--ds-elevated)' }}
                  />
                </>
              ) : (
                <>
                  <p
                    className="truncate text-sm font-semibold"
                    style={{ color: 'var(--ds-text)' }}
                  >
                    {restaurantName ?? 'Restaurant'}
                  </p>
                  <p
                    className="text-[10px]"
                    style={{ color: 'var(--ds-text-3)' }}
                  >
                    By SpiceRoute
                  </p>
                </>
              )}
            </div>
          </Link>
        ) : (
          <Link
            href="/dashboard"
            title={restaurantName ?? 'Restaurant'}
            className="flex items-center justify-center"
          >
            <RestaurantLogo />
          </Link>
        )}

        <div className="flex items-center gap-1">
          {!collapsed && onToggleCollapse && (
            <button
              type="button"
              aria-label="Collapse sidebar"
              onClick={onToggleCollapse}
              className="hidden lg:flex items-center justify-center w-6 h-6 rounded transition-colors hover:bg-white/5"
              style={{ color: 'var(--ds-text-3)' }}
            >
              <ChevronLeft className="h-3.5 w-3.5" />
            </button>
          )}

          {onClose && (
            <button
              type="button"
              aria-label="Close navigation menu"
              onClick={onClose}
              className="lg:hidden flex items-center justify-center w-6 h-6 rounded transition-colors hover:bg-white/5"
              style={{ color: 'var(--ds-text-3)' }}
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto py-3 px-2 space-y-4">
        {navGroups.map((group) => {
          const visibleItems = group.items.filter((item) => {
            if (item.ownerOnly && !isOwner) return false;
            if (item.staffRole && (user?.role === 'WAITER' || user?.role === 'KITCHEN_STAFF') && user.role !== item.staffRole) return false;
            if (user?.role === 'WAITER') return item.href === '/dashboard/waiter';
            if (user?.role === 'KITCHEN_STAFF') return item.href === '/dashboard/kitchen';
            return true;
          });

          if (visibleItems.length === 0) return null;

          return (
            <div key={group.label}>
              {!collapsed && (
                <p
                  className="px-2 mb-1 text-[10px] font-semibold uppercase tracking-widest"
                  style={{ color: 'var(--ds-text-3)' }}
                >
                  {group.label}
                </p>
              )}

              <div className="space-y-0.5">
                {visibleItems.map((item) => {
                  const active = isActive(item.href);
                  const pending = pendingHref === item.href;

                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => {
                        if (!active) {
                          setPendingHref(item.href);
                        }

                        onClose?.();
                      }}
                      aria-current={active ? 'page' : undefined}
                      aria-busy={pending}
                      title={collapsed ? item.label : undefined}
                      className={cn(
                        'flex items-center gap-2.5 rounded text-sm transition-colors',
                        collapsed
                          ? 'justify-center h-9 w-9 mx-auto'
                          : 'px-2.5 py-2',
                      )}
                      style={
                        active
                          ? {
                              background: 'var(--ds-accent-muted)',
                              color: 'var(--ds-accent-text)',
                              borderLeft: '2px solid var(--ds-accent-bright)',
                            }
                          : {
                              color: 'var(--ds-text-2)',
                              paddingLeft: collapsed ? undefined : '0.625rem',
                            }
                      }
                      onMouseEnter={(e) => {
                        if (!active) {
                          e.currentTarget.style.background = 'var(--ds-hover)';
                        }
                      }}
                      onMouseLeave={(e) => {
                        if (!active) {
                          e.currentTarget.style.background = '';
                        }
                      }}
                    >
                      <span className="flex-shrink-0">
                        {pending ? (
                          <Loader2 className="h-4 w-4 animate-spin" />
                        ) : (
                          item.icon
                        )}
                      </span>

                      {!collapsed && (
                        <span className="font-medium">{item.label}</span>
                      )}
                    </Link>
                  );
                })}
              </div>
            </div>
          );
        })}
      </nav>

      {/* Expand collapsed sidebar */}
      {collapsed && onToggleCollapse && (
        <div className="hidden lg:flex justify-center pb-3">
          <button
            type="button"
            aria-label="Expand sidebar"
            onClick={onToggleCollapse}
            className="flex items-center justify-center w-7 h-7 rounded transition-colors hover:bg-white/5"
            style={{ color: 'var(--ds-text-3)' }}
          >
            <ChevronRight className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      {/* User profile */}
      <div
        className={cn('flex-shrink-0', collapsed ? 'p-2' : 'p-3')}
        style={{ borderTop: '1px solid var(--ds-border)' }}
      >
        {collapsed ? (
          <button
            onClick={handleLogout}
            title="Sign out"
            className="flex items-center justify-center w-full h-8 rounded transition-colors hover:bg-white/5"
            style={{ color: 'var(--ds-text-3)' }}
          >
            <LogOut className="h-3.5 w-3.5" />
          </button>
        ) : (
          <div className="flex items-center gap-2.5 group">
            <div
              className="flex-shrink-0 flex items-center justify-center w-7 h-7 rounded-full text-xs font-semibold"
              style={{
                background: 'var(--ds-accent)',
                color: 'var(--ds-cream)',
              }}
            >
              {initials}
            </div>

            <div className="flex-1 min-w-0">
              <p
                className="text-xs font-medium truncate"
                style={{ color: 'var(--ds-text)' }}
              >
                {user?.name}
              </p>
              <p
                className="text-[10px] truncate"
                style={{ color: 'var(--ds-text-3)' }}
              >
                {user?.role ? roleLabel[user.role] ?? user.role : ''}
              </p>
            </div>

            <button
              onClick={handleLogout}
              title="Sign out"
              className="flex-shrink-0 flex items-center justify-center w-6 h-6 rounded transition-colors hover:bg-white/5 opacity-0 group-hover:opacity-100"
              style={{ color: 'var(--ds-text-3)' }}
            >
              <LogOut className="h-3.5 w-3.5" />
            </button>
          </div>
        )}
      </div>
    </aside>
  );
}
