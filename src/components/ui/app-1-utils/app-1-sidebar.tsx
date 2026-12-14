'use client';

import * as React from 'react';
import { LayoutDashboard, Users, Settings, HelpCircle, LogOut, Building2 } from 'lucide-react';

import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from '@/components/ui/sidebar';
import { cn } from '@/lib/utils';
import { useAuth } from '@/lib/auth';

interface App1SidebarProps {
  restaurantName?: string;
}

const navigation = [
  { name: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
  { name: 'Team', href: '/dashboard/team', icon: Users },
  { name: 'Restaurants', href: '/dashboard/restaurants', icon: Building2 },
  { name: 'Settings', href: '/dashboard/settings', icon: Settings },
  { name: 'Help', href: '/dashboard/help', icon: HelpCircle },
];

export function App1Sidebar({ restaurantName = 'SpiceRoute' }: App1SidebarProps) {
  const { state } = useSidebar();
  const { isSuperAdmin } = useAuth();

  return (
    <Sidebar>
      <SidebarHeader>
        <div className='flex items-center gap-2 px-3'>
          <div className='flex h-8 w-8 items-center justify-center rounded-lg bg-primary'>
            <Building2 className='h-5 w-5 text-primary-foreground' />
          </div>
          <div className={cn('flex flex-col', state === 'collapsed' && 'hidden')}>
            <span className='font-semibold text-lg'>{restaurantName}</span>
            <span className='text-xs text-muted-foreground'>
              {isSuperAdmin ? 'SuperAdmin' : 'by SpiceRoute'}
            </span>
          </div>
        </div>
      </SidebarHeader>
      <SidebarContent>
        <SidebarMenu>
          {navigation.map((item) => (
            <SidebarMenuItem key={item.name}>
              <SidebarMenuButton asChild>
                <a href={item.href} className='flex items-center gap-2'>
                  <item.icon className='h-5 w-5' aria-hidden='true' />
                  <span>{item.name}</span>
                </a>
              </SidebarMenuButton>
            </SidebarMenuItem>
          ))}
        </SidebarMenu>
      </SidebarContent>
      <SidebarFooter>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton asChild>
              <a href='/logout' className='flex items-center gap-2 text-red-500'>
                <LogOut className='h-5 w-5' aria-hidden='true' />
                <span>Sign out</span>
              </a>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
    </Sidebar>
  );
}