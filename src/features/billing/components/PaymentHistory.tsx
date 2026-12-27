
'use client';

import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { ChevronLeft, ChevronRight, Clock, CreditCard, RefreshCw } from 'lucide-react';

import { api } from '@/lib/api';
import { Skeleton } from '@/components/ui/skeleton';
import { Button } from '@/components/ui/button';

interface PaymentHistoryItem {
  paymentId: string;
  transactionId: string;
  planCode: string;
  checkoutPlanCode: string | null;
  amountBdt: number;
  currency: string;
  status: 'PENDING' | 'VALID' | 'FAILED' | 'CANCELLED' | 'REVIEW_REQUIRED' | 'REVIEW_REJECTED';
  initiatedAt: string | null;
  verifiedAt: string | null;
  activatedAt: string | null;
  billingPeriodStart: string | null;
  billingPeriodEnd: string | null;
}

interface PaymentRecoveryResponse {
  paymentId: string;
  transactionId: string;
  amountBdt: number;
  currency: string;
  status: 'PENDING' | 'VALID' | 'FAILED' | 'REVIEW_REQUIRED' | 'REVIEW_REJECTED' | 'CANCELLED';
  gatewayPageUrl: string | null;
}

interface PaymentHistoryPage {
  content: PaymentHistoryItem[];
  totalElements: number;
  totalPages: number;
  page: number;
  size: number;
}

const PAGE_SIZE = 10;

function formatDate(value: string | null) {
  if (!value) return '—';

  return new Date(value).toLocaleString('en-BD', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
    timeZone: 'Asia/Dhaka',
  });
}

function formatPrice(amount: number, currency: string) {
  if (currency === 'BDT') {
    return `৳${amount.toLocaleString('en-BD')}`;
  }

  return `${currency} ${amount.toLocaleString('en-BD')}`;
}

function statusStyle(status: PaymentHistoryItem['status']) {
  switch (status) {
    case 'VALID':
      return {
        background: 'var(--ds-green-muted)',
        color: 'var(--ds-green-text)',
      };

    case 'REVIEW_REQUIRED':
    case 'REVIEW_REJECTED':
      return {
        background: 'var(--ds-hover)',
        color: 'var(--ds-text-2)',
      };

    case 'FAILED':
      return {
        background: 'var(--ds-red-muted)',
        color: 'var(--ds-red-text)',
      };

    case 'PENDING':
    case 'CANCELLED':
    default:
      return {
        background: 'var(--ds-hover)',
        color: 'var(--ds-text-2)',
      };
  }
}

