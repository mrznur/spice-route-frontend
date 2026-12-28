'use client';

import { FormEvent, useRef, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Plus, RefreshCw, Utensils, Save, RotateCcw, Pencil, ImagePlus, Trash2, X, Search } from 'lucide-react';
import { toast } from 'sonner';
import api from '@/lib/api';
import { useBranches } from '@/hooks/useBranches';
import { useLastBranch } from '@/hooks/useLastBranch';
import { useAuth } from '@/lib/auth';
import { PageHeader } from '@/components/ui/page-header';
import { EmptyState } from '@/components/ui/empty-state';
import { Skeleton } from '@/components/ui/skeleton';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

type Category = { id: string; name: string; sortOrder: number; active: boolean };
type Item = {
  id: string; categoryId: string; name: string; description: string | null;
  price: number; discountPercent: number; discountedPrice: number;
  imageUrl: string | null; active: boolean; available: boolean; sortOrder: number;
};
type BranchOverride = {
  menuItemId: string; categoryId: string; itemName: string; catalogPrice: number;
  catalogAvailable: boolean; overridePrice: number | null; overrideAvailable: boolean | null;
  effectivePrice: number; effectiveAvailable: boolean;
};

const panel = { background: 'var(--ds-surface)', border: '1px solid var(--ds-border)' };
const field = { borderColor: 'var(--ds-border)', background: 'var(--ds-elevated)', color: 'var(--ds-text)' };
const money = (value: number) => Number(value).toFixed(2);

function BranchOverrideRow({ item, saving, resetting, onSave, onReset }: {
  item: BranchOverride; saving: boolean; resetting: boolean;
  onSave: (id: string, price: number, available: boolean) => void; onReset: (id: string) => void;
}) {
  const [price, setPrice] = useState(money(item.effectivePrice));
  const [available, setAvailable] = useState(item.effectiveAvailable);
  const hasOverride = item.overridePrice !== null || item.overrideAvailable !== null;
  return (
    <tr className="border-b last:border-0" style={{ borderColor: 'var(--ds-border)' }}>
      <td className="py-3 pr-3"><p className="font-medium" style={{ color: 'var(--ds-text)' }}>{item.itemName}</p><p className="mt-0.5 text-xs" style={{ color: 'var(--ds-text-3)' }}>Catalog: {money(item.catalogPrice)}</p></td>
      <td className="py-3 pr-3"><input aria-label={`Branch price for ${item.itemName}`} type="number" min="0" step="0.01" value={price} onChange={e => setPrice(e.target.value)} className="h-9 w-28 rounded-md border px-2 text-right text-sm tabular-nums" style={field} /></td>
      <td className="py-3 pr-3"><label className="inline-flex items-center gap-2 text-xs" style={{ color: 'var(--ds-text-2)' }}><input type="checkbox" checked={available} onChange={e => setAvailable(e.target.checked)} className="h-4 w-4 accent-green-700" />{available ? 'Available' : 'Unavailable'}</label></td>
      <td className="py-3 text-right"><div className="inline-flex items-center gap-2">
        <button type="button" disabled={saving || price.trim() === '' || !Number.isFinite(Number(price)) || Number(price) < 0} onClick={() => onSave(item.menuItemId, Number(price), available)} className="inline-flex h-8 items-center gap-1 rounded px-2.5 text-xs font-medium text-white disabled:opacity-50" style={{ background: 'var(--ds-accent)' }}><Save className="h-3.5 w-3.5" />Save</button>
        <button type="button" disabled={!hasOverride || resetting || saving} onClick={() => onReset(item.menuItemId)} className="inline-flex h-8 items-center gap-1 rounded border px-2 text-xs disabled:opacity-40" style={{ borderColor: 'var(--ds-border)', color: 'var(--ds-text-2)' }}><RotateCcw className="h-3.5 w-3.5" />Reset</button>
      </div></td>
    </tr>
  );
}

