'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { BranchResponse } from '@/types';

const schema = z.object({
  name: z.string().min(1, 'Branch name is required'),
  address: z.string().optional(),
  active: z.boolean().optional(),
  orderTimerEnabled: z.boolean(),
  orderTimerCustomerVisible: z.boolean(),
  defaultPreparationMinutes: z.coerce.number().int().min(1).max(240),
});

export type BranchFormData = z.output<typeof schema>;

interface BranchFormProps {
  defaultValues?: Partial<BranchResponse>;
  onSubmit: (data: BranchFormData) => Promise<void>;
  submitLabel?: string;
}

export function BranchForm({ defaultValues, onSubmit, submitLabel = 'Save' }: BranchFormProps) {
  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<z.input<typeof schema>, undefined, BranchFormData>({
    resolver: zodResolver(schema),
    defaultValues: {
      name: defaultValues?.name ?? '',
      address: defaultValues?.address ?? '',
      active: defaultValues?.active ?? true,
      orderTimerEnabled: defaultValues?.orderTimerEnabled ?? true,
      orderTimerCustomerVisible: defaultValues?.orderTimerCustomerVisible ?? true,
      defaultPreparationMinutes: defaultValues?.defaultPreparationMinutes ?? 20,
    },
  });

  const active = watch('active');
  const timerEnabled = watch('orderTimerEnabled');
  const customerVisible = watch('orderTimerCustomerVisible');

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
      <div className="space-y-1.5">
        <Label htmlFor="name">
          Branch name <span style={{ color: 'var(--ds-red-text)' }}>*</span>
        </Label>
        <Input
          id="name"
          placeholder="Downtown"
          {...register('name')}
          className={errors.name ? 'border-[var(--ds-red)]' : ''}
        />
        {errors.name && <p className="text-xs" style={{ color: 'var(--ds-red-text)' }}>{errors.name.message}</p>}
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="address">
          Address <span className="font-normal" style={{ color: 'var(--ds-text-3)' }}>(optional)</span>
        </Label>
        <Input id="address" placeholder="123 Main St, City" {...register('address')} />
      </div>

      <div className="flex items-center gap-3">
        <Switch
          id="active"
          checked={active ?? true}
          onCheckedChange={(v) => setValue('active', v)}
        />
        <Label htmlFor="active" className="cursor-pointer">Active</Label>
      </div>

      <section className="space-y-4 rounded-lg border p-4" style={{ borderColor: 'var(--ds-border)' }}>
        <div>
          <h3 className="text-sm font-semibold" style={{ color: 'var(--ds-text)' }}>Order preparation timer</h3>
          <p className="mt-1 text-xs" style={{ color: 'var(--ds-text-2)' }}>Configure the estimated kitchen preparation time for new QR orders at this branch.</p>
        </div>
        <div className="flex items-center justify-between gap-4">
          <div><Label htmlFor="orderTimerEnabled">Enable preparation timer</Label><p className="text-xs" style={{ color: 'var(--ds-text-3)' }}>Track preparation after the kitchen starts an order.</p></div>
          <Switch id="orderTimerEnabled" checked={timerEnabled} onCheckedChange={(v) => setValue('orderTimerEnabled', v)} />
        </div>
        {timerEnabled && <>
          <div className="flex items-center justify-between gap-4">
            <div><Label htmlFor="orderTimerCustomerVisible">Show timer to customers</Label><p className="text-xs" style={{ color: 'var(--ds-text-3)' }}>Customers see the countdown on their QR page.</p></div>
            <Switch id="orderTimerCustomerVisible" checked={customerVisible} onCheckedChange={(v) => setValue('orderTimerCustomerVisible', v)} />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="defaultPreparationMinutes">Estimated preparation time (minutes)</Label>
            <Input id="defaultPreparationMinutes" type="number" min={1} max={240} {...register('defaultPreparationMinutes', { valueAsNumber: true })} />
            <p className="text-xs" style={{ color: 'var(--ds-text-3)' }}>Choose between 1 and 240 minutes. This value is saved with each new order.</p>
            {errors.defaultPreparationMinutes && <p className="text-xs" style={{ color: 'var(--ds-red-text)' }}>{errors.defaultPreparationMinutes.message}</p>}
          </div>
        </>}
      </section>

      <Button type="submit" disabled={isSubmitting}>
        {isSubmitting ? 'Saving…' : submitLabel}
      </Button>
    </form>
  );
}
