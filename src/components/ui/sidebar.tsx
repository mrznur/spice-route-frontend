'use client';

import * as React from 'react';
import * as CollapsiblePrimitive from '@radix-ui/react-collapsible';
import {
  ChevronLeft,
  ChevronRight,
  PanelLeftOpen,
} from 'lucide-react';

import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';

const SidebarContext = React.createContext<{
  state: 'expanded' | 'collapsed';
  open: boolean;
  setOpen: (open: boolean) => void;
  openMobile: boolean;
  setOpenMobile: (open: boolean) => void;
  isMobile: boolean;
  toggleSidebar: () => void;
} | null>(null);

function useSidebar() {
  const context = React.useContext(SidebarContext);
  if (!context) {
    throw new Error('useSidebar must be used within a SidebarProvider.');
  }
  return context;
}

const SidebarProvider = React.forwardRef<
  HTMLDivElement,
  React.ComponentProps<'div'> & {
    defaultOpen?: boolean;
    open?: boolean;
    onOpenChange?: (open: boolean) => void;
  }
>(({ defaultOpen = true, open, onOpenChange, children, ...props }, ref) => {
  const isMobile = React.useRef(false);
  const [openMobile, setOpenMobile] = React.useState(false);

  const [state, setState] = React.useState<'expanded' | 'collapsed'>('expanded');

  const toggleSidebar = React.useCallback(() => {
    if (isMobile.current) {
      setOpenMobile((open) => !open);
    } else {
      setState((state) => (state === 'expanded' ? 'collapsed' : 'expanded'));
    }
  }, []);

  const contextValue = React.useMemo(
    () => ({
      state,
      open: open ?? defaultOpen,
      setOpen: (open: boolean) => onOpenChange?.(open),
      openMobile,
      setOpenMobile,
      isMobile: isMobile.current,
      toggleSidebar,
    }),
    [state, open, defaultOpen, onOpenChange, openMobile, setOpenMobile, toggleSidebar],
  );

  return (
    <SidebarContext.Provider value={contextValue}>
      <div
        ref={ref}
        className={cn('group h-screen w-full flex', props.className)}
        {...props}
      >
        {children}
      </div>
    </SidebarContext.Provider>
  );
});
SidebarProvider.displayName = 'SidebarProvider';

const Sidebar = React.forwardRef<
  HTMLElement,
  React.ComponentProps<'aside'> & {
    side?: 'left' | 'right';
    variant?: 'sidebar' | 'floating' | 'inset';
    collapsible?: 'offcanvas' | 'icon' | 'none';
  }
>(({ side = 'left', variant = 'sidebar', collapsible = 'offcanvas', children, className, ...props }, ref) => {
  const { state, openMobile, isMobile } = useSidebar();

  const isCollapsed = state === 'collapsed';

  return (
    <aside
      ref={ref}
      className={cn(
        'flex h-full flex-col bg-background border-r transition-[width,padding] duration-200 ease-linear',
        variant === 'sidebar' && 'w-64',
        variant === 'floating' && 'w-64',
        variant === 'inset' && 'w-64',
        collapsible === 'icon' && !isCollapsed && 'w-64',
        collapsible === 'icon' && isCollapsed && 'w-16',
        collapsible === 'offcanvas' && isMobile && openMobile && 'w-64',
        collapsible === 'offcanvas' && isMobile && !openMobile && 'w-0',
        side === 'right' && 'border-r-0 border-l',
        className,
      )}
      {...props}
    >
      <div className='flex h-16 shrink-0 items-center gap-2 overflow-hidden p-4'>
        <CollapsiblePrimitive.Root>
          <CollapsiblePrimitive.Trigger
            asChild
            className='flex h-9 w-9 items-center justify-center rounded-md'
          >
            <PanelLeftOpen className='h-5 w-5' />
          </CollapsiblePrimitive.Trigger>
          <CollapsiblePrimitive.Content
            className={cn(
              'overflow-hidden transition-all duration-200 ease-linear',
              isCollapsed && 'h-0 w-0',
            )}
          >
            <span className='truncate font-semibold'>SpiceRoute</span>
          </CollapsiblePrimitive.Content>
        </CollapsiblePrimitive.Root>
      </div>
      <Separator className='mx-2' />
      <div className='flex flex-1 overflow-y-auto px-2 py-4'>{children}</div>
    </aside>
  );
});
Sidebar.displayName = 'Sidebar';

