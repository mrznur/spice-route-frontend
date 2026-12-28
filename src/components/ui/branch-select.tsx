'use client';

import { useId } from 'react';
import { useAuth } from '@/lib/auth';
import { useLastBranch } from '@/hooks/useLastBranch';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

type BranchOption = {
  id: string;
  name: string;
};

type BranchSelectProps = {
  label: string;
  value: string;
  branches: BranchOption[];
  onValueChange: (value: string) => void;
  placeholder?: string;
};

export function BranchSelect({
  label,
  value,
  branches,
  onValueChange,
  placeholder = 'Choose a branch',
}: BranchSelectProps) {
  const selectId = useId();
  const { user } = useAuth();
  const rememberBranch = useLastBranch(user?.id, branches, onValueChange);

  return (
    <div className="w-full max-w-sm">
      <label htmlFor={selectId} className="mb-2 block text-xs font-medium" style={{ color: 'var(--ds-text-2)' }}>
        {label}
      </label>
      <Select value={value} onValueChange={rememberBranch}>
        <SelectTrigger id={selectId} className="w-full border-[var(--ds-border)] bg-[var(--ds-elevated)] text-[var(--ds-text)]">
          <SelectValue placeholder={placeholder} />
        </SelectTrigger>
        <SelectContent position="popper" side="bottom" align="start" sideOffset={6} collisionPadding={12}>
          {branches.map((branch) => (
            <SelectItem key={branch.id} value={branch.id}>
              {branch.name}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}
