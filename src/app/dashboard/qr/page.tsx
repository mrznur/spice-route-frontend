
'use client';

import { Fragment, useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import { useBranches } from '@/hooks/useBranches';
import {
  useTables,
  downloadQrPng,
  downloadBranchQrPdf,
  fetchQrBlobUrl,
} from '@/hooks/useTables';
import { toast } from 'sonner';
import { Download, FileDown, QrCode, ChevronDown, X, RefreshCw } from 'lucide-react';
import { PageHeader } from '@/components/ui/page-header';
import { StatusBadge } from '@/components/ui/status-badge';
import { EmptyState } from '@/components/ui/empty-state';
import { Skeleton } from '@/components/ui/skeleton';
import {
  DsTable,
  DsThead,
  DsTh,
  DsTbody,
  DsTr,
  DsTd,
} from '@/components/ui/ds-table';

export default function QrPage() {
  const {
    data: branches,
    isLoading: branchesLoading,
    isError: branchesError,
    refetch: refetchBranches,
  } = useBranches();

  const [selectedBranchId, setSelectedBranchId] = useState<string>('');

  const {
    data: tables,
    isLoading: tablesLoading,
    isError: tablesError,
    refetch: refetchTables,
  } = useTables(selectedBranchId);

  const selectedBranch = branches?.find(
    (branch) => branch.id === selectedBranchId
  );

  const [previewTableId, setPreviewTableId] = useState<string | null>(null);
  const [qrImageUrl, setQrImageUrl] = useState<string | null>(null);
  const [previewLoading, setPreviewLoading] = useState(false);

  // Every preview request receives a unique ID.
  // Only the latest request is allowed to update the preview.
  const previewRequestId = useRef(0);

  // Revoke the displayed object URL when it is replaced or the page unmounts.
  useEffect(() => {
    if (!qrImageUrl) return;

    return () => {
      URL.revokeObjectURL(qrImageUrl);
    };
  }, [qrImageUrl]);

  // Invalidate pending requests when the page unmounts.
  useEffect(() => {
    return () => {
      previewRequestId.current += 1;
    };
  }, []);

  async function handleDownloadPdf() {
    if (!selectedBranchId || !selectedBranch) return;

    try {
      await downloadBranchQrPdf(selectedBranchId, selectedBranch.name);
      toast.success(`Downloaded QR PDF for ${selectedBranch.name}`);
    } catch {
      toast.error('Failed to download PDF');
    }
  }

  async function handleDownloadPng(
    tableId: string,
    label: string,
    active: boolean
  ) {
    // Inactive tables must not have downloadable QR codes.
    if (!active) {
      toast.error('QR download is unavailable for inactive tables');
      return;
    }

    try {
      await downloadQrPng(tableId, label);
      toast.success(`Downloaded QR for ${label}`);
    } catch {
      toast.error('Failed to download QR code');
    }
  }

  async function handlePreview(tableId: string) {
    if (previewTableId === tableId) {
      closePreview();
      return;
    }

    // Invalidate any previous request before starting another.
    const requestId = ++previewRequestId.current;

    setPreviewTableId(tableId);
    setQrImageUrl(null);
    setPreviewLoading(true);

    try {
      const imageUrl = await fetchQrBlobUrl(tableId);

      // The user may have selected another table or closed the preview.
      // Revoke this URL because it will never be displayed.
      if (requestId !== previewRequestId.current) {
        URL.revokeObjectURL(imageUrl);
        return;
      }

      setQrImageUrl(imageUrl);
    } catch {
      if (requestId === previewRequestId.current) {
        toast.error('Failed to load QR code');
      }
    } finally {
      // An older request must not change the loading state of a newer one.
      if (requestId === previewRequestId.current) {
        setPreviewLoading(false);
      }
    }
  }

  function closePreview() {
    // Prevent any pending request from reopening or updating the preview.
    previewRequestId.current += 1;

    setPreviewTableId(null);
    setQrImageUrl(null);
    setPreviewLoading(false);
  }

  function handleBranchChange(branchId: string) {
    closePreview();
    setSelectedBranchId(branchId);
  }

  return (
    <div className="dashboard-ops-page ops-page w-full max-w-[1280px] mx-auto space-y-6">
      <PageHeader
        title="Tables & QR Codes"
        subtitle="Preview and download QR codes for individual tables or the full branch as a PDF."
      />

      {/* Branch selector */}
      <div
        className="ops-panel rounded-xl p-5 space-y-4"
        style={{
          background: 'var(--ds-surface)',
          border: '1px solid var(--ds-border)',
        }}
      >
        <div>
          <p
            className="text-sm font-medium mb-0.5"
            style={{ color: 'var(--ds-text)' }}
          >
            Select a branch
          </p>

          <p
            className="text-xs"
            style={{ color: 'var(--ds-text-3)' }}
          >
            Select a table to preview its QR code, or download the branch PDF.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row gap-2.5">
          {branchesLoading ? (
            <Skeleton className="h-9 flex-1" />
          ) : branchesError ? (
            <div
              className="flex flex-1 flex-col sm:flex-row sm:items-center justify-between gap-2 rounded px-3 py-2"
              style={{
                background: 'var(--ds-elevated)',
                border: '1px solid var(--ds-border)',
              }}
            >
              <p className="text-sm" style={{ color: 'var(--ds-danger, #dc2626)' }}>
                Failed to load branches.
              </p>

              <button
                type="button"
                onClick={() => void refetchBranches()}
                className="inline-flex items-center gap-2 text-xs font-medium"
                style={{ color: 'var(--ds-accent-text)' }}
              >
                <RefreshCw className="h-3.5 w-3.5" />
                Retry
              </button>
            </div>
          ) : (
            <div className="relative flex-1">
              <select
                className="flex h-9 w-full appearance-none rounded px-3 pr-8 text-sm focus:outline-none focus:border-[var(--ds-accent)] focus:ring-1 focus:ring-[#3b82f630]"
                style={{
                  border: '1px solid var(--ds-border-2)',
                  background: 'var(--ds-elevated)',
                  color: selectedBranchId
                    ? 'var(--ds-text)'
                    : 'var(--ds-text-3)',
                }}
                value={selectedBranchId}
                onChange={(event) => handleBranchChange(event.target.value)}
              >
                <option value="">Choose branch…</option>

                {branches?.map((branch) => (
                  <option key={branch.id} value={branch.id}>
                    {branch.name}
                  </option>
                ))}
              </select>

              <ChevronDown
                className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 h-4 w-4"
                style={{ color: 'var(--ds-text-3)' }}
              />
            </div>
          )}

          <button
            type="button"
            onClick={handleDownloadPdf}
            disabled={!selectedBranchId || branchesError}
            className="inline-flex items-center justify-center gap-2 rounded px-4 py-2 text-sm font-medium text-white transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
            style={{ background: 'var(--ds-accent)' }}
          >
            <FileDown className="h-4 w-4" />
            Download PDF
          </button>
        </div>
      </div>

      {/* Table list */}
      {selectedBranchId && (
        <>
          {tablesLoading && (
            <DsTable className="ops-table">
              <DsThead>
                <tr>
                  <DsTh>Table</DsTh>
                  <DsTh className="hidden sm:table-cell">QR Token</DsTh>
                  <DsTh>Status</DsTh>
                  <DsTh right />
                </tr>
              </DsThead>

              <DsTbody>
                {[1, 2, 3].map((item) => (
                  <DsTr key={item}>
                    <DsTd>
                      <Skeleton className="h-3.5 w-20" />
                    </DsTd>

                    <DsTd className="hidden sm:table-cell">
                      <Skeleton className="h-3 w-28" />
                    </DsTd>

                    <DsTd>
                      <Skeleton className="h-5 w-14 rounded" />
                    </DsTd>

                    <DsTd right>
                      <Skeleton className="h-7 w-16 rounded ml-auto" />
                    </DsTd>
                  </DsTr>
                ))}
              </DsTbody>
            </DsTable>
          )}

          {!tablesLoading && tablesError && (
            <div
              className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-md p-4"
              style={{
                background: 'var(--ds-surface)',
                border: '1px solid var(--ds-border)',
              }}
            >
              <div>
                <p
                  className="text-sm font-medium"
                  style={{ color: 'var(--ds-text)' }}
                >
                  Failed to load tables.
                </p>

                <p
                  className="text-xs mt-1"
                  style={{ color: 'var(--ds-text-3)' }}
                >
                  Check your connection and try again. Your table data has not
                  been treated as an empty list.
                </p>
              </div>

              <button
                type="button"
                onClick={() => void refetchTables()}
                className="inline-flex items-center justify-center gap-2 rounded px-3 py-2 text-xs font-medium"
                style={{
                  border: '1px solid var(--ds-border-2)',
                  color: 'var(--ds-text-2)',
                }}
              >
                <RefreshCw className="h-3.5 w-3.5" />
                Retry
              </button>
            </div>
          )}

          {!tablesLoading &&
            !tablesError &&
            (!tables || tables.length === 0) && (
              <EmptyState
                icon={<QrCode className="h-5 w-5" />}
                title="No tables in this branch"
                description="Add tables to this branch first to generate QR codes."
              />
            )}

          {!tablesLoading &&
            !tablesError &&
            tables &&
            tables.length > 0 && (
              <DsTable className="ops-table">
                <DsThead>
                  <tr>
                    <DsTh>Table</DsTh>
                    <DsTh className="hidden sm:table-cell">QR Token</DsTh>
                    <DsTh>Status</DsTh>
                    <DsTh right>Download</DsTh>
                  </tr>
                </DsThead>

                <DsTbody>
                  {tables.map((table) => (
                    <Fragment key={table.id}>
                      <DsTr>
                        <DsTd>
                          <div className="flex items-center gap-2.5">
                            <div
                              className="flex-shrink-0 flex items-center justify-center w-7 h-7 rounded"
                              style={{
                                background: 'var(--ds-elevated)',
                                color: 'var(--ds-accent-text)',
                              }}
                            >
                              <QrCode className="h-3.5 w-3.5" />
                            </div>

                            <button
                              type="button"
                              onClick={() => handlePreview(table.id)}
                              className="font-medium text-sm hover:underline"
                              style={{ color: 'var(--ds-text)' }}
                            >
                              {table.label}
                            </button>
                          </div>
                        </DsTd>

                        <DsTd
                          muted
                          className="hidden sm:table-cell font-mono text-xs"
                        >
                          {table.qrToken.slice(0, 14)}…
                        </DsTd>

                        <DsTd>
                          <StatusBadge
                            variant={table.active ? 'active' : 'inactive'}
                            label={table.active ? 'Active' : 'Inactive'}
                          />
                        </DsTd>

                        <DsTd right>
                          <button
                            type="button"
                            onClick={() =>
                              handleDownloadPng(
                                table.id,
                                table.label,
                                table.active
                              )
                            }
                            disabled={!table.active}
                            title={
                              table.active
                                ? 'Download QR code'
                                : 'QR download is unavailable for inactive tables'
                            }
                            className="inline-flex items-center gap-1.5 rounded px-2.5 py-1.5 text-xs font-medium transition-colors hover:bg-white/5 disabled:opacity-40 disabled:cursor-not-allowed"
                            style={{
                              border: '1px solid var(--ds-border-2)',
                              color: 'var(--ds-text-2)',
                            }}
                          >
                            <Download className="h-3 w-3" />
                            PNG
                          </button>
                        </DsTd>
                      </DsTr>

                      {previewTableId === table.id && (
                        <DsTr>
                          <DsTd colSpan={4}>
                            <div className="flex flex-col sm:flex-row items-center gap-5 py-3">
                              <div className="flex-1 w-full">
                                <p
                                  className="text-sm font-semibold"
                                  style={{ color: 'var(--ds-text)' }}
                                >
                                  QR Code — {table.label}
                                </p>

                                <p
                                  className="text-xs mt-1"
                                  style={{ color: 'var(--ds-text-3)' }}
                                >
                                  Scan this code to open the table feedback
                                  page.
                                </p>
                              </div>

                              <div className="relative flex items-center justify-center rounded-md bg-white p-3 w-48 h-48 shrink-0">
                                {previewLoading ? (
                                  <span className="text-xs text-gray-500">
                                    Loading QR code…
                                  </span>
                                ) : qrImageUrl ? (
                                  <Image
                                    src={qrImageUrl}
                                    alt={`QR code for ${table.label}`}
                                    fill
                                    unoptimized
                                    className="object-contain"
                                  />
                                ) : (
                                  <span className="text-xs text-gray-500">
                                    QR code unavailable.
                                  </span>
                                )}
                              </div>

                              <div className="flex sm:flex-col gap-2">
                                <button
                                  type="button"
                                  onClick={() =>
                                    handleDownloadPng(
                                      table.id,
                                      table.label,
                                      table.active
                                    )
                                  }
                                  disabled={
                                    !table.active ||
                                    previewLoading ||
                                    !qrImageUrl
                                  }
                                  className="inline-flex items-center gap-2 rounded px-3 py-2 text-xs font-medium text-white disabled:opacity-40 disabled:cursor-not-allowed"
                                  style={{ background: 'var(--ds-accent)' }}
                                >
                                  <Download className="h-3.5 w-3.5" />
                                  Download PNG
                                </button>

                                <button
                                  type="button"
                                  onClick={closePreview}
                                  className="inline-flex items-center justify-center gap-2 rounded px-3 py-2 text-xs"
                                  style={{
                                    border: '1px solid var(--ds-border-2)',
                                    color: 'var(--ds-text-2)',
                                  }}
                                >
                                  <X className="h-3.5 w-3.5" />
                                  Close
                                </button>
                              </div>
                            </div>
                          </DsTd>
                        </DsTr>
                      )}
                    </Fragment>
                  ))}
                </DsTbody>
              </DsTable>
            )}
        </>
      )}

      {!selectedBranchId &&
        !branchesLoading &&
        !branchesError && (
          <EmptyState
            icon={<QrCode className="h-5 w-5" />}
            title="Select a branch above"
            description="Then preview or download individual QR codes, or download the full branch PDF."
          />
        )}
    </div>
  );
}