const SidebarTrigger = React.forwardRef<
  React.ElementRef<typeof Button>,
  React.ComponentPropsWithoutRef<typeof Button> & {
    onClick?: () => void;
  }
>(({ onClick, ...props }, ref) => {
  const { toggleSidebar } = useSidebar();

  return (
    <Button
      ref={ref}
      variant='ghost'
      size='icon'
      onClick={() => {
        toggleSidebar();
        onClick?.();
      }}
      {...props}
    >
      <ChevronLeft className='h-4 w-4' />
      <ChevronRight className='h-4 w-4' />
    </Button>
  );
});
SidebarTrigger.displayName = 'SidebarTrigger';

const SidebarRail = React.forwardRef<
  HTMLButtonElement,
  React.ComponentPropsWithoutRef<'button'>
>(({ className, ...props }, ref) => {
  const { toggleSidebar } = useSidebar();

  return (
    <button
      ref={ref}
      className={cn(
        'fixed left-0 top-0 z-20 h-full w-1 transition-all duration-200 ease-linear hover:w-2',
        'bg-transparent hover:bg-accent',
        'focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 focus:ring-offset-background',
        className,
      )}
      onClick={toggleSidebar}
      {...props}
    />
  );
});
SidebarRail.displayName = 'SidebarRail';

const SidebarInset = React.forwardRef<
  HTMLDivElement,
  React.ComponentProps<'div'>
>(({ className, ...props }, ref) => {
  return (
    <main
      ref={ref}
      className={cn('flex flex-1 flex-col overflow-hidden', className)}
      {...props}
    />
  );
});
SidebarInset.displayName = 'SidebarInset';

const SidebarHeader = React.forwardRef<
  HTMLDivElement,
  React.ComponentProps<'div'>
>(({ className, ...props }, ref) => {
  return (
    <div
      ref={ref}
      className={cn('flex flex-col gap-2 p-4', className)}
      {...props}
    />
  );
});
SidebarHeader.displayName = 'SidebarHeader';

const SidebarFooter = React.forwardRef<
  HTMLDivElement,
  React.ComponentProps<'div'>
>(({ className, ...props }, ref) => {
  return (
    <div
      ref={ref}
      className={cn('flex flex-col gap-2 p-4', className)}
      {...props}
    />
  );
});
SidebarFooter.displayName = 'SidebarFooter';

const SidebarContent = React.forwardRef<
  HTMLDivElement,
  React.ComponentProps<'div'>
>(({ className, ...props }, ref) => {
  return (
    <div
      ref={ref}
      className={cn('flex flex-1 flex-col gap-4 overflow-y-auto p-4', className)}
      {...props}
    />
  );
});
SidebarContent.displayName = 'SidebarContent';

const SidebarGroup = React.forwardRef<
  HTMLDivElement,
  React.ComponentProps<'div'>
>(({ className, ...props }, ref) => {
  return (
    <div
      ref={ref}
      className={cn('flex flex-col gap-2', className)}
      {...props}
    />
  );
});
SidebarGroup.displayName = 'SidebarGroup';

const SidebarGroupLabel = React.forwardRef<
  HTMLDivElement,
  React.ComponentProps<'div'>
>(({ className, ...props }, ref) => {
  const { state } = useSidebar();

  return (
    <div
      ref={ref}
      className={cn(
        'px-3 py-1.5 text-xs font-medium text-muted-foreground',
        state === 'collapsed' && 'hidden',
        className,
      )}
      {...props}
    />
  );
});
SidebarGroupLabel.displayName = 'SidebarGroupLabel';

const SidebarGroupContent = React.forwardRef<
  HTMLDivElement,
  React.ComponentProps<'div'>
>(({ className, ...props }, ref) => {
  return (
    <div ref={ref} className={cn('flex flex-col gap-1', className)} {...props} />
  );
});
SidebarGroupContent.displayName = 'SidebarGroupContent';

const SidebarMenu = React.forwardRef<
  HTMLUListElement,
  React.ComponentProps<'ul'>
