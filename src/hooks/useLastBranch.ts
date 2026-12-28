'use client';

import { useCallback, useEffect, useRef } from 'react';

const BRANCH_MEMORY_TTL_MS = 30 * 60 * 1000;

type StoredBranch = {
  branchId: string;
  savedAt: number;
};

/**
 * Restores the last explicitly selected branch for this signed-in user.
 * This is a UI preference only; backend authorization still controls access.
 */
export function useLastBranch(
  userId: string | undefined,
  branches: Array<{ id: string; active?: boolean }> | undefined,
  setSelectedBranchId: (branchId: string) => void,
) {
  const restoredForUser = useRef<string | null>(null);
  const storageKey = userId ? `spiceroute:last-branch:${userId}` : null;

  useEffect(() => {
    if (!userId || !branches || restoredForUser.current === userId) return;

    restoredForUser.current = userId;

    try {
      const raw = storageKey ? localStorage.getItem(storageKey) : null;
      if (!raw) return;

      const stored = JSON.parse(raw) as Partial<StoredBranch>;
      const age = typeof stored.savedAt === 'number' ? Date.now() - stored.savedAt : Infinity;
      const isFresh = age >= 0 && age <= BRANCH_MEMORY_TTL_MS;
      const branchExists =
        typeof stored.branchId === 'string' &&
        branches.some((branch) => branch.id === stored.branchId && branch.active !== false);

      if (isFresh && branchExists) {
        setSelectedBranchId(stored.branchId!);
        localStorage.setItem(storageKey!, JSON.stringify({ branchId: stored.branchId!, savedAt: Date.now() } satisfies StoredBranch));
      } else if (storageKey) {
        localStorage.removeItem(storageKey);
      }
    } catch {
      try {
        if (storageKey) localStorage.removeItem(storageKey);
      } catch {
        // Storage may be disabled; branch selection still works in memory.
      }
    }
  }, [userId, branches, setSelectedBranchId, storageKey]);

  return useCallback(
    (branchId: string) => {
      setSelectedBranchId(branchId);
      if (!storageKey) return;

      try {
        if (!branchId) {
          localStorage.removeItem(storageKey);
        } else {
          localStorage.setItem(
            storageKey,
            JSON.stringify({ branchId, savedAt: Date.now() } satisfies StoredBranch),
          );
        }
      } catch {
        // Storage is a convenience only; never block branch navigation.
      }
    },
    [setSelectedBranchId, storageKey],
  );
}
