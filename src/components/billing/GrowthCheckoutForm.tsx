'use client';

import { useRef, useState } from 'react';
import { AxiosError } from 'axios';
import { toast } from 'sonner';

import { api } from '@/lib/api';
import { Button } from '@/components/ui/button';
import type { ApiError } from '@/types';

interface CheckoutResponse {
  paymentId: string;
  transactionId: string;
  amountBdt: number;
  currency: string;
  status: string;
  gatewayPageUrl: string;
}

interface CheckoutForm {
  phone: string;
  address: string;
  city: string;
  postalCode: string;
  country: string;
}

const initialValues: CheckoutForm = {
  phone: '',
  address: '',
  city: '',
  postalCode: '',
  country: 'Bangladesh',
};

export function GrowthCheckoutForm() {
  const [values, setValues] = useState(initialValues);
  const [submitting, setSubmitting] = useState(false);
  const idempotencyKey = useRef<string | null>(null);

  function updateField(field: keyof CheckoutForm, value: string) {
    setValues((current) => ({ ...current, [field]: value }));
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (submitting) return;

    if (!idempotencyKey.current) {
      idempotencyKey.current = crypto.randomUUID();
    }

    setSubmitting(true);

    try {
      const response = await api.post<CheckoutResponse>(
        '/api/payments/checkout/growth',
        values,
        {
          headers: {
            'Idempotency-Key': idempotencyKey.current,
          },
        },
      );

      const checkoutUrl = response.data.gatewayPageUrl;

      if (!checkoutUrl) {
        throw new Error('The payment gateway did not return a checkout URL.');
      }

      window.location.assign(checkoutUrl);
    } catch (error) {
      const axiosError = error as AxiosError<ApiError>;
      const message =
        axiosError.response?.data?.error ||
        (error instanceof Error
          ? error.message
          : 'Unable to start payment. Please try again.');

      toast.error(message);
      setSubmitting(false);
    }
  }

  const inputClass =
    'w-full h-10 rounded-md px-3 text-sm outline-none focus:ring-1 focus:ring-[var(--ds-accent)]';
  const inputStyle = {
    background: 'var(--ds-bg)',
    color: 'var(--ds-text)',
    border: '1px solid var(--ds-border)',
  };

  return (
    <section
      className="rounded-md overflow-hidden"
      style={{
        background: 'var(--ds-surface)',
        border: '1px solid var(--ds-border)',
      }}
    >
      <div
        className="px-5 py-4"
        style={{ borderBottom: '1px solid var(--ds-border)' }}
      >
        <div className="flex items-center gap-2">
          <h2 className="text-sm font-semibold" style={{ color: 'var(--ds-text)' }}>
            Upgrade to Growth
          </h2>
          <span
            className="text-[10px] rounded px-2 py-0.5"
            style={{
              background: 'var(--ds-accent-muted)',
              color: 'var(--ds-accent-text)',
            }}
          >
            ৳999 / month
          </span>
        </div>
        <p className="text-xs mt-1" style={{ color: 'var(--ds-text-3)' }}>
          Enter your billing contact details to continue to secure payment.
          Your subscription activates only after payment verification.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="p-5 space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <label className="space-y-1.5">
            <span className="text-xs font-medium" style={{ color: 'var(--ds-text-2)' }}>
              Phone number
            </span>
            <input
              className={inputClass}
              style={inputStyle}
              type="tel"
              autoComplete="tel"
              required
              maxLength={30}
              value={values.phone}
              onChange={(event) => updateField('phone', event.target.value)}
              placeholder="+8801XXXXXXXXX"
            />
          </label>

          <label className="space-y-1.5">
            <span className="text-xs font-medium" style={{ color: 'var(--ds-text-2)' }}>
              Country
            </span>
            <input
              className={inputClass}
              style={inputStyle}
              required
              maxLength={100}
              autoComplete="country-name"
              value={values.country}
              onChange={(event) => updateField('country', event.target.value)}
            />
          </label>
        </div>

        <label className="block space-y-1.5">
          <span className="text-xs font-medium" style={{ color: 'var(--ds-text-2)' }}>
            Billing address
          </span>
          <input
            className={inputClass}
            style={inputStyle}
            required
            maxLength={255}
            autoComplete="street-address"
            value={values.address}
            onChange={(event) => updateField('address', event.target.value)}
            placeholder="Street address"
          />
        </label>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <label className="space-y-1.5">
            <span className="text-xs font-medium" style={{ color: 'var(--ds-text-2)' }}>
              City
            </span>
            <input
              className={inputClass}
              style={inputStyle}
              required
              maxLength={100}
              autoComplete="address-level2"
              value={values.city}
              onChange={(event) => updateField('city', event.target.value)}
              placeholder="Dhaka"
            />
          </label>

          <label className="space-y-1.5">
            <span className="text-xs font-medium" style={{ color: 'var(--ds-text-2)' }}>
              Postal code
            </span>
            <input
              className={inputClass}
              style={inputStyle}
              required
              maxLength={20}
              autoComplete="postal-code"
              value={values.postalCode}
              onChange={(event) => updateField('postalCode', event.target.value)}
              placeholder="1212"
            />
          </label>
        </div>

        <div
          className="rounded-md p-3 text-xs"
          style={{
            background: 'var(--ds-hover)',
            color: 'var(--ds-text-2)',
          }}
        >
          You will be redirected to SSLCommerz to complete payment. SpiceRoute
          does not collect or store your card details.
        </div>

        <Button
          type="submit"
          disabled={submitting}
          loading={submitting}
          className="w-full sm:w-auto"
        >
          Continue to secure payment · ৳999
        </Button>
      </form>
    </section>
  );
}
