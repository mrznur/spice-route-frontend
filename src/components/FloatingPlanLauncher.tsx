'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Gauge, ArrowRight } from 'lucide-react';

import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';

import { SubscriptionUsagePanel } from '@/features/billing/components/SubscriptionUsagePanel';

export function FloatingPlanLauncher() {
  const [open, setOpen] = useState(false);
  const router = useRouter();

  const handleManagePlan = () => {
    setOpen(false);
    router.push('/dashboard/subscription');
  };

  return (
    <>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogTrigger asChild>
          <Button
            type="button"
            variant="outline"
            className="fixed bottom-5 right-5 z-40 h-10 gap-2 rounded-full px-4 shadow-md"
            style={{
              background: 'var(--ds-elevated)',
              borderColor: 'var(--ds-border)',
              color: 'var(--ds-text)',
            }}
          >
            <Gauge className="h-4 w-4" />
            <span className="text-xs font-semibold">Plan usage</span>
          </Button>
        </DialogTrigger>

        <DialogContent
          className="w-[calc(100%-2rem)] max-w-2xl max-h-[85vh] overflow-y-auto"
          style={{
            background: 'var(--ds-elevated)',
            borderColor: 'var(--ds-border)',
            color: 'var(--ds-text)',
          }}
        >
          <DialogHeader className="text-left pr-6">
            <DialogTitle style={{ color: 'var(--ds-text)' }}>
              Subscription overview
            </DialogTitle>

            <DialogDescription style={{ color: 'var(--ds-text-2)' }}>
              Review your current plan and resource usage.
            </DialogDescription>
          </DialogHeader>

          {open && (
            <>
              <SubscriptionUsagePanel
                compact
                canManagePlan
              />

              <div
                className="flex justify-end border-t pt-4"
                style={{ borderColor: 'var(--ds-border)' }}
              >
                <Button
                  type="button"
                  size="sm"
                  onClick={handleManagePlan}
                  className="gap-2"
                >
                  Manage subscription
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}
