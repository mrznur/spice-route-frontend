'use client';

import { useState } from 'react';
import {
  AlertCircle,
  CheckCircle,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  RefreshCw,
  ShieldCheck,
  XCircle,
} from 'lucide-react';
import { toast } from 'sonner';

import {
  useAdminPaymentDecision,
  useAdminPaymentDetails,
  useAdminPaymentReviewQueue,
  type AdminPaymentReview,
} from '@/hooks/useAdminApi';

import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { Textarea } from '@/components/ui/textarea';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';

const PAGE_SIZE = 10;

function formatDate(value: string | null) {
  if (!value) return '—';

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return '—';

  return date.toLocaleString('en-BD', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
    timeZone: 'Asia/Dhaka',
  });
}

function formatAmount(amount: number, currency: string) {
  if (currency === 'BDT') {
    return `৳${amount.toLocaleString('en-BD')}`;
  }

  return `${currency} ${amount.toLocaleString('en-BD')}`;
}

function EvidenceField({
  label,
  value,
}: {
  label: string;
  value: string | null | undefined;
}) {
  return (
    <div className="min-w-0">
      <p
        className="text-[11px] font-medium uppercase tracking-wide"
        style={{ color: 'var(--ds-text-3)' }}
      >
        {label}
      </p>
      <p
        className="mt-1 text-sm break-all"
        style={{ color: 'var(--ds-text-2)' }}
      >
        {value || '—'}
      </p>
    </div>
  );
}

function EvidenceSection({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section
      className="rounded-md p-4 space-y-4"
      style={{
        background: 'var(--ds-bg)',
        border: '1px solid var(--ds-border)',
      }}
    >
      <h3
        className="text-xs font-semibold uppercase tracking-wide"
        style={{ color: 'var(--ds-text)' }}
      >
        {title}
      </h3>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {children}
      </div>
    </section>
  );
}

function PaymentDetails({
  payment,
}: {
  payment: AdminPaymentReview;
}) {
  return (
    <div className="space-y-4">
      <div
        className="rounded-md p-4 flex flex-wrap items-center justify-between gap-3"
        style={{
          background: 'var(--ds-accent-muted)',
          border: '1px solid var(--ds-border)',
        }}
      >
        <div>
          <p className="text-xs" style={{ color: 'var(--ds-text-2)' }}>
            Payment amount
          </p>
          <p
            className="text-2xl font-semibold mt-1"
            style={{ color: 'var(--ds-text)' }}
          >
            {formatAmount(payment.amountBdt, payment.currency)}
          </p>
          <p className="text-xs mt-1" style={{ color: 'var(--ds-text-2)' }}>
            {payment.planCode || 'Subscription'} plan
          </p>
        </div>

        <span
          className="rounded px-2.5 py-1 text-xs font-semibold"
          style={{
            background: 'var(--ds-hover)',
            color: 'var(--ds-text)',
          }}
        >
          {payment.status.replaceAll('_', ' ')}
        </span>
      </div>

      <EvidenceSection title="Restaurant">
        <EvidenceField label="Restaurant name" value={payment.restaurantName} />
        <EvidenceField label="Restaurant ID" value={payment.restaurantId} />
      </EvidenceSection>

      <EvidenceSection title="Customer information">
        <EvidenceField label="Customer name" value={payment.customerName} />
        <EvidenceField label="Email" value={payment.customerEmail} />
        <EvidenceField label="Phone" value={payment.customerPhone} />
      </EvidenceSection>

      <EvidenceSection title="Transaction information">
        <EvidenceField label="Merchant transaction ID" value={payment.transactionId} />
        <EvidenceField label="Gateway status" value={payment.gatewayStatus} />
        <EvidenceField label="Gateway transaction ID" value={payment.gatewayTransactionId} />
        <EvidenceField label="Validation ID" value={payment.validationId} />
        <EvidenceField label="Bank transaction ID" value={payment.bankTransactionId} />
        <EvidenceField label="Initiated at" value={formatDate(payment.initiatedAt)} />
        <EvidenceField label="Verified at" value={formatDate(payment.verifiedAt)} />
      </EvidenceSection>

      <EvidenceSection title="Risk and card information">
        <EvidenceField label="Risk level" value={payment.riskLevel} />
        <EvidenceField label="Risk title" value={payment.riskTitle} />
        <EvidenceField label="Card type" value={payment.cardType} />
        <EvidenceField label="Card brand" value={payment.cardBrand} />
        <EvidenceField label="Card issuer" value={payment.cardIssuer} />
      </EvidenceSection>

      {payment.reviewedAt && (
        <EvidenceSection title="Previous review audit">
          <EvidenceField label="Reviewed at" value={formatDate(payment.reviewedAt)} />
          <EvidenceField label="Reviewed by user ID" value={payment.reviewedByUserId} />
          <EvidenceField label="Review reason" value={payment.reviewReason} />
        </EvidenceSection>
      )}
    </div>
  );
}

