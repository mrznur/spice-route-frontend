'use client';

import { useState } from 'react';
import type { FormEvent } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { UserPlus, Users, XCircle } from 'lucide-react';
import { toast } from 'sonner';
import { api } from '@/lib/api';
import { useBranches } from '@/hooks/useBranches';
import { PageHeader } from '@/components/ui/page-header';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import type { CreateStaffRequest, StaffResponse } from '@/types';

export default function StaffPage() {
  const qc = useQueryClient();
  const branches = useBranches();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<'WAITER' | 'KITCHEN_STAFF'>('WAITER');
  const [branchIds, setBranchIds] = useState<string[]>([]);

  const staff = useQuery<StaffResponse[]>({
    queryKey: ['staff'],
    queryFn: async () => (await api.get('/api/staff')).data,
  });

  const create = useMutation({
    mutationFn: async (request: CreateStaffRequest) => (await api.post('/api/staff', request)).data,
    onSuccess: async () => {
      await qc.invalidateQueries({ queryKey: ['staff'] });
      setName(''); setEmail(''); setPassword(''); setBranchIds([]);
      toast.success('Staff account created.');
    },
    onError: () => toast.error('Could not create the staff account. Check the email and branch assignments.'),
  });

  const deactivate = useMutation({
    mutationFn: async (id: string) => api.delete(`/api/staff/${id}`),
    onSuccess: async () => {
      await qc.invalidateQueries({ queryKey: ['staff'] });
      toast.success('Staff account deactivated.');
    },
    onError: () => toast.error('Could not deactivate this staff account.'),
  });

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    create.mutate({ name, email, password, role, branchIds });
  }

  function toggleBranch(id: string) {
    setBranchIds(current => current.includes(id) ? current.filter(value => value !== id) : [...current, id]);
  }

  return (
    <div className="dashboard-ops-page ops-page mx-auto w-full max-w-[1280px] space-y-6">
      <PageHeader title="Staff" subtitle="Create and manage waiter and kitchen staff accounts for your restaurant branches." />
      <form onSubmit={submit} className="ops-panel space-y-5 rounded-xl border p-5" style={{ background: 'var(--ds-surface)', borderColor: 'var(--ds-border)' }}>
        <div className="flex items-center gap-2">
          <UserPlus className="h-4 w-4" style={{ color: 'var(--ds-accent-text)' }} />
          <h2 className="font-semibold" style={{ color: 'var(--ds-text)' }}>Add staff member</h2>
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="text-xs font-medium" style={{ color: 'var(--ds-text-2)' }}>Full name
            <input required maxLength={150} value={name} onChange={e => setName(e.target.value)} className="mt-1.5 h-10 w-full rounded-md border px-3 text-sm" style={{ background: 'var(--ds-elevated)', borderColor: 'var(--ds-border)', color: 'var(--ds-text)' }} />
          </label>
          <label className="text-xs font-medium" style={{ color: 'var(--ds-text-2)' }}>Email
            <input required type="email" maxLength={255} value={email} onChange={e => setEmail(e.target.value)} className="mt-1.5 h-10 w-full rounded-md border px-3 text-sm" style={{ background: 'var(--ds-elevated)', borderColor: 'var(--ds-border)', color: 'var(--ds-text)' }} />
          </label>
          <label className="text-xs font-medium" style={{ color: 'var(--ds-text-2)' }}>Temporary password
            <input required type="password" minLength={8} maxLength={72} value={password} onChange={e => setPassword(e.target.value)} className="mt-1.5 h-10 w-full rounded-md border px-3 text-sm" style={{ background: 'var(--ds-elevated)', borderColor: 'var(--ds-border)', color: 'var(--ds-text)' }} />
          </label>
          <p className="text-xs leading-5" style={{ color: 'var(--ds-text-3)' }}>
            Share the staff member&apos;s email and temporary password securely. They must choose a new password at first sign-in.
          </p>
          <div className="text-xs font-medium" style={{ color: 'var(--ds-text-2)' }}>
            <label htmlFor="staff-role-select" className="mb-1.5 block">Role</label>
            <Select value={role} onValueChange={(value) => {
              if (value === 'WAITER' || value === 'KITCHEN_STAFF') setRole(value);
            }}>
              <SelectTrigger id="staff-role-select" className="w-full border-[var(--ds-border)] bg-[var(--ds-elevated)] text-[var(--ds-text)]">
                <SelectValue />
              </SelectTrigger>
              <SelectContent position="popper" side="bottom" align="start" sideOffset={6} collisionPadding={12}>
                <SelectItem value="WAITER">Waiter</SelectItem>
                <SelectItem value="KITCHEN_STAFF">Kitchen staff</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
        <fieldset>
          <legend className="mb-2 text-xs font-medium" style={{ color: 'var(--ds-text-2)' }}>Assigned branches</legend>
          <div className="flex flex-wrap gap-2">
            {(branches.data ?? []).filter(branch => branch.active).map(branch => (
              <label key={branch.id} className="inline-flex cursor-pointer items-center gap-2 rounded-md border px-3 py-2 text-sm" style={{ borderColor: branchIds.includes(branch.id) ? 'var(--ds-accent)' : 'var(--ds-border)', background: branchIds.includes(branch.id) ? 'var(--ds-accent-muted)' : 'var(--ds-elevated)', color: 'var(--ds-text)' }}>
                <input type="checkbox" checked={branchIds.includes(branch.id)} onChange={() => toggleBranch(branch.id)} />
                {branch.name}
              </label>
            ))}
            {branches.isLoading && <span className="text-sm" style={{ color: 'var(--ds-text-3)' }}>Loading branches…</span>}
          </div>
        </fieldset>
        <button type="submit" disabled={create.isPending || branchIds.length === 0} className="inline-flex h-10 items-center gap-2 rounded-md px-4 text-sm font-semibold text-white disabled:opacity-50" style={{ background: 'var(--ds-accent)' }}>
          <UserPlus className="h-4 w-4" /> Create account
        </button>
      </form>

      <section className="space-y-3">
        <div className="flex items-center gap-2">
          <Users className="h-4 w-4" style={{ color: 'var(--ds-text-2)' }} />
          <h2 className="font-semibold" style={{ color: 'var(--ds-text)' }}>Current staff</h2>
        </div>
        {staff.isLoading ? <p className="p-6 text-center text-sm">Loading staff…</p> : staff.isError ? <p className="p-6 text-center text-sm text-red-600">Could not load staff accounts.</p> : (staff.data ?? []).length === 0 ? (
          <div className="rounded-md border p-8 text-center text-sm" style={{ borderColor: 'var(--ds-border)', color: 'var(--ds-text-2)' }}>No waiter or kitchen staff accounts yet.</div>
        ) : (
          <div className="ops-list divide-y rounded-xl border" style={{ background: 'var(--ds-surface)', borderColor: 'var(--ds-border)' }}>
            {(staff.data ?? []).map(person => (
              <div key={person.id} className="flex flex-wrap items-center justify-between gap-3 p-4">
                <div className="min-w-0">
                  <p className="font-medium" style={{ color: 'var(--ds-text)' }}>{person.name} <span className="ml-1 text-xs font-normal" style={{ color: 'var(--ds-text-3)' }}>{person.role === 'WAITER' ? 'Waiter' : 'Kitchen staff'}</span></p>
                  <p className="text-xs" style={{ color: 'var(--ds-text-2)' }}>{person.email}</p>
                  <p className="mt-1 text-xs" style={{ color: 'var(--ds-text-3)' }}>{person.branches.map(item => item.name).join(' · ') || 'No assigned branches'}</p>
                </div>
                <button type="button" disabled={deactivate.isPending || !person.active} onClick={() => { if (window.confirm(`Deactivate ${person.name}'s account?`)) deactivate.mutate(person.id); }} className="inline-flex h-9 items-center gap-2 rounded-md border px-3 text-xs font-semibold disabled:opacity-40" style={{ borderColor: 'var(--ds-border)', color: 'var(--ds-red-text, #b42318)' }}>
                  <XCircle className="h-3.5 w-3.5" /> {person.active ? 'Deactivate' : 'Inactive'}
                </button>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
