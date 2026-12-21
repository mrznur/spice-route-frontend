import type { ReactNode } from 'react';
import { CalendarDays, ChevronDown, Filter, Search } from 'lucide-react';

type BranchOption = {
  id: string;
  name: string;
};

type TableOption = {
  id: string;
  label: string;
};

function FilterSelect({
  value,
  onChange,
  children,
  disabled = false,
  ariaLabel,
}: {
  value: string;
  onChange: (value: string) => void;
  children: ReactNode;
  disabled?: boolean;
  ariaLabel: string;
}) {
  return (
    <div className="relative">
      <select
        aria-label={ariaLabel}
        value={value}
        disabled={disabled}
        onChange={(event) => onChange(event.target.value)}
        className="h-9 w-full appearance-none rounded-md pl-3 pr-8 text-xs outline-none disabled:cursor-not-allowed disabled:opacity-40"
        style={{
          background: 'var(--ds-elevated)',
          border: '1px solid var(--ds-border-2)',
          color: 'var(--ds-text)',
        }}
      >
        {children}
      </select>
      <ChevronDown
        className="pointer-events-none absolute right-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2"
        style={{ color: 'var(--ds-text-3)' }}
      />
    </div>
  );
}

type FeedbackFiltersProps = {
  branches: BranchOption[];
  tables: TableOption[];
  tablesLoading: boolean;
  branchId: string;
  tableId: string;
  minRating: string;
  maxRating: string;
  language: string;
  search: string;
  from: string;
  to: string;
  hasFilters: boolean;
  minMaxInvalid: boolean;
  onBranchChange: (value: string) => void;
  onTableChange: (value: string) => void;
  onMinRatingChange: (value: string) => void;
  onMaxRatingChange: (value: string) => void;
  onLanguageChange: (value: string) => void;
  onSearchChange: (value: string) => void;
  onFromChange: (value: string) => void;
  onToChange: (value: string) => void;
  onClear: () => void;
};

export function FeedbackFilters({
  branches,
  tables,
  tablesLoading,
  branchId,
  tableId,
  minRating,
  maxRating,
  language,
  search,
  from,
  to,
  hasFilters,
  minMaxInvalid,
  onBranchChange,
  onTableChange,
  onMinRatingChange,
  onMaxRatingChange,
  onLanguageChange,
  onSearchChange,
  onFromChange,
  onToChange,
  onClear,
}: FeedbackFiltersProps) {
  return (
    <div
      className="rounded-lg p-3"
      style={{
        background: 'var(--ds-surface)',
        border: '1px solid var(--ds-border)',
      }}
    >
      <div className="mb-3 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Filter
            className="h-3.5 w-3.5"
            style={{ color: 'var(--ds-text-3)' }}
          />
          <span
            className="text-xs font-medium"
            style={{ color: 'var(--ds-text-2)' }}
          >
            Filters
          </span>
          {hasFilters && (
            <span
              className="rounded px-1.5 py-0.5 text-[10px]"
              style={{
                background: 'var(--ds-accent-muted)',
                color: 'var(--ds-accent-text)',
              }}
            >
              Active
            </span>
          )}
        </div>

        {hasFilters && (
          <button
            type="button"
            onClick={onClear}
            className="text-xs font-medium"
            style={{ color: 'var(--ds-accent-text)' }}
          >
            Clear all
          </button>
        )}
      </div>

      <label className="relative mb-3 block">
        <Search
          className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2"
          style={{ color: 'var(--ds-text-3)' }}
        />
        <input
          type="search"
          aria-label="Search customer name or comment"
          placeholder="Search customer name or comment..."
          value={search}
          onChange={(event) => onSearchChange(event.target.value)}
          maxLength={100}
          className="h-9 w-full rounded-md pl-9 pr-3 text-xs outline-none"
          style={{
            background: 'var(--ds-elevated)',
            border: '1px solid var(--ds-border-2)',
            color: 'var(--ds-text)',
          }}
        />
      </label>

      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-4">
        <FilterSelect
          ariaLabel="Filter by branch"
          value={branchId}
          onChange={onBranchChange}
        >
          <option value="">All branches</option>
          {branches.map((branch) => (
            <option key={branch.id} value={branch.id}>
              {branch.name}
            </option>
          ))}
        </FilterSelect>

        <FilterSelect
          ariaLabel="Filter by table"
          value={tableId}
          disabled={!branchId || tablesLoading}
          onChange={onTableChange}
        >
          <option value="">
            {tablesLoading ? 'Loading tables…' : 'All tables'}
          </option>
          {tables.map((table) => (
            <option key={table.id} value={table.id}>
              {table.label}
            </option>
          ))}
        </FilterSelect>

        <FilterSelect
          ariaLabel="Minimum rating"
          value={minRating}
          onChange={onMinRatingChange}
        >
          <option value="">Any minimum rating</option>
          {[1, 2, 3, 4, 5].map((rating) => (
            <option key={rating} value={rating}>
              {rating} or more stars
            </option>
          ))}
        </FilterSelect>

        <FilterSelect
          ariaLabel="Maximum rating"
          value={maxRating}
          onChange={onMaxRatingChange}
        >
          <option value="">Any maximum rating</option>
          {[1, 2, 3, 4, 5].map((rating) => (
            <option key={rating} value={rating}>
              Up to {rating} stars
            </option>
          ))}
        </FilterSelect>

        <FilterSelect
          ariaLabel="Filter by language"
          value={language}
          onChange={onLanguageChange}
        >
          <option value="">All languages</option>
          <option value="en">English</option>
          <option value="bn">বাংলা</option>
          <option value="banglish">Banglish</option>
        </FilterSelect>

        <label className="relative">
          <span className="sr-only">From date</span>
          <CalendarDays
            className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2"
            style={{ color: 'var(--ds-text-3)' }}
          />
          <input
            type="date"
            aria-label="From date"
            value={from}
            max={to || undefined}
            onChange={(event) => onFromChange(event.target.value)}
            className="h-9 w-full rounded-md pl-9 pr-2 text-xs outline-none"
            style={{
              background: 'var(--ds-elevated)',
              border: '1px solid var(--ds-border-2)',
              color: 'var(--ds-text)',
              colorScheme: 'light',
            }}
          />
        </label>

        <label className="relative">
          <span className="sr-only">To date</span>
          <CalendarDays
            className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2"
            style={{ color: 'var(--ds-text-3)' }}
          />
          <input
            type="date"
            aria-label="To date"
            value={to}
            min={from || undefined}
            onChange={(event) => onToChange(event.target.value)}
            className="h-9 w-full rounded-md pl-9 pr-2 text-xs outline-none"
            style={{
              background: 'var(--ds-elevated)',
              border: '1px solid var(--ds-border-2)',
              color: 'var(--ds-text)',
              colorScheme: 'light',
            }}
          />
        </label>
      </div>

      {minMaxInvalid && (
        <p className="mt-2 text-xs" style={{ color: 'var(--ds-red-text)' }}>
          Minimum rating cannot be greater than maximum rating.
        </p>
      )}
    </div>
  );
}
