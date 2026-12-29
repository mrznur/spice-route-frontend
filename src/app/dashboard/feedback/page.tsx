
'use client';

import { useMemo, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Download,
  MessageSquare,
  RefreshCw,
  Star
} from 'lucide-react';

import { useBranches } from '@/hooks/useBranches';
import { useTables } from '@/hooks/useTables';
import { useFeedback, useFeedbackStats } from '@/hooks/useFeedback';
import api from '@/lib/api';
import { toast } from 'sonner';
import { FeedbackPageResponse, FeedbackResponse } from '@/types';

import { PageHeader } from '@/components/ui/page-header';
import { RatingDistribution, StatCard } from './components/FeedbackStats';
import { FeedbackFilters } from './components/FeedbackFilters';
import { FeedbackTable } from './components/FeedbackTable';
import {
  FeedbackEmptyState,
  FeedbackErrorState,
  FeedbackLoadingState,
} from './components/FeedbackStates';
import {
  FeedbackDetailDialog,
} from './components/FeedbackDetailsDialog';

export default function FeedbackPage() {
  const { data: branches } = useBranches();

  const [branchId, setBranchId] = useState('');
  const [tableId, setTableId] = useState('');
  const [minRating, setMinRating] = useState('');
  const [maxRating, setMaxRating] = useState('');
  const [language, setLanguage] = useState('');
  const [search, setSearch] = useState('');
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [page, setPage] = useState(0);
  const [selectedFeedback, setSelectedFeedback] =
    useState<FeedbackResponse | null>(null);
  const [isExporting, setIsExporting] = useState(false);

  const { data: tables, isLoading: tablesLoading } = useTables(branchId);

  const branchNameById = useMemo(
    () => Object.fromEntries((branches ?? []).map((branch) => [branch.id, branch.name])),
    [branches],
  );

  const {
    data: stats,
    isLoading: statsLoading,
    isError: statsError,
    refetch: refetchStats,
  } = useFeedbackStats(branchId || undefined);

  const minMaxInvalid =
    minRating !== '' &&
    maxRating !== '' &&
    Number(minRating) > Number(maxRating);

  const {
    data,
    isLoading,
    isError,
    error,
    refetch,
    isFetching,
  } = useFeedback({
    branchId: branchId || undefined,
    tableId: tableId || undefined,
    minRating:
      !minMaxInvalid && minRating ? Number(minRating) : undefined,
    maxRating:
      !minMaxInvalid && maxRating ? Number(maxRating) : undefined,
    language: language || undefined,
    search: search.trim() || undefined,
    from: from || undefined,
    to: to || undefined,
    page,
    size: 20,
  });

  const hasFilters = Boolean(
    branchId || tableId || minRating || maxRating || language || search.trim() || from || to,
  );

  const exportExcel = async () => {
    if (minMaxInvalid || isExporting) return;

    setIsExporting(true);

    try {
      const params = new URLSearchParams();

      if (branchId) params.set('branchId', branchId);
      if (tableId) params.set('tableId', tableId);
      if (minRating) params.set('minRating', minRating);
      if (maxRating) params.set('maxRating', maxRating);
      if (language) params.set('language', language);
      if (search.trim()) params.set('search', search.trim());
      if (from) params.set('from', from);
      if (to) params.set('to', to);

      params.set('page', '0');
      params.set('size', '100');

      const firstResponse = await api.get<FeedbackPageResponse>(
        `/api/feedback?${params.toString()}`
      );

      const allFeedback = [...firstResponse.data.content];

      for (
        let currentPage = 1;
        currentPage < firstResponse.data.totalPages;
        currentPage += 1
      ) {
        params.set('page', String(currentPage));

        const response = await api.get<FeedbackPageResponse>(
          `/api/feedback?${params.toString()}`
        );

        allFeedback.push(...response.data.content);
      }

      if (allFeedback.length === 0) {
        toast.info('There is no feedback matching the selected filters.');
        return;
      }

      const ExcelJS = await import('exceljs');
      const workbook = new ExcelJS.Workbook();

      workbook.creator = 'SpiceRoute';
      workbook.subject = 'Restaurant customer feedback';
      workbook.title = 'SpiceRoute Feedback Report';
      workbook.created = new Date();

      const worksheet = workbook.addWorksheet('Feedback Data', {
        views: [{ state: 'frozen', ySplit: 5 }],
        properties: { defaultRowHeight: 22 },
      });

      const columns = [
        { header: 'Date / Time', key: 'date', width: 23 },
        { header: 'Rating', key: 'rating', width: 12 },
        { header: 'Customer Name', key: 'customer', width: 24 },
        { header: 'Customer Phone', key: 'phone', width: 19 },
        { header: 'Customer Feedback', key: 'comment', width: 42 },
        { header: 'Food Rating', key: 'foodRating', width: 12 },
        { header: 'Food Comments', key: 'foodComment', width: 32 },
        { header: 'Service Rating', key: 'serviceRating', width: 13 },
        { header: 'Service Comments', key: 'serviceComment', width: 32 },
        { header: 'Ambience Rating', key: 'ambienceRating', width: 14 },
        { header: 'Ambience Comments', key: 'ambienceComment', width: 32 },
        { header: 'Anonymous', key: 'anonymous', width: 14 },
        { header: 'Language', key: 'language', width: 15 },
        { header: 'Branch', key: 'branch', width: 24 },
        { header: 'Table', key: 'table', width: 17 },
      ];

      worksheet.columns = columns;

      // Report title and metadata.
      worksheet.mergeCells('A1:O1');
      const titleCell = worksheet.getCell('A1');
      titleCell.value = 'SPICEROUTE | CUSTOMER FEEDBACK REPORT';
      titleCell.font = {
        name: 'Aptos Display',
        size: 18,
        bold: true,
        color: { argb: 'FF367A65' },
      };
      titleCell.fill = {
        type: 'pattern',
        pattern: 'solid',
        fgColor: { argb: 'FFEAF2EE' },
      };
      titleCell.alignment = { vertical: 'middle', horizontal: 'left' };
      worksheet.getRow(1).height = 38;

      worksheet.mergeCells('A2:O2');
      worksheet.getCell('A2').value =
        `Generated: ${new Date().toLocaleString()}`;
      worksheet.getCell('A2').font = {
        name: 'Aptos',
        size: 10,
        italic: true,
        color: { argb: 'FF696879' },
      };

      worksheet.mergeCells('A3:O3');
      worksheet.getCell('A3').value =
        `Total records: ${allFeedback.length} | Filters applied: ${
          [
            branchId && 'Branch',
            tableId && 'Table',
            minRating && 'Minimum rating',
            maxRating && 'Maximum rating',
            language && 'Language',
            search.trim() && 'Search',
            from && 'From date',
            to && 'To date',
          ].filter(Boolean).join(', ') || 'None'
        }`;
      worksheet.getCell('A3').font = {
        name: 'Aptos',
        size: 10,
        color: { argb: 'FF414052' },
      };

      worksheet.getRow(4).height = 10;

      // Header row.
      const headerRow = worksheet.getRow(5);
      headerRow.values = columns.map((column) => column.header);
      headerRow.height = 30;
      headerRow.eachCell((cell) => {
        cell.font = {
          name: 'Aptos',
          size: 10,
          bold: true,
          color: { argb: 'FF367A65' },
        };
        cell.fill = {
          type: 'pattern',
          pattern: 'solid',
          fgColor: { argb: 'FFEAF2EE' },
        };
        cell.alignment = {
          vertical: 'middle',
          horizontal: 'center',
          wrapText: true,
        };
        cell.border = {
          bottom: { style: 'medium', color: { argb: 'FF367A65' } },
        };
      });

      // Feedback records.
      allFeedback.forEach((feedback, index) => {
        const row = worksheet.addRow({
          date: feedback.createdAt ? new Date(feedback.createdAt) : null,
          rating: feedback.rating,
          customer: feedback.anonymous
            ? 'Anonymous'
            : feedback.customerName || 'Customer',
          phone: feedback.anonymous ? '' : feedback.customerPhone || '',
          comment: feedback.comment || '',
          foodRating: feedback.foodRating ?? '',
          foodComment: feedback.foodComment || '',
          serviceRating: feedback.serviceRating ?? '',
          serviceComment: feedback.serviceComment || '',
          ambienceRating: feedback.ambienceRating ?? '',
          ambienceComment: feedback.ambienceComment || '',
          anonymous: feedback.anonymous ? 'Yes' : 'No',
          language: feedback.language || '',
          branch: branchNameById[feedback.branchId] || feedback.branchId,
          table: feedback.tableLabel || 'Unavailable',
        });

        row.height = 36;

        row.eachCell((cell) => {
          cell.font = { name: 'Aptos', size: 10, color: { argb: 'FF414052' } };
          cell.alignment = {
            vertical: 'middle',
            wrapText: true,
          };
          cell.border = {
            bottom: { style: 'hair', color: { argb: 'FFDEDEE3' } },
          };

          if (index % 2 === 1) {
            cell.fill = {
              type: 'pattern',
              pattern: 'solid',
              fgColor: { argb: 'FFF5F8F6' },
            };
          }
        });

        const dateCell = row.getCell(1);
        dateCell.numFmt = 'dd mmm yyyy, hh:mm';
        dateCell.alignment = { vertical: 'middle', horizontal: 'center' };

        const ratingCell = row.getCell(2);
        ratingCell.alignment = { vertical: 'middle', horizontal: 'center' };
        ratingCell.font = { name: 'Aptos', size: 11, bold: true };

        if (feedback.rating >= 4) {
          ratingCell.font = {
            name: 'Aptos',
            size: 11,
            bold: true,
            color: { argb: 'FF367A65' },
          };
        } else if (feedback.rating <= 2) {
          ratingCell.font = {
            name: 'Aptos',
            size: 11,
            bold: true,
            color: { argb: 'FFC65D5D' },
          };
        }

        row.getCell(6).alignment = {
          vertical: 'middle',
          horizontal: 'center',
        };
      });

      worksheet.autoFilter = {
        from: 'A5',
        to: `O${Math.max(5, worksheet.rowCount)}`,
      };

      worksheet.pageSetup = {
        orientation: 'landscape',
        fitToPage: true,
        fitToWidth: 1,
        fitToHeight: 0,
        paperSize: 9,
      };

      const buffer = await workbook.xlsx.writeBuffer();
      const blob = new Blob([buffer as BlobPart], {
        type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      });

      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      const date = new Date().toISOString().slice(0, 10);

      link.href = url;
      link.download = `spiceroute-feedback-${date}.xlsx`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(url);

      toast.success(`Exported ${allFeedback.length} feedback record(s) to Excel.`);
    } catch (exportError) {
      console.error('Feedback Excel export failed:', exportError);
      toast.error('Could not export feedback. Please try again.');
    } finally {
      setIsExporting(false);
    }
  };

  const clearFilters = () => {
    setBranchId('');
    setTableId('');
    setMinRating('');
    setMaxRating('');
    setLanguage('');
    setSearch('');
    setFrom('');
    setTo('');
    setPage(0);
  };

  const changeBranch = (value: string) => {
    setBranchId(value);
    setTableId('');
    setPage(0);
  };

  const updateFilter = (setter: (value: string) => void, value: string) => {
    setter(value);
    setPage(0);
  };

  const totalFeedback = stats?.totalFeedback ?? 0;
  const averageRating =
    stats?.averageRating != null ? stats.averageRating.toFixed(2) : '—';
  const averageRatingFill = Math.max(0, Math.min(100, ((stats?.averageRating ?? 0) / 5) * 100));

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <PageHeader
        title="Customer Feedback"
        subtitle="Review customer experiences, ratings and feedback submissions."
        actions={
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => void exportExcel()}
              disabled={isExporting || isFetching || minMaxInvalid}
              className="inline-flex h-9 items-center gap-2 rounded-md px-3 text-xs font-medium transition-opacity disabled:cursor-not-allowed disabled:opacity-50"
              style={{
                border: '1px solid var(--ds-border-2)',
                background: 'var(--ds-elevated)',
                color: 'var(--ds-text-2)',
              }}
            >
              <Download className="h-3.5 w-3.5" />
              {isExporting ? 'Exporting...' : 'Export Excel'}
            </button>

            <button
              type="button"
              onClick={() => {
                void refetch();
                void refetchStats();
              }}
              disabled={isFetching || statsLoading || isExporting}
              className="inline-flex h-9 items-center gap-2 rounded-md px-3 text-xs font-medium transition-opacity disabled:opacity-50"
              style={{
                border: '1px solid var(--ds-border-2)',
                background: 'var(--ds-elevated)',
                color: 'var(--ds-text-2)',
              }}
            >
              <RefreshCw
                className={`h-3.5 w-3.5 ${isFetching || statsLoading ? 'animate-spin' : ''}`}
              />
              Refresh
            </button>
          </div>
        }
      />

      {/* Overview statistics */}
      <section aria-label="Feedback overview" className="space-y-3">
        <div className="flex items-center justify-between gap-3">
          <div>
            <h2 className="text-sm font-semibold" style={{ color: 'var(--ds-text)' }}>
              Feedback overview
            </h2>
            <p className="mt-0.5 text-xs" style={{ color: 'var(--ds-text-3)' }}>
              {branchId
                ? `Statistics for ${branchNameById[branchId] || 'selected branch'}`
                : 'Statistics across all accessible branches'}
            </p>
          </div>
          {branchId && (
            <span
              className="rounded px-2 py-1 text-[11px]"
              style={{
                background: 'var(--ds-accent-muted)',
                color: 'var(--ds-accent-text)',
              }}
            >
              Branch filtered
            </span>
          )}
        </div>

        {statsError ? (
          <div
            className="flex flex-col gap-3 rounded-lg p-4 sm:flex-row sm:items-center sm:justify-between"
            style={{
              background: 'var(--ds-surface)',
              border: '1px solid var(--ds-border)',
            }}
          >
            <p className="text-xs" style={{ color: 'var(--ds-red-text)' }}>
              Feedback statistics could not be loaded.
            </p>
            <button
              type="button"
              onClick={() => void refetchStats()}
              className="text-xs font-medium"
              style={{ color: 'var(--ds-accent-text)' }}
            >
              Try again
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            <StatCard
              label="Total feedback"
              value={
                statsLoading
                  ? '—'
                  : totalFeedback.toLocaleString()
              }
              description="Accessible customer submissions"
              icon={<MessageSquare className="h-4 w-4" />}
            />

            <StatCard
              label="Average rating"
              value={statsLoading ? '—' : averageRating}
              description="Average customer rating out of 5"
              icon={
                <span
                  className="relative inline-flex h-4 w-4"
                  role="img"
                  aria-label={`Average rating ${averageRating} out of 5`}
                >
                  <Star
                    className="absolute inset-0 h-4 w-4"
                    style={{ color: 'var(--ds-accent-text)', fill: 'transparent' }}
                  />
                  <span
                    className="absolute inset-y-0 left-0 overflow-hidden"
                    style={{ width: `${averageRatingFill}%` }}
                  >
                    <Star
                      className="h-4 w-4 max-w-none"
                      style={{ color: 'var(--ds-accent-text)', fill: 'var(--ds-accent-text)' }}
                    />
                  </span>
                </span>
              }
            />

            {stats && !statsLoading && (
              <div className="sm:col-span-2 lg:col-span-1">
                <RatingDistribution stats={stats} />
              </div>
            )}
          </div>
        )}
      </section>

      {/* Feedback listing */}
      <section className="space-y-4">
        <div className="flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="text-sm font-semibold" style={{ color: 'var(--ds-text)' }}>
              All responses
            </h2>
            <p className="mt-0.5 text-xs" style={{ color: 'var(--ds-text-3)' }}>
              Browse and filter individual customer submissions.
            </p>
          </div>

          {data && (
            <p className="text-xs tabular-nums" style={{ color: 'var(--ds-text-3)' }}>
              {data.totalElements.toLocaleString()} result
              {data.totalElements !== 1 ? 's' : ''}
            </p>
          )}
        </div>

        <FeedbackFilters
          branches={branches ?? []}
          tables={tables ?? []}
          tablesLoading={tablesLoading}
          branchId={branchId}
          tableId={tableId}
          minRating={minRating}
          maxRating={maxRating}
          language={language}
          search={search}
          from={from}
          to={to}
          hasFilters={hasFilters}
          minMaxInvalid={minMaxInvalid}
          onBranchChange={changeBranch}
          onTableChange={(value) => updateFilter(setTableId, value)}
          onMinRatingChange={(value) => updateFilter(setMinRating, value)}
          onMaxRatingChange={(value) => updateFilter(setMaxRating, value)}
          onLanguageChange={(value) => updateFilter(setLanguage, value)}
          onSearchChange={(value) => updateFilter(setSearch, value)}
          onFromChange={(value) => updateFilter(setFrom, value)}
          onToChange={(value) => updateFilter(setTo, value)}
          onClear={clearFilters}
        />

        <FeedbackLoadingState isLoading={isLoading} />

        {!isLoading && isError && (
          <FeedbackErrorState
            error={error}
            onRetry={() => void refetch()}
          />
        )}

        {!isLoading && !isError && data?.content.length === 0 && (
          <FeedbackEmptyState
            hasFilters={hasFilters}
            onClear={clearFilters}
          />
        )}

        {/* Responsive feedback table */}
        {!isLoading && !isError && data && data.content.length > 0 && (
          <div
            className="overflow-hidden rounded-lg"
            style={{
              background: 'var(--ds-surface)',
              border: '1px solid var(--ds-border)',
            }}
          >
            <FeedbackTable
              feedbacks={data.content}
              branchNameById={branchNameById}
              onSelect={setSelectedFeedback}
            />

            {/* Pagination */}
            {data.totalPages > 1 && (
              <div
                className="flex flex-col gap-3 px-4 py-3 sm:flex-row sm:items-center sm:justify-between"
                style={{ borderTop: '1px solid var(--ds-border)' }}
              >
                <p className="text-xs" style={{ color: 'var(--ds-text-3)' }}>
                  Page {data.page + 1} of {data.totalPages}
                  {' · '}
                  {data.totalElements.toLocaleString()} total submissions
                </p>

                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setPage((current) => Math.max(0, current - 1))}
                    disabled={page === 0}
                    className="inline-flex items-center gap-1 rounded-md px-3 py-2 text-xs font-medium disabled:cursor-not-allowed disabled:opacity-40"
                    style={{
                      border: '1px solid var(--ds-border-2)',
                      color: 'var(--ds-text-2)',
                    }}
                  >
                    <ChevronLeft className="h-3.5 w-3.5" />
                    Previous
                  </button>

                  <button
                    type="button"
                    onClick={() => setPage((current) => current + 1)}
                    disabled={page >= data.totalPages - 1}
                    className="inline-flex items-center gap-1 rounded-md px-3 py-2 text-xs font-medium disabled:cursor-not-allowed disabled:opacity-40"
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
        )}
      </section>

      {/* Feedback details */}
      {selectedFeedback && (
        <FeedbackDetailDialog
          feedback={selectedFeedback}
          branchName={branchNameById[selectedFeedback.branchId] || ''}
          onClose={() => setSelectedFeedback(null)}
        />
      )}
    </div>
  );
}