export default function MenuPage() {
  const qc = useQueryClient();
  const branches = useBranches();
  const fileRef = useRef<HTMLInputElement>(null);
  const [branchId, setBranchId] = useState('');
  const [categoryName, setCategoryName] = useState('');
  const [editingCategoryId, setEditingCategoryId] = useState<string | null>(null);
  const [categoryId, setCategoryId] = useState('');
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState('');
  const [discountPercent, setDiscountPercent] = useState('0');
  const [active, setActive] = useState(true);
  const [available, setAvailable] = useState(true);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const { user } = useAuth();
  const rememberBranch = useLastBranch(user?.id, branches.data, setBranchId);

  const categories = useQuery<Category[]>({ queryKey: ['menu', 'categories'], queryFn: async () => (await api.get('/api/menu/categories')).data });
  const items = useQuery<Item[]>({ queryKey: ['menu', 'items'], queryFn: async () => (await api.get('/api/menu/items')).data });
  const branchOverrides = useQuery<BranchOverride[]>({
    queryKey: ['menu', 'branch-overrides', branchId],
    queryFn: async () => (await api.get(`/api/branches/${branchId}/menu-overrides`)).data, enabled: !!branchId,
  });
  const refresh = async () => Promise.all([
    qc.invalidateQueries({ queryKey: ['menu', 'categories'] }),
    qc.invalidateQueries({ queryKey: ['menu', 'items'] }),
    qc.invalidateQueries({ queryKey: ['menu', 'branch-overrides'] }),
  ]);

  const saveCategory = useMutation({
    mutationFn: async () => {
      const current = categoryList.find(category => category.id === editingCategoryId);
      const payload = { name: categoryName.trim(), sortOrder: current?.sortOrder ?? categoryList.length, active: current?.active ?? true };
      return editingCategoryId
        ? (await api.put(`/api/menu/categories/${editingCategoryId}`, payload)).data
        : (await api.post('/api/menu/categories', payload)).data;
    },
    onSuccess: async () => {
      const wasEditing = Boolean(editingCategoryId);
      setCategoryName(''); setEditingCategoryId(null);
      await refresh(); toast.success(wasEditing ? 'Category updated' : 'Category created');
    },
    onError: () => toast.error('Could not save category. Check whether its name is already in use.'),
  });

  const toggleCategory = useMutation({
    mutationFn: async (category: Category) => (await api.put(`/api/menu/categories/${category.id}`, {
      name: category.name, sortOrder: category.sortOrder, active: !category.active,
    })).data,
    onSuccess: async () => { await refresh(); toast.success('Category status updated'); },
    onError: () => toast.error('Could not update category status'),
  });

  const saveItem = useMutation({
    mutationFn: async () => {
      const payload = {
        categoryId, name: name.trim(), description: description.trim() || null,
        price: Number(price), discountPercent: Number(discountPercent),
        active, available, sortOrder: editingId ? itemList.find(i => i.id === editingId)?.sortOrder ?? 0 : itemList.length,
      };
      const response = editingId
        ? await api.put(`/api/menu/items/${editingId}`, payload)
        : await api.post('/api/menu/items', payload);
      const item: Item = response.data;
      if (imageFile) {
        const data = new FormData();
        data.append('file', imageFile);
        await api.post(`/api/menu/items/${item.id}/image`, data, { headers: { 'Content-Type': 'multipart/form-data' } });
      }
      return item;
    },
    onSuccess: async () => {
      resetEditor(); await refresh(); toast.success(editingId ? 'Menu item updated' : 'Menu item created');
    },
    onError: () => toast.error('Could not save menu item. Check the image format and size, then try again.'),
  });

  const removeImage = useMutation({
    mutationFn: async (id: string) => api.delete(`/api/menu/items/${id}/image`),
    onSuccess: async () => { await refresh(); toast.success('Image removed'); },
    onError: () => toast.error('Could not remove image'),
  });
  const saveOverride = useMutation({
    mutationFn: async ({ id, price: branchPrice, available: branchAvailable }: { id: string; price: number; available: boolean }) =>
      (await api.put(`/api/branches/${branchId}/menu-overrides/${id}`, { price: branchPrice, available: branchAvailable })).data,
    onSuccess: async () => { await qc.invalidateQueries({ queryKey: ['menu', 'branch-overrides', branchId] }); toast.success('Branch settings saved'); },
    onError: () => toast.error('Could not save branch settings'),
  });
  const resetOverride = useMutation({
    mutationFn: async (id: string) => api.delete(`/api/branches/${branchId}/menu-overrides/${id}`),
    onSuccess: async () => { await qc.invalidateQueries({ queryKey: ['menu', 'branch-overrides', branchId] }); toast.success('Catalog defaults restored'); },
    onError: () => toast.error('Could not reset branch settings'),
  });

  const categoryList = categories.data ?? [];
  const itemList = items.data ?? [];
  const names = new Map(categoryList.map(c => [c.id, c.name]));
  const selectedBranch = branches.data?.find(branch => branch.id === branchId);
  const filteredItems = itemList.filter(item =>
    (categoryFilter === 'all' || item.categoryId === categoryFilter) &&
    (item.name.toLowerCase().includes(search.toLowerCase()) || (item.description ?? '').toLowerCase().includes(search.toLowerCase()))
  );

  function resetEditor() {
    setEditingId(null); setCategoryId(''); setName(''); setDescription(''); setPrice('');
    setDiscountPercent('0'); setActive(true); setAvailable(true); setImageFile(null);
    if (fileRef.current) fileRef.current.value = '';
  }
  function editItem(item: Item) {
    setEditingId(item.id); setCategoryId(item.categoryId); setName(item.name);
    setDescription(item.description ?? ''); setPrice(String(item.price));
    setDiscountPercent(String(item.discountPercent ?? 0)); setActive(item.active);
    setAvailable(item.available); setImageFile(null);
    if (fileRef.current) fileRef.current.value = '';
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
  function submitCategory(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (categoryName.trim()) saveCategory.mutate();
  }
  function editCategory(category: Category) { setEditingCategoryId(category.id); setCategoryName(category.name); }
  function cancelCategoryEdit() { setEditingCategoryId(null); setCategoryName(''); }
  function submitItem(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!categoryId || !name.trim() || price === '' || !Number.isFinite(Number(price)) || Number(price) < 0 ||
        !Number.isFinite(Number(discountPercent)) || Number(discountPercent) < 0 || Number(discountPercent) > 100) {
      toast.error('Enter valid item details and a discount between 0 and 100%'); return;
    }
    if (imageFile && (!['image/png', 'image/jpeg'].includes(imageFile.type) || imageFile.size > 2 * 1024 * 1024)) {
      toast.error('Choose a PNG or JPEG image up to 2 MB'); return;
    }
    saveItem.mutate();
  }

  return (
    <div className="dashboard-ops-page mx-auto w-full max-w-[1440px] space-y-6">
      <PageHeader title="Menu management" subtitle="Build your catalog, manage item images and promotions, then tailor pricing and availability by branch." actions={
        <button type="button" onClick={() => { void categories.refetch(); void items.refetch(); if (branchId) void branchOverrides.refetch(); }} className="inline-flex h-10 shrink-0 items-center gap-2 rounded-md border px-3 py-2 text-sm" style={{ borderColor: 'var(--ds-border)', color: 'var(--ds-text-2)' }}><RefreshCw className="h-4 w-4" />Refresh</button>
      } />

      <div className="grid gap-5 xl:grid-cols-[minmax(0,1.1fr)_minmax(340px,.9fr)]">
        <section className="ops-panel space-y-4 rounded-xl border p-4 sm:p-5" style={panel}>
          <div className="flex items-start justify-between gap-3">
            <div><h2 className="text-sm font-semibold" style={{ color: 'var(--ds-text)' }}>{editingId ? 'Edit menu item' : 'Create menu item'}</h2><p className="mt-1 text-xs" style={{ color: 'var(--ds-text-2)' }}>Images are securely stored in your restaurant database.</p></div>
            {editingId && <button type="button" onClick={resetEditor} className="inline-flex items-center gap-1 rounded-md border px-2.5 py-1.5 text-xs" style={{ borderColor: 'var(--ds-border)', color: 'var(--ds-text-2)' }}><X className="h-3.5 w-3.5" />Cancel edit</button>}
          </div>
          <form onSubmit={submitItem} className="grid gap-4 sm:grid-cols-2">
            <label className="space-y-1 text-xs sm:col-span-2" style={{ color: 'var(--ds-text-2)' }}>Category
              <Select value={categoryId} onValueChange={setCategoryId}>
                <SelectTrigger><SelectValue placeholder="Choose a category" /></SelectTrigger>
                <SelectContent className="max-h-72" position="popper" side="bottom" align="start" sideOffset={8} collisionPadding={16}>
                  {categoryList.filter(c => c.active).map(c => <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>)}
                </SelectContent>
              </Select>
            </label>
            <label className="space-y-1 text-xs" style={{ color: 'var(--ds-text-2)' }}>Item name
              <input value={name} onChange={e => setName(e.target.value)} maxLength={120} required className="h-10 w-full rounded-md border px-3 text-sm" style={field} placeholder="e.g. Chicken biryani" />
            </label>
            <label className="space-y-1 text-xs" style={{ color: 'var(--ds-text-2)' }}>Regular price
              <input type="number" min="0" step="0.01" value={price} onChange={e => setPrice(e.target.value)} required className="h-10 w-full rounded-md border px-3 text-sm" style={field} placeholder="0.00" />
            </label>
            <label className="space-y-1 text-xs sm:col-span-2" style={{ color: 'var(--ds-text-2)' }}>Description
              <textarea value={description} onChange={e => setDescription(e.target.value)} maxLength={500} rows={2} className="w-full rounded-md border px-3 py-2 text-sm" style={field} placeholder="Describe ingredients, portion or serving details..." />
            </label>
            <div className="space-y-1.5 sm:col-span-2">
              <label className="block text-xs" style={{ color: 'var(--ds-text-2)' }}>Discount</label>
              <div className="flex items-center gap-3">
                <div className="relative max-w-[180px] flex-1"><input type="number" min="0" max="100" step="0.5" value={discountPercent} onChange={e => setDiscountPercent(e.target.value)} className="h-10 w-full rounded-md border px-3 pr-9 text-sm" style={field} /><span className="absolute right-3 top-2.5 text-sm" style={{ color: 'var(--ds-text-3)' }}>%</span></div>
                <span className="text-xs" style={{ color: 'var(--ds-text-3)' }}>{Number(discountPercent) > 0 && Number(price) >= 0 ? `Customer price: ${money(Number(price) * (1 - Number(discountPercent) / 100))}` : 'No active discount'}</span>
              </div>
            </div>
            <div className="sm:col-span-2">
              <label className="mb-1.5 block text-xs" style={{ color: 'var(--ds-text-2)' }}>Menu image <span style={{ color: 'var(--ds-text-3)' }}>· PNG or JPEG, up to 2 MB</span></label>
              <div className="flex flex-wrap items-center gap-3">
                <button type="button" onClick={() => fileRef.current?.click()} className="inline-flex h-10 items-center gap-2 rounded-md border px-3 text-sm" style={{ borderColor: 'var(--ds-border)', color: 'var(--ds-text-2)' }}><ImagePlus className="h-4 w-4" />{imageFile ? 'Change selected image' : 'Upload image'}</button>
                <input ref={fileRef} type="file" accept="image/png,image/jpeg" className="hidden" onChange={e => setImageFile(e.target.files?.[0] ?? null)} />
                {imageFile && <span className="max-w-[220px] truncate text-xs" style={{ color: 'var(--ds-text-2)' }}>{imageFile.name}</span>}
                {editingId && itemList.find(i => i.id === editingId)?.imageUrl && !imageFile && <button type="button" onClick={() => removeImage.mutate(editingId)} disabled={removeImage.isPending} className="inline-flex items-center gap-1 text-xs" style={{ color: 'var(--ds-red-text)' }}><Trash2 className="h-3.5 w-3.5" />Remove current image</button>}
              </div>
            </div>
            <div className="flex flex-wrap gap-4 sm:col-span-2">
              <label className="inline-flex items-center gap-2 text-xs" style={{ color: 'var(--ds-text-2)' }}><input type="checkbox" checked={active} onChange={e => setActive(e.target.checked)} className="h-4 w-4 accent-green-700" />Active in catalog</label>
              <label className="inline-flex items-center gap-2 text-xs" style={{ color: 'var(--ds-text-2)' }}><input type="checkbox" checked={available} onChange={e => setAvailable(e.target.checked)} className="h-4 w-4 accent-green-700" />Available to order</label>
            </div>
            <div className="sm:col-span-2"><button type="submit" disabled={saveItem.isPending || !categoryList.some(c => c.active)} className="inline-flex h-10 items-center gap-2 rounded-md px-4 text-sm font-medium text-white disabled:opacity-50" style={{ background: 'var(--ds-accent)' }}>{editingId ? <Save className="h-4 w-4" /> : <Plus className="h-4 w-4" />}{saveItem.isPending ? 'Saving...' : editingId ? 'Save changes' : 'Create menu item'}</button></div>
          </form>
        </section>

        <section className="ops-panel space-y-4 rounded-xl border p-4 sm:p-5" style={panel}>
          <div><h2 className="text-sm font-semibold" style={{ color: 'var(--ds-text)' }}>Categories</h2><p className="mt-1 text-xs" style={{ color: 'var(--ds-text-2)' }}>Organize your shared restaurant catalog.</p></div>
          <form onSubmit={submitCategory} className="flex flex-wrap gap-2">
            <input value={categoryName} onChange={e => setCategoryName(e.target.value)} maxLength={80} required placeholder={editingCategoryId ? 'Rename category' : 'New category name'} className="h-10 min-w-[10rem] flex-1 rounded-md border px-3 text-sm" style={field} />
            <button disabled={saveCategory.isPending} className="inline-flex h-10 items-center gap-1 rounded-md px-3 text-sm font-medium text-white disabled:opacity-50" style={{ background: 'var(--ds-accent)' }}>{editingCategoryId ? <Save className="h-4 w-4" /> : <Plus className="h-4 w-4" />}{saveCategory.isPending ? 'Saving...' : editingCategoryId ? 'Save' : 'Add'}</button>
            {editingCategoryId && <button type="button" onClick={cancelCategoryEdit} className="inline-flex h-10 items-center rounded-md border px-3 text-sm" style={{ borderColor: 'var(--ds-border)', color: 'var(--ds-text-2)' }}>Cancel</button>}
          </form>
          {categories.isLoading ? <Skeleton className="h-14 w-full" /> : categories.isError ? <p className="text-sm" style={{ color: 'var(--ds-red-text)' }}>Unable to load categories.</p> : categoryList.length === 0 ? <p className="rounded-md p-3 text-sm" style={{ background: 'var(--ds-elevated)', color: 'var(--ds-text-2)' }}>Create your first category to get started.</p> :
            <ul className="divide-y" style={{ borderColor: 'var(--ds-border)' }}>{categoryList.map(c => <li key={c.id} className="flex flex-wrap items-center justify-between gap-3 py-3"><div className="min-w-0"><p className="text-sm font-medium" style={{ color: 'var(--ds-text)' }}>{c.name}</p><p className="text-xs" style={{ color: 'var(--ds-text-3)' }}>{itemList.filter(i => i.categoryId === c.id).length} items</p></div><div className="flex flex-wrap items-center justify-end gap-2"><span className="rounded-full px-2.5 py-1 text-[11px]" style={{ background: c.active ? 'var(--ds-accent-soft)' : 'var(--ds-elevated)', color: c.active ? 'var(--ds-accent-text)' : 'var(--ds-text-3)' }}>{c.active ? 'Active' : 'Inactive'}</span><button type="button" onClick={() => editCategory(c)} className="inline-flex h-9 items-center gap-1 rounded-md border px-2.5 text-xs" style={{ borderColor: 'var(--ds-border)', color: 'var(--ds-text-2)' }}><Pencil className="h-3 w-3" />Edit</button><button type="button" disabled={toggleCategory.isPending} onClick={() => toggleCategory.mutate(c)} className="h-9 rounded-md border px-2.5 text-xs disabled:opacity-50" style={{ borderColor: 'var(--ds-border)', color: 'var(--ds-text-2)' }}>{c.active ? 'Deactivate' : 'Activate'}</button></div></li>)}</ul>}
        </section>
      </div>

      <section className="ops-panel space-y-4 rounded-xl border p-4 sm:p-5" style={panel}>
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div><h2 className="text-sm font-semibold" style={{ color: 'var(--ds-text)' }}>Your menu</h2><p className="mt-1 text-xs" style={{ color: 'var(--ds-text-2)' }}>{itemList.length} catalog item{itemList.length === 1 ? '' : 's'} · edit products, pricing and promotions.</p></div>
          <div className="grid w-full grid-cols-1 gap-2 sm:flex sm:w-auto">
            <div className="relative"><Search className="absolute left-3 top-2.5 h-4 w-4" style={{ color: 'var(--ds-text-3)' }} /><input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search menu" className="h-10 w-full rounded-md border pl-9 pr-3 text-sm sm:w-48" style={field} /></div>
            <div className="w-full sm:w-44"><Select value={categoryFilter} onValueChange={setCategoryFilter}><SelectTrigger className="h-9"><SelectValue placeholder="All categories" /></SelectTrigger><SelectContent className="max-h-72" position="popper" side="bottom" align="end" sideOffset={8} collisionPadding={16}><SelectItem value="all">All categories</SelectItem>{categoryList.map(c => <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>)}</SelectContent></Select></div>
          </div>
        </div>
        {items.isLoading ? <Skeleton className="h-24 w-full" /> : items.isError ? <p className="text-sm" style={{ color: 'var(--ds-red-text)' }}>Unable to load menu items.</p> : filteredItems.length === 0 ? <EmptyState icon={<Utensils className="h-5 w-5" />} title={itemList.length ? 'No matching items' : 'No menu items yet'} description={itemList.length ? 'Try another search or category.' : 'Create a category and add your first menu item.'} /> :
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">{filteredItems.map(item => <article key={item.id} className="overflow-hidden rounded-lg border" style={{ borderColor: 'var(--ds-border)', background: 'var(--ds-elevated)' }}>
            <div className="flex gap-3 p-3">
              <div className="h-20 w-20 shrink-0 overflow-hidden rounded-md" style={{ background: 'var(--ds-surface-2)' }}>{item.imageUrl ? <img src={item.imageUrl} alt={item.name} className="h-full w-full object-cover" /> : <div className="flex h-full items-center justify-center"><Utensils className="h-6 w-6" style={{ color: 'var(--ds-text-3)' }} /></div>}</div>
              <div className="min-w-0 flex-1"><div className="flex items-start justify-between gap-2"><p className="truncate text-sm font-semibold" style={{ color: 'var(--ds-text)' }}>{item.name}</p>{item.discountPercent > 0 && <span className="shrink-0 rounded px-1.5 py-0.5 text-[10px] font-semibold" style={{ background: 'var(--ds-accent-soft)', color: 'var(--ds-accent-text)' }}>{item.discountPercent}% OFF</span>}</div><p className="mt-0.5 text-xs" style={{ color: 'var(--ds-text-3)' }}>{names.get(item.categoryId) ?? 'Uncategorized'}</p><div className="mt-2 flex items-baseline gap-2"><span className="text-sm font-semibold tabular-nums" style={{ color: 'var(--ds-text)' }}>{money(item.discountedPrice ?? item.price * (1 - (item.discountPercent ?? 0) / 100))}</span>{item.discountPercent > 0 && <span className="text-xs line-through" style={{ color: 'var(--ds-text-3)' }}>{money(item.price)}</span>}</div></div>
            </div>
            <div className="flex items-center justify-between border-t px-3 py-2.5" style={{ borderColor: 'var(--ds-border)' }}>
              <div className="flex flex-wrap gap-1.5"><span className="rounded-full px-2 py-1 text-[10px]" style={{ background: item.active ? 'var(--ds-accent-soft)' : 'var(--ds-surface)', color: item.active ? 'var(--ds-accent-text)' : 'var(--ds-text-3)' }}>{item.active ? 'Active' : 'Hidden'}</span><span className="rounded-full px-2 py-1 text-[10px]" style={{ background: item.available ? 'var(--ds-accent-soft)' : 'var(--ds-surface)', color: item.available ? 'var(--ds-accent-text)' : 'var(--ds-text-3)' }}>{item.available ? 'Available' : 'Sold out'}</span></div>
              <button type="button" onClick={() => editItem(item)} className="inline-flex h-9 items-center gap-1.5 rounded-md border px-2.5 py-1.5 text-xs font-medium" style={{ borderColor: 'var(--ds-border)', color: 'var(--ds-text-2)' }}><Pencil className="h-3.5 w-3.5" />Edit</button>
            </div>
          </article>)}</div>}
      </section>

      <section className="ops-panel space-y-4 rounded-xl border p-4 sm:p-5" style={panel}>
        <div><h2 className="text-sm font-semibold" style={{ color: 'var(--ds-text)' }}>Branch-specific pricing & availability</h2><p className="mt-1 text-xs" style={{ color: 'var(--ds-text-2)' }}>Adjust the regular price or availability at one branch without changing the shared catalog. Catalog discounts apply across branches.</p></div>
        <div className="w-full max-w-sm"><label className="mb-1.5 block text-xs" style={{ color: 'var(--ds-text-2)' }}>Select branch</label><Select value={branchId} onValueChange={rememberBranch}><SelectTrigger><SelectValue placeholder="Choose a branch" /></SelectTrigger><SelectContent position="popper" side="bottom" align="start" sideOffset={6} collisionPadding={12}>{(branches.data ?? []).filter(b => b.active).map(b => <SelectItem key={b.id} value={b.id}>{b.name}</SelectItem>)}</SelectContent></Select></div>
        {!branchId ? <p className="rounded-md p-3 text-sm" style={{ background: 'var(--ds-elevated)', color: 'var(--ds-text-2)' }}>Choose a branch to configure its menu.</p>
          : branchOverrides.isLoading ? <Skeleton className="h-24 w-full" />
          : branchOverrides.isError ? <p className="text-sm" style={{ color: 'var(--ds-red-text)' }}>Unable to load branch menu.</p>
          : (branchOverrides.data ?? []).length === 0 ? <p className="rounded-md p-3 text-sm" style={{ background: 'var(--ds-elevated)', color: 'var(--ds-text-2)' }}>No catalog items available.</p>
          : <div className="space-y-2"><p className="text-xs" style={{ color: 'var(--ds-text-2)' }}>{selectedBranch?.name}: reset restores catalog defaults.</p><div className="overflow-x-auto"><table className="w-full min-w-[680px] text-left text-sm"><thead><tr className="border-b text-xs" style={{ borderColor: 'var(--ds-border)', color: 'var(--ds-text-3)' }}><th className="py-2 pr-3 font-medium">Menu item</th><th className="py-2 pr-3 text-right font-medium">Branch price</th><th className="py-2 pr-3 font-medium">Availability</th><th className="py-2 text-right font-medium">Actions</th></tr></thead><tbody>{(branchOverrides.data ?? []).map(item => <BranchOverrideRow key={item.menuItemId} item={item} saving={saveOverride.isPending && saveOverride.variables?.id === item.menuItemId} resetting={resetOverride.isPending && resetOverride.variables === item.menuItemId} onSave={(id, value, branchAvailable) => saveOverride.mutate({ id, price: value, available: branchAvailable })} onReset={id => resetOverride.mutate(id)} />)}</tbody></table></div></div>}
      </section>
    </div>
  );
}