export function PaymentHistory() {
  const [page, setPage] = useState(0);
  const [recoveringPaymentId, setRecoveringPaymentId] = useState<string | null>(null);
  const [recoveryError, setRecoveryError] = useState<string | null>(null);
  const [recoveryErrorPaymentId, setRecoveryErrorPaymentId] = useState<string | null>(null);

  const historyQuery = useQuery({
    queryKey: ['payments', 'history', page],
    queryFn: async () => {
      const response = await api.get<PaymentHistoryPage>(
        '/api/payments/me',
        {
          params: {
            page,
            size: PAGE_SIZE,
          },
        },
      );

      return response.data;
    },
  });

  const data = historyQuery.data;

  const recoverPayment = async (paymentId: string) => {
    setRecoveringPaymentId(paymentId);
    setRecoveryError(null);
    setRecoveryErrorPaymentId(null);

    try {
      const response = await api.post<PaymentRecoveryResponse>(
        `/api/payments/${paymentId}/recover`,
      );

      const checkout = response.data;

      // Reconciliation may resolve the payment while the response still
      // carries its previous gateway URL. The final status takes precedence.
      if (checkout.status === 'VALID') {
        window.location.assign('/dashboard?payment=success');
        return;
      }

      if (checkout.status === 'REVIEW_REQUIRED') {
        window.location.assign('/dashboard?payment=review');
        return;
      }

      if (checkout.status === 'PENDING' && checkout.gatewayPageUrl) {
        window.location.assign(checkout.gatewayPageUrl);
        return;
      }

      await historyQuery.refetch();
    } catch (error: unknown) {
      const message =
        typeof error === 'object' &&
        error !== null &&
        'response' in error &&
        typeof error.response === 'object' &&
        error.response !== null &&
        'data' in error.response &&
        typeof error.response.data === 'object' &&
        error.response.data !== null &&
        'message' in error.response.data &&
        typeof error.response.data.message === 'string'
          ? error.response.data.message
          : 'Unable to recover this payment. Please try again.';

      setRecoveryError(message);
      setRecoveryErrorPaymentId(paymentId);
    } finally {
      setRecoveringPaymentId(null);
    }
  };

  return (
    <section
      id="payment-history"
      className="rounded-md overflow-hidden"
      style={{
        background: 'var(--ds-surface)',
        border: '1px solid var(--ds-border)',
      }}
    >
      <div
        className="px-5 py-4 flex items-center justify-between gap-3"
        style={{ borderBottom: '1px solid var(--ds-border)' }}
      >
        <div className="flex items-center gap-2">
          <CreditCard
            className="h-4 w-4"
            style={{ color: 'var(--ds-accent-text)' }}
          />
          <div>
            <h2
              className="text-sm font-semibold"
              style={{ color: 'var(--ds-text)' }}
            >
              Payment History
            </h2>
            <p
              className="text-xs mt-0.5"
              style={{ color: 'var(--ds-text-3)' }}
            >
              Your previous subscription payment attempts and transactions.
            </p>
          </div>
        </div>

        <Button
          variant="outline"
          size="sm"
          disabled={historyQuery.isFetching}
          onClick={() => historyQuery.refetch()}
        >
          <RefreshCw
            className={`h-3.5 w-3.5 ${historyQuery.isFetching ? 'animate-spin' : ''}`}
          />
          <span className="ml-1.5">Refresh</span>
        </Button>
      </div>

      <div className="p-5">
        {historyQuery.isLoading ? (
          <div className="space-y-3">
            <Skeleton className="h-20 w-full" />
            <Skeleton className="h-20 w-full" />
          </div>
        ) : historyQuery.isError ? (
          <div className="rounded-md p-4 space-y-3"
            style={{ background: 'var(--ds-hover)' }}
          >
            <p className="text-sm" style={{ color: 'var(--ds-red-text)' }}>
              Unable to load payment history.
            </p>
            <Button
              size="sm"
              variant="outline"
              onClick={() => historyQuery.refetch()}
            >
              Try again
            </Button>
          </div>
        ) : !data || data.content.length === 0 ? (
          <div className="py-8 text-center">
            <Clock
              className="h-7 w-7 mx-auto mb-2"
              style={{ color: 'var(--ds-text-3)' }}
            />
            <p className="text-sm font-medium" style={{ color: 'var(--ds-text)' }}>
              No payment history yet
            </p>
            <p className="text-xs mt-1" style={{ color: 'var(--ds-text-3)' }}>
              Your subscription payment transactions will appear here.
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {data.content.map((payment) => (
              <article
                key={payment.paymentId}
                className="rounded-md p-4 space-y-3"
                style={{
                  border: '1px solid var(--ds-border)',
                  background: 'var(--ds-bg)',
                }}
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p
                      className="text-sm font-semibold"
                      style={{ color: 'var(--ds-text)' }}
                    >
                      {payment.planCode || 'Subscription'} Plan
                    </p>
                    {payment.checkoutPlanCode &&
                      payment.checkoutPlanCode !== payment.planCode && (
                        <p className="mt-1 text-xs" style={{ color: 'var(--ds-text-3)' }}>
                          Checkout started from {payment.checkoutPlanCode} plan
                        </p>
                      )}
                    <p
                      className="text-xs mt-1 break-all"
                      style={{ color: 'var(--ds-text-3)' }}
                    >
                      Transaction: {payment.transactionId}
                    </p>
                  </div>

                  <div className="text-right shrink-0">
                    <p
                      className="text-base font-semibold"
                      style={{ color: 'var(--ds-text)' }}
                    >
                      {formatPrice(payment.amountBdt, payment.currency)}
                    </p>
                    <span
                      className="inline-block mt-1 rounded px-2 py-0.5 text-[10px] font-semibold"
                      style={statusStyle(payment.status)}
                    >
                      {payment.status.replaceAll('_', ' ')}
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <p className="text-xs" style={{ color: 'var(--ds-text-3)' }}>
                      Initiated
                    </p>
                    <p className="text-xs mt-1" style={{ color: 'var(--ds-text-2)' }}>
                      {formatDate(payment.initiatedAt)}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs" style={{ color: 'var(--ds-text-3)' }}>
                      Verified
                    </p>
                    <p className="text-xs mt-1" style={{ color: 'var(--ds-text-2)' }}>
                      {formatDate(payment.verifiedAt)}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs" style={{ color: 'var(--ds-text-3)' }}>
                      Billing period
                    </p>
                    <p className="text-xs mt-1" style={{ color: 'var(--ds-text-2)' }}>
                      {payment.billingPeriodStart
                        ? `${formatDate(payment.billingPeriodStart)} – ${formatDate(payment.billingPeriodEnd)}`
                        : '—'}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs" style={{ color: 'var(--ds-text-3)' }}>
                      Activated
                    </p>
                    <p className="text-xs mt-1" style={{ color: 'var(--ds-text-2)' }}>
                      {formatDate(payment.activatedAt)}
                    </p>
                  </div>
                </div>

                {payment.status === 'PENDING' && (
                  <div className="space-y-2">
                    <Button
                      size="sm"
                      onClick={() => recoverPayment(payment.paymentId)}
                      disabled={recoveringPaymentId !== null}
                    >
                      <RefreshCw
                        className={`h-3.5 w-3.5 mr-1.5 ${
                          recoveringPaymentId === payment.paymentId ? 'animate-spin' : ''
                        }`}
                      />
                      {recoveringPaymentId === payment.paymentId
                        ? 'Recovering...'
                        : 'Recover payment'}
                    </Button>

                    {recoveryError && recoveryErrorPaymentId === payment.paymentId && recoveringPaymentId === null && (
                      <p
                        className="text-xs"
                        style={{ color: 'var(--ds-red-text)' }}
                      >
                        {recoveryError}
                      </p>
                    )}
                  </div>
                )}

                {payment.status === 'FAILED' && (
                  <div className="space-y-2">
                    <p className="text-xs" style={{ color: 'var(--ds-red-text)' }}>
                      This payment was not completed. You can start a new payment
                      attempt from the Growth checkout form.
                    </p>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() =>
                        document.getElementById('growth-checkout')?.scrollIntoView({
                          behavior: 'smooth',
                          block: 'start',
                        })
                      }
                    >
                      Try payment again
                    </Button>
                  </div>
                )}

                {payment.status === 'REVIEW_REQUIRED' && (
                  <p
                    className="text-xs rounded p-2"
                    style={{
                      background: 'var(--ds-hover)',
                      color: 'var(--ds-text-2)',
                    }}
                  >
                    This transaction is awaiting additional verification. Do not
                    start another payment while this review is pending. Please
                    contact support if you need assistance.
                  </p>
                )}

                {payment.status === 'REVIEW_REJECTED' && (
                  <p
                    className="text-xs rounded p-2"
                    style={{
                      background: 'var(--ds-hover)',
                      color: 'var(--ds-text-2)',
                    }}
                  >
                    The payment review is complete, but this transaction was not
                    approved. Please contact support before attempting another
                    payment.
                  </p>
                )}
              </article>
            ))}
          </div>
        )}

        {data && data.totalPages > 1 && (
          <div className="flex items-center justify-between mt-5 gap-3">
            <p className="text-xs" style={{ color: 'var(--ds-text-3)' }}>
              Page {data.page + 1} of {data.totalPages} ·{' '}
              {data.totalElements.toLocaleString()} total
            </p>

            <div className="flex gap-2">
              <button
                onClick={() => setPage((current) => Math.max(0, current - 1))}
                disabled={page === 0 || historyQuery.isFetching}
                className="inline-flex items-center gap-1 rounded px-3 py-1.5 text-xs font-medium disabled:opacity-40"
                style={{
                  border: '1px solid var(--ds-border-2)',
                  color: 'var(--ds-text-2)',
                }}
              >
                <ChevronLeft className="h-3.5 w-3.5" />
                Previous
              </button>

              <button
                onClick={() => setPage((current) => current + 1)}
                disabled={page >= data.totalPages - 1 || historyQuery.isFetching}
                className="inline-flex items-center gap-1 rounded px-3 py-1.5 text-xs font-medium disabled:opacity-40"
                style={{
                  border: '1px solid var(--ds-border-2)',
                  color: 'var(--ds-text-2)',
                }}
              >
                Next
                <ChevronRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