>(({ className, ...props }, ref) => {
  return (
    <ul
      ref={ref}
      className={cn('flex min-h-full flex-col gap-1', className)}
      {...props}
    />
  );
});
SidebarMenu.displayName = 'SidebarMenu';

const SidebarMenuItem = React.forwardRef<
  HTMLLIElement,
  React.ComponentProps<'li'>
>(({ className, ...props }, ref) => {
  return (
    <li ref={ref} className={cn('group/menu-item', className)} {...props} />
  );
});
SidebarMenuItem.displayName = 'SidebarMenuItem';

const SidebarMenuButton = React.forwardRef<
  HTMLButtonElement,
  React.ComponentProps<'button'> & {
    asChild?: boolean;
    isActive?: boolean;
    tooltip?: string;
  }
>(({ asChild = false, isActive = false, tooltip, className, children, ...props }, ref) => {
  const { state } = useSidebar();

  const Comp = asChild ? 'button' : 'button';

  return (
    <Comp
      ref={ref}
      className={cn(
        'flex w-full items-center gap-2 overflow-hidden rounded-lg p-2 text-sm outline-none ring-offset-background transition-all duration-200 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 group/menu-item',
        'data-[state=open]:bg-accent data-[state=open]:text-accent-foreground',
        'data-[state=active]:bg-accent/50 data-[state=active]:text-accent-foreground',
        isActive && 'bg-accent/50 text-accent-foreground',
        state === 'collapsed' && 'justify-center',
        tooltip &&
          state === 'collapsed' &&
          'relative after:absolute after:left-full after:ml-2 after:block after:rounded-md after:px-2 after:py-1 after:text-xs after:shadow-md after:bg-popover after:text-popover-foreground after:whitespace-nowrap after:content-[attr(data-tooltip)]',
        className,
      )}
      data-state={isActive ? 'active' : 'closed'}
      data-tooltip={tooltip}
      {...props}
    >
      {children}
    </Comp>
  );
});
SidebarMenuButton.displayName = 'SidebarMenuButton';

const SidebarMenuSub = React.forwardRef<
  HTMLUListElement,
  React.ComponentProps<'ul'>
>(({ className, ...props }, ref) => {
  const { state } = useSidebar();

  return (
    <ul
      ref={ref}
      className={cn(
        'mx-3.5 flex flex-col gap-1 border-l border-muted pl-2.5 py-0.5',
        state === 'collapsed' && 'hidden',
        className,
      )}
      {...props}
    />
  );
});
SidebarMenuSub.displayName = 'SidebarMenuSub';

const SidebarMenuSubItem = React.forwardRef<
  HTMLLIElement,
  React.ComponentProps<'li'>
>(({ className, ...props }, ref) => {
  return (
    <li ref={ref} className={cn('group/menu-item', className)} {...props} />
  );
});
SidebarMenuSubItem.displayName = 'SidebarMenuSubItem';

const SidebarMenuSubButton = React.forwardRef<
  HTMLButtonElement,
  React.ComponentProps<'button'> & {
    asChild?: boolean;
    isActive?: boolean;
  }
>(({ asChild = false, isActive = false, className, children, ...props }, ref) => {
  const Comp = asChild ? 'button' : 'button';

  return (
    <Comp
      ref={ref}
      className={cn(
        'flex w-full items-center gap-2 overflow-hidden rounded-lg px-2 py-1.5 text-sm outline-none ring-offset-background transition-all duration-200 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50',
        'data-[state=active]:bg-accent/50 data-[state=active]:text-accent-foreground',
        isActive && 'bg-accent/50 text-accent-foreground',
        className,
      )}
      data-state={isActive ? 'active' : 'closed'}
      {...props}
    >
      {children}
    </Comp>
  );
});
SidebarMenuSubButton.displayName = 'SidebarMenuSubButton';

export {
  Sidebar,
  SidebarProvider,
  SidebarTrigger,
  SidebarRail,
  SidebarInset,
  SidebarHeader,
  SidebarFooter,
  SidebarContent,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarGroupContent,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarMenuSub,
  SidebarMenuSubItem,
  SidebarMenuSubButton,
  useSidebar,
};