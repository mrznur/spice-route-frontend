'use client';

import { FormEvent, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Plus, RefreshCw, Utensils } from 'lucide-react';
import { toast } from 'sonner';
import api from '@/lib/api';
import { PageHeader } from '@/components/ui/page-header';
import { EmptyState } from '@/components/ui/empty-state';
import { Skeleton } from '@/components/ui/skeleton';

type Category = { id: string; name: string; sortOrder: number; active: boolean };
type Item = { id: string; categoryId: string; name: string; description: string | null; price: number; active: boolean; available: boolean };

const panel = { background: 'var(--ds-surface)', border: '1px solid var(--ds-border)' };
const field = { borderColor: 'var(--ds-border)', background: 'var(--ds-elevated)', color: 'var(--ds-text)' };

export default function MenuPage() {
  const qc = useQueryClient();
  const [categoryName, setCategoryName] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState('');
  const [imageUrl, setImageUrl] = useState('');

  const categories = useQuery<Category[]>({
    queryKey: ['menu', 'categories'],
    queryFn: async () => (await api.get('/api/menu/categories')).data,
  });
  const items = useQuery<Item[]>({
    queryKey: ['menu', 'items'],
    queryFn: async () => (await api.get('/api/menu/items')).data,
  });
  const refresh = async () => Promise.all([
    qc.invalidateQueries({ queryKey: ['menu', 'categories'] }),
    qc.invalidateQueries({ queryKey: ['menu', 'items'] }),
  ]);

  const addCategory = useMutation({
    mutationFn: async (value: string) => (await api.post('/api/menu/categories', { name: value, sortOrder: 0, active: true })).data,
    onSuccess: async () => { setCategoryName(''); await refresh(); toast.success('Category added'); },
    onError: () => toast.error('Could not add category'),
  });
  const addItem = useMutation({
    mutationFn: async () => (await api.post('/api/menu/items', {
      categoryId, name, description: description || null, price: Number(price),
      imageUrl: imageUrl || null, active: true, available: true, sortOrder: 0,
    })).data,
    onSuccess: async () => {
      setName(''); setDescription(''); setPrice(''); setImageUrl('');
      await refresh(); toast.success('Menu item added');
    },
    onError: () => toast.error('Could not add menu item'),
  });

  function submitCategory(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (categoryName.trim()) addCategory.mutate(categoryName.trim());
  }
  function submitItem(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!categoryId || !name.trim() || price === '' || !Number.isFinite(Number(price)) || Number(price) < 0) {
      toast.error('Enter a category, item name and valid non-negative price');
      return;
    }
    addItem.mutate();
  }

  const categoryList = categories.data ?? [];
  const itemList = items.data ?? [];
  const names = new Map(categoryList.map(c => [c.id, c.name]));

  return (
    <div className="mx-auto max-w-6xl space-y-5">
      <PageHeader title="Menu" subtitle="Create your restaurant-wide menu catalog. Branch-specific price and availability overrides will be handled separately." actions={
        <button type="button" onClick={() => { void categories.refetch(); void items.refetch(); }} className="inline-flex items-center gap-2 rounded-md border px-3 py-2 text-sm" style={{ borderColor: 'var(--ds-border)', color: 'var(--ds-text-2)' }}><RefreshCw className="h-4 w-4" /> Refresh</button>
      } />
      <div className="grid gap-4 lg:grid-cols-2">
        <section className="space-y-3 rounded-md p-4" style={panel}>
          <div><h2 className="text-sm font-semibold" style={{ color: 'var(--ds-text)' }}>Categories</h2><p className="mt-1 text-xs" style={{ color: 'var(--ds-text-2)' }}>Organize your restaurant menu.</p></div>
          <form onSubmit={submitCategory} className="flex gap-2">
            <input value={categoryName} onChange={e => setCategoryName(e.target.value)} maxLength={80} required placeholder="e.g. Main course" className="h-10 min-w-0 flex-1 rounded-md border px-3 text-sm" style={field} />
            <button disabled={addCategory.isPending} className="inline-flex h-10 items-center gap-1 rounded-md px-3 text-sm font-medium text-white disabled:opacity-50" style={{ background: 'var(--ds-accent)' }}><Plus className="h-4 w-4" /> Add</button>
          </form>
          {categories.isLoading ? <Skeleton className="h-14 w-full" /> : categories.isError ? <p className="text-sm" style={{ color: 'var(--ds-red-text)' }}>Unable to load categories.</p> : categoryList.length === 0 ? <p className="rounded-md p-3 text-sm" style={{ background: 'var(--ds-elevated)', color: 'var(--ds-text-2)' }}>No categories yet.</p> : <ul className="divide-y" style={{ borderColor: 'var(--ds-border)' }}>{categoryList.map(c => <li key={c.id} className="flex justify-between py-2.5 text-sm"><span style={{ color: 'var(--ds-text)' }}>{c.name}</span><span className="text-xs" style={{ color: c.active ? 'var(--ds-accent-text)' : 'var(--ds-text-3)' }}>{c.active ? 'Active' : 'Inactive'}</span></li>)}</ul>}
        </section>
        <section className="space-y-3 rounded-md p-4" style={panel}>
          <div><h2 className="text-sm font-semibold" style={{ color: 'var(--ds-text)' }}>Add menu item</h2><p className="mt-1 text-xs" style={{ color: 'var(--ds-text-2)' }}>Items belong to one shared restaurant category.</p></div>
          <form onSubmit={submitItem} className="grid gap-3 sm:grid-cols-2">
            <label className="space-y-1 text-xs sm:col-span-2" style={{ color: 'var(--ds-text-2)' }}>Category
              <select value={categoryId} onChange={e => setCategoryId(e.target.value)} required className="h-10 w-full rounded-md border px-3 text-sm" style={field}><option value="">Choose category</option>{categoryList.filter(c => c.active).map(c => <option key={c.id} value={c.id}>{c.name}</option>)}</select>
            </label>
            <label className="space-y-1 text-xs" style={{ color: 'var(--ds-text-2)' }}>Item name
              <input value={name} onChange={e => setName(e.target.value)} maxLength={120} required className="h-10 w-full rounded-md border px-3 text-sm" style={field} />
            </label>
            <label className="space-y-1 text-xs" style={{ color: 'var(--ds-text-2)' }}>Price
              <input type="number" min="0" step="0.01" value={price} onChange={e => setPrice(e.target.value)} required className="h-10 w-full rounded-md border px-3 text-sm" style={field} />
            </label>
            <label className="space-y-1 text-xs sm:col-span-2" style={{ color: 'var(--ds-text-2)' }}>Description (optional)
              <textarea value={description} onChange={e => setDescription(e.target.value)} maxLength={500} rows={2} className="w-full rounded-md border px-3 py-2 text-sm" style={field} />
            </label>
            <label className="space-y-1 text-xs sm:col-span-2" style={{ color: 'var(--ds-text-2)' }}>Image URL (optional)
              <input type="url" value={imageUrl} onChange={e => setImageUrl(e.target.value)} maxLength={2048} className="h-10 w-full rounded-md border px-3 text-sm" style={field} />
            </label>
            <div className="sm:col-span-2"><button type="submit" disabled={addItem.isPending || !categoryList.some(c => c.active)} className="inline-flex h-10 items-center gap-2 rounded-md px-4 text-sm font-medium text-white disabled:opacity-50" style={{ background: 'var(--ds-accent)' }}><Plus className="h-4 w-4" /> Add item</button></div>
          </form>
        </section>
      </div>
      <section className="space-y-3 rounded-md p-4" style={panel}>
        <div><h2 className="text-sm font-semibold" style={{ color: 'var(--ds-text)' }}>Menu items</h2><p className="mt-1 text-xs" style={{ color: 'var(--ds-text-2)' }}>{itemList.length} item{itemList.length === 1 ? '' : 's'}</p></div>
        {items.isLoading ? <Skeleton className="h-20 w-full" /> : items.isError ? <p className="text-sm" style={{ color: 'var(--ds-red-text)' }}>Unable to load menu items.</p> : itemList.length === 0 ? <EmptyState icon={<Utensils className="h-5 w-5" />} title="No menu items yet" description="Add a category and then create your first menu item." /> : <div className="overflow-x-auto"><table className="w-full text-left text-sm"><thead><tr className="border-b text-xs" style={{ borderColor: 'var(--ds-border)', color: 'var(--ds-text-3)' }}><th className="py-2 pr-3 font-medium">Item</th><th className="py-2 pr-3 font-medium">Category</th><th className="py-2 pr-3 text-right font-medium">Price</th><th className="py-2 text-right font-medium">Status</th></tr></thead><tbody>{itemList.map(item => <tr key={item.id} className="border-b last:border-0" style={{ borderColor: 'var(--ds-border)' }}><td className="py-3 pr-3"><p className="font-medium" style={{ color: 'var(--ds-text)' }}>{item.name}</p>{item.description && <p className="mt-0.5 max-w-md truncate text-xs" style={{ color: 'var(--ds-text-3)' }}>{item.description}</p>}</td><td className="py-3 pr-3 text-xs" style={{ color: 'var(--ds-text-2)' }}>{names.get(item.categoryId) ?? '—'}</td><td className="py-3 pr-3 text-right tabular-nums" style={{ color: 'var(--ds-text)' }}>{Number(item.price).toFixed(2)}</td><td className="py-3 text-right text-xs" style={{ color: item.active && item.available ? 'var(--ds-accent-text)' : 'var(--ds-text-3)' }}>{!item.active ? 'Inactive' : item.available ? 'Available' : 'Unavailable'}</td></tr>)}</tbody></table></div>}
      </section>
    </div>
  );
}