export function AdminPaymentReviews() {
  const [page, setPage] = useState(0);
  const [selectedPaymentId, setSelectedPaymentId] = useState<string | null>(null);
  const [reason, setReason] = useState('');

  const queueQuery = useAdminPaymentReviewQueue(page, PAGE_SIZE);
  const detailQuery = useAdminPaymentDetails(selectedPaymentId);
  const decisionMutation = useAdminPaymentDecision();

  const payments = queueQuery.data?.items ?? [];
  const detail = detailQuery.data;

  const isSubmitting = decisionMutation.isPending;
  const validReason = reason.trim().length > 0 && reason.trim().length <= 1000;

  function closeDetails() {
    if (isSubmitting) return;

    setSelectedPaymentId(null);
    setReason('');
  }

  async function handleDecision(decision: 'approve' | 'reject') {
    if (!selectedPaymentId || !validReason || isSubmitting) return;

    try {
      await decisionMutation.mutateAsync({
        paymentId: selectedPaymentId,
        decision,
        reason: reason.trim(),
      });

      toast.success(
        decision === 'approve'
          ? 'Payment approved successfully.'
          : 'Payment rejected successfully.',
      );

      setSelectedPaymentId(null);
      setReason('');
    } catch {
      toast.error(
        decision === 'approve'
          ? 'Unable to approve this payment. Please refresh and check its status.'
          : 'Unable to reject this payment. Please refresh and check its status.',
      );
    }
  }

  return (
    <section className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2
            className="text-sm font-semibold"
            style={{ color: 'var(--ds-text)' }}
          >
            Payment Reviews
            {queueQuery.data && (
              <span
                className="ml-2 text-xs font-normal"
                style={{ color: 'var(--ds-text-3)' }}
              >
                ({queueQuery.data.totalElements} awaiting review)
              </span>
            )}
          </h2>
          <p className="text-xs mt-1" style={{ color: 'var(--ds-text-3)' }}>
            Inspect gateway evidence before approving or rejecting a payment.
          </p>
        </div>

        <Button
          variant="outline"
          size="sm"
          disabled={queueQuery.isFetching}
          onClick={() => queueQuery.refetch()}
        >
          <RefreshCw
            className={`h-3.5 w-3.5 ${queueQuery.isFetching ? 'animate-spin' : ''}`}
          />
          Refresh
        </Button>
      </div>

      {queueQuery.isLoading && (
        <div
          className="rounded-md p-4 space-y-3"
          style={{
            background: 'var(--ds-surface)',
            border: '1px solid var(--ds-border)',
          }}
        >
          {[1, 2, 3].map((item) => (
            <div key={item} className="space-y-2">
              <Skeleton className="h-4 w-48" />
              <Skeleton className="h-3 w-full" />
              <Skeleton className="h-3 w-2/3" />
            </div>
          ))}
        </div>
      )}

      {queueQuery.isError && (
        <div
          className="rounded-md p-5 space-y-3"
          style={{
            background: 'var(--ds-surface)',
            border: '1px solid var(--ds-border)',
          }}
        >
          <div className="flex items-center gap-2">
            <AlertCircle
              className="h-4 w-4"
              style={{ color: 'var(--ds-red-text)' }}
            />
            <p className="text-sm" style={{ color: 'var(--ds-red-text)' }}>
              Unable to load the payment review queue.
            </p>
          </div>
          <Button size="sm" variant="outline" onClick={() => queueQuery.refetch()}>
            Try again
          </Button>
        </div>
      )}

      {!queueQuery.isLoading && !queueQuery.isError && payments.length === 0 && (
        <div
          className="rounded-md py-12 px-4 text-center"
          style={{
            background: 'var(--ds-surface)',
            border: '1px solid var(--ds-border)',
          }}
        >
          <ShieldCheck
            className="h-8 w-8 mx-auto mb-3"
            style={{ color: 'var(--ds-green-text)' }}
          />
          <p className="text-sm font-medium" style={{ color: 'var(--ds-text)' }}>
            No payments awaiting review
          </p>
          <p className="text-xs mt-1" style={{ color: 'var(--ds-text-3)' }}>
            Payments requiring manual verification will appear here.
          </p>
        </div>
      )}

      {payments.length > 0 && (
        <div
          className="rounded-md overflow-hidden"
          style={{
            background: 'var(--ds-surface)',
            border: '1px solid var(--ds-border)',
          }}
        >
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead
                style={{
                  background: 'var(--ds-table-header)',
                  borderBottom: '1px solid var(--ds-border)',
                }}
              >
                <tr>
                  {['Restaurant / Customer', 'Transaction', 'Amount', 'Risk', 'Initiated', ''].map(
                    (heading, index) => (
                      <th
                        key={heading || index}
                        className={`px-4 py-3 text-left text-[10px] font-semibold uppercase tracking-wide ${
                          index === 1 ? 'hidden md:table-cell' : ''
                        } ${index === 4 ? 'hidden lg:table-cell' : ''}`}
                        style={{ color: 'var(--ds-text-3)' }}
                      >
                        {heading}
                      </th>
                    ),
                  )}
                </tr>
              </thead>

              <tbody>
                {payments.map((payment) => (
                  <tr
                    key={payment.paymentId}
                    className="transition-colors"
                    style={{ borderBottom: '1px solid var(--ds-border)' }}
                    onMouseEnter={(event) => {
                      event.currentTarget.style.background = 'var(--ds-hover)';
                    }}
                    onMouseLeave={(event) => {
                      event.currentTarget.style.background = '';
                    }}
                  >
                    <td className="px-4 py-3">
                      <p className="font-medium" style={{ color: 'var(--ds-text)' }}>
                        {payment.restaurantName}
                      </p>
                      <p className="text-xs mt-1" style={{ color: 'var(--ds-text-3)' }}>
                        {payment.customerEmail || payment.customerName || 'Customer details unavailable'}
                      </p>
                    </td>

                    <td className="px-4 py-3 hidden md:table-cell">
                      <p className="text-xs break-all" style={{ color: 'var(--ds-text-2)' }}>
                        {payment.transactionId}
                      </p>
                    </td>

                    <td className="px-4 py-3 whitespace-nowrap">
                      <p className="font-semibold" style={{ color: 'var(--ds-text)' }}>
                        {formatAmount(payment.amountBdt, payment.currency)}
                      </p>
                      <p className="text-[10px] mt-1" style={{ color: 'var(--ds-text-3)' }}>
                        {payment.planCode}
                      </p>
                    </td>

                    <td className="px-4 py-3">
                      <span
                        className="inline-flex items-center rounded px-2 py-1 text-[10px] font-semibold"
                        style={{
                          background: 'var(--ds-amber-muted)',
                          color: 'var(--ds-amber-text)',
                        }}
                      >
                        {payment.riskLevel || 'Review'}
                      </span>
                    </td>

                    <td className="px-4 py-3 hidden lg:table-cell whitespace-nowrap text-xs"
                      style={{ color: 'var(--ds-text-3)' }}>
                      {formatDate(payment.initiatedAt)}
                    </td>

                    <td className="px-4 py-3 text-right">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => {
                          setReason('');
                          setSelectedPaymentId(payment.paymentId);
                        }}
                      >
                        Review
                        <ExternalLink className="h-3 w-3" />
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {queueQuery.data && queueQuery.data.totalPages > 1 && (
            <div
              className="flex items-center justify-between gap-3 px-4 py-3"
              style={{ borderTop: '1px solid var(--ds-border)' }}
            >
              <p className="text-xs" style={{ color: 'var(--ds-text-3)' }}>
                Page {queueQuery.data.page + 1} of {queueQuery.data.totalPages}
                {' · '}
                {queueQuery.data.totalElements.toLocaleString()} total
              </p>

              <div className="flex gap-2">
                <Button
                  size="sm"
                  variant="outline"
                  disabled={page === 0 || queueQuery.isFetching}
                  onClick={() => setPage((current) => Math.max(0, current - 1))}
                >
                  <ChevronLeft className="h-3.5 w-3.5" />
                  Previous
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  disabled={
                    page >= queueQuery.data.totalPages - 1 ||
                    queueQuery.isFetching
                  }
                  onClick={() => setPage((current) => current + 1)}
                >
                  Next
                  <ChevronRight className="h-3.5 w-3.5" />
                </Button>
              </div>
            </div>
          )}
        </div>
      )}

      <Dialog
        open={Boolean(selectedPaymentId)}
        onOpenChange={(open) => {
          if (!open) closeDetails();
        }}
      >
        <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Review payment</DialogTitle>
            <DialogDescription>
              Verify the payment and gateway evidence before making a decision.
            </DialogDescription>
          </DialogHeader>

          {detailQuery.isLoading && (
            <div className="space-y-3 py-3">
              <Skeleton className="h-20 w-full" />
              <Skeleton className="h-32 w-full" />
              <Skeleton className="h-32 w-full" />
            </div>
          )}

          {detailQuery.isError && (
            <div
              className="rounded-md p-4 space-y-3"
              style={{ background: 'var(--ds-hover)' }}
            >
              <p className="text-sm" style={{ color: 'var(--ds-red-text)' }}>
                Unable to load payment details.
              </p>
              <Button size="sm" variant="outline" onClick={() => detailQuery.refetch()}>
                Retry
              </Button>
            </div>
          )}

          {detail && <PaymentDetails payment={detail} />}

          {detail && detail.status === 'REVIEW_REQUIRED' && (
            <div className="space-y-2">
              <label
                htmlFor="payment-review-reason"
                className="text-sm font-medium"
                style={{ color: 'var(--ds-text)' }}
              >
                Decision reason <span style={{ color: 'var(--ds-red-text)' }}>*</span>
              </label>

              <Textarea
                id="payment-review-reason"
                value={reason}
                onChange={(event) => setReason(event.target.value)}
                placeholder="Explain the evidence and reason for this decision..."
                maxLength={1000}
                rows={3}
                disabled={isSubmitting}
              />

              <div className="flex justify-between gap-3">
                <p className="text-xs" style={{ color: 'var(--ds-text-3)' }}>
                  Required for the payment audit record.
                </p>
                <p
                  className="text-xs tabular-nums"
                  style={{ color: 'var(--ds-text-3)' }}
                >
                  {reason.length}/1000
                </p>
              </div>
            </div>
          )}

          {detail && detail.status !== 'REVIEW_REQUIRED' && (
            <div
              className="rounded-md p-3 text-sm"
              style={{
                background: 'var(--ds-hover)',
                color: 'var(--ds-text-2)',
              }}
            >
              This payment is no longer awaiting review. Refresh the queue before taking another action.
            </div>
          )}

          <DialogFooter>
            <Button
              variant="outline"
              disabled={isSubmitting}
              onClick={closeDetails}
            >
              Close
            </Button>

            {detail?.status === 'REVIEW_REQUIRED' && (
              <>
                <Button
                  variant="destructive"
                  disabled={!validReason || isSubmitting}
                  loading={isSubmitting && decisionMutation.variables?.decision === 'reject'}
                  onClick={() => handleDecision('reject')}
                >
                  <XCircle className="h-4 w-4" />
                  Reject
                </Button>

                <Button
                  disabled={!validReason || isSubmitting}
                  loading={isSubmitting && decisionMutation.variables?.decision === 'approve'}
                  onClick={() => handleDecision('approve')}
                >
                  <CheckCircle className="h-4 w-4" />
                  Approve
                </Button>
              </>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </section>
  );
}
