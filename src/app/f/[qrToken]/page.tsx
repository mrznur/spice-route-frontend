'use client';

import { FormEvent, useEffect, useMemo, useState } from 'react';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { useParams, useSearchParams } from 'next/navigation';
import { useQuery, useMutation } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { AlertTriangle, CheckCircle2, Clock3, CreditCard, Minus, Plus, ShoppingBag, Utensils } from 'lucide-react';

type MenuRecommendation = { id: string; name: string; label: string; reason: string };
type MenuItem = { id: string; name: string; description: string | null; price: number; originalPrice: number | null; discountPercent: number; imageUrl: string | null; popularityLabel: string | null; recommendations: MenuRecommendation[] };
type MenuCategory = { id: string; name: string; items: MenuItem[] };
type Menu = { restaurantName: string; branchName: string; tableLabel: string; logoUrl: string | null; primaryColor: string | null; categories: MenuCategory[] };
type Session = { sessionToken: string; status: string; openedAt: string; restaurantName: string; branchName: string; tableLabel: string };
type OrderItem = { menuItemId: string; name: string; unitPrice: number; quantity: number; lineTotal: number; specialInstructions: string | null };
type OrderTicket = { orderNumber: string; status: string; createdAt: string; items: OrderItem[]; timerVisible: boolean; preparationMinutes: number | null; estimatedReadyAt: string | null };
type Order = { orderNumber: string; status: string; createdAt: string; items: OrderItem[]; timerVisible: boolean; preparationMinutes: number | null; estimatedReadyAt: string | null; bill: { id: string; billNumber: string; status: string; currency: string; subtotal: number; total: number; generatedAt: string; paymentStatus: string; checkoutUrl: string | null }; orders?: OrderTicket[] };

const money = (amount: number) => new Intl.NumberFormat('en-BD', { style: 'currency', currency: 'BDT', maximumFractionDigits: 2 }).format(amount);
const stages = ['Menu', 'Order', 'Bill', 'Payment'];

function isHttpStatus(error: unknown, status: number): boolean {
  if (typeof error !== 'object' || error === null) return false;
  const response = (error as { response?: unknown }).response;
  if (typeof response !== 'object' || response === null) return false;
  return (response as { status?: unknown }).status === status;
}

export default function CustomerDiningPage() {
  const { qrToken } = useParams<{ qrToken: string }>();
  const search = useSearchParams();
  const [cart, setCart] = useState<Record<string, number>>({});
  const [menuSearch, setMenuSearch] = useState('');
  const [instructions, setInstructions] = useState<Record<string, string>>({});
  const [customerNote, setCustomerNote] = useState('');
  const [customer, setCustomer] = useState({ name: '', email: '', phone: '', address: '', city: 'Dhaka', postalCode: '1205' });
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState('');
  const [foodRating, setFoodRating] = useState(0);
  const [foodComment, setFoodComment] = useState('');
  const [serviceRating, setServiceRating] = useState(0);
  const [serviceComment, setServiceComment] = useState('');
  const [ambienceRating, setAmbienceRating] = useState(0);
  const [ambienceComment, setAmbienceComment] = useState('');
  const [feedbackSent, setFeedbackSent] = useState(false);
  const [feedbackLanguage, setFeedbackLanguage] = useState<'en' | 'bn' | 'banglish'>('en');
  const [anonymous, setAnonymous] = useState(true);
  const [feedbackName, setFeedbackName] = useState('');
  const [feedbackPhone, setFeedbackPhone] = useState('');
  const [now, setNow] = useState(Date.now());
  const [error, setError] = useState('');
  const [billPdfLoading, setBillPdfLoading] = useState(false);

  const menuQuery = useQuery<Menu>({
    queryKey: ['qr-menu', qrToken],
    queryFn: async () => (await api.get(`/api/public/tables/${encodeURIComponent(qrToken)}/menu`)).data,
    enabled: Boolean(qrToken), retry: false,
  });
  const sessionQuery = useQuery<Session>({
    queryKey: ['qr-session', qrToken],
    queryFn: async () => (await api.post(`/api/public/tables/${encodeURIComponent(qrToken)}/sessions`)).data,
    enabled: Boolean(qrToken) && menuQuery.isSuccess, retry: false, staleTime: Infinity,
  });
  const sessionToken = sessionQuery.data?.sessionToken;
  const sessionStatusQuery = useQuery<{ status: string }>({
    queryKey: ['qr-session-status', sessionToken],
    queryFn: async () => (await api.get(`/api/public/sessions/${encodeURIComponent(sessionToken!)}/status`)).data,
    enabled: Boolean(sessionToken),
    retry: false,
    refetchInterval: (query) => query.state.data?.status === 'CLOSED' ? false : 15000,
  });
  const sessionOpen = sessionStatusQuery.data?.status === 'OPEN' && !sessionStatusQuery.isLoading && !sessionStatusQuery.isError;
  const orderQuery = useQuery<Order>({
    queryKey: ['qr-order', sessionToken],
    queryFn: async () => (await api.get(`/api/public/sessions/${encodeURIComponent(sessionToken!)}/order`)).data,
    enabled: Boolean(sessionToken),
    retry: false,
    refetchInterval: (query) => {
      if (isHttpStatus(query.state.error, 404)) return false;
      if (query.state.data?.bill.status === 'PAID') return false;
      return query.state.data ? 10000 : 15000;
    },
  });

  const placeOrder = useMutation({
    mutationFn: async () => (await api.post(`/api/public/sessions/${encodeURIComponent(sessionToken!)}/orders`, {
      items: Object.entries(cart).filter(([, quantity]) => quantity > 0).map(([menuItemId, quantity]) => ({ menuItemId, quantity, specialInstructions: instructions[menuItemId] || undefined })),
      customerNote: customerNote || undefined,
    })).data as Order,
    onSuccess: async () => { setCart({}); await orderQuery.refetch(); },
    onError: () => setError('We could not place your order. Please check availability and try again.'),
  });
  const checkout = useMutation({
    mutationFn: async () => (await api.post(`/api/public/sessions/${encodeURIComponent(sessionToken!)}/checkout`, {
      customerName: customer.name, customerEmail: customer.email, customerPhone: customer.phone,
      customerAddress: customer.address, customerCity: customer.city, customerPostalCode: customer.postalCode,
    }, { headers: { 'Idempotency-Key': crypto.randomUUID() } })).data as { checkoutUrl: string },
    onSuccess: async (result) => { if (result.checkoutUrl) window.location.assign(result.checkoutUrl); else { await orderQuery.refetch(); setError('Payment checkout is not available yet. Your bill status has been refreshed.'); } },
    onError: () => setError('Could not start secure payment. Your bill remains unpaid; please try again.'),
  });
  const feedback = useMutation({
    mutationFn: async () => api.post('/api/public/feedback', { qrToken, sessionToken: sessionToken!, rating, comment: comment.trim() || undefined, foodRating, foodComment: foodComment.trim() || undefined, serviceRating, serviceComment: serviceComment.trim() || undefined, ambienceRating, ambienceComment: ambienceComment.trim() || undefined, anonymous, customerName: anonymous ? undefined : (feedbackName.trim() || undefined), customerPhone: anonymous ? undefined : (feedbackPhone.trim() || undefined), language: feedbackLanguage }),
    onSuccess: async () => { setFeedbackSent(true); await sessionStatusQuery.refetch(); },
    onError: () => setError('Feedback could not be submitted. Please try again.'),
  });

  const menu = menuQuery.data;
  const order = orderQuery.data;
  const orderTickets: OrderTicket[] = order?.orders?.length ? order.orders : order ? [order] : [];
  const hasVisibleTimer = order?.orders?.some(ticket => ticket.timerVisible && ticket.estimatedReadyAt)
    ?? Boolean(order?.timerVisible && order?.estimatedReadyAt);
  const canAddItems = sessionOpen && (!order || (order.bill.status === 'UNPAID' && !['PENDING', 'REVIEW_REQUIRED'].includes(order.bill.paymentStatus)));
  useEffect(() => {
    if (!hasVisibleTimer) return;
    const interval = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(interval);
  }, [hasVisibleTimer]);
  const color = menu?.primaryColor && /^#[0-9a-f]{6}$/i.test(menu.primaryColor) ? menu.primaryColor : '#53A548';
  const count = Object.values(cart).reduce((a, b) => a + b, 0);
  const cartTotal = useMemo(() => (menu?.categories ?? []).flatMap(c => c.items).reduce((sum, item) => sum + item.price * (cart[item.id] || 0), 0), [menu, cart]);
  const feedbackText = {
    en: { eyebrow: 'YOUR EXPERIENCE MATTERS', title: 'How was your visit?', intro: 'Your feedback helps the restaurant improve. It takes less than a minute.', rating: 'Overall rating', food: 'Food', service: 'Service', ambience: 'Ambience', rateHint: 'Tap a star to rate your visit.', language: 'Preferred language', comments: 'Your comments', optional: '(optional)', placeholder: 'Tell us what you liked or what could be better…', anonymous: 'Submit anonymously', name: 'Your name', phone: 'Phone number', privacy: 'Your name and phone are not stored when you submit anonymously.', submit: 'Submit feedback', sending: 'Sending feedback…', thanks: 'Thank you for your feedback!', received: 'Your response has been shared with the restaurant. Reload this QR page to start a new visit.', ratings: ['', 'We’re sorry to hear that.', 'We’ll work to do better.', 'Thanks for your honest rating.', 'Glad you enjoyed your visit!', 'Excellent — thank you!'] },
    bn: { eyebrow: 'আপনার অভিজ্ঞতা আমাদের কাছে গুরুত্বপূর্ণ', title: 'আপনার অভিজ্ঞতা কেমন ছিল?', intro: 'আপনার মতামত রেস্টুরেন্টকে আরও ভালো হতে সাহায্য করে।', rating: 'সামগ্রিক রেটিং', food: 'খাবার', service: 'সার্ভিস', ambience: 'পরিবেশ', rateHint: 'আপনার অভিজ্ঞতা অনুযায়ী স্টার নির্বাচন করুন।', language: 'পছন্দের ভাষা', comments: 'আপনার মতামত', optional: '(ঐচ্ছিক)', placeholder: 'কী ভালো লেগেছে বা কী উন্নত করা যায় জানান…', anonymous: 'নাম প্রকাশ না করে জমা দিন', name: 'আপনার নাম', phone: 'ফোন নম্বর', privacy: 'নাম প্রকাশ না করলে আপনার নাম ও ফোন সংরক্ষণ করা হবে না।', submit: 'মতামত জমা দিন', sending: 'জমা হচ্ছে…', thanks: 'আপনার মতামতের জন্য ধন্যবাদ!', received: 'আপনার মতামত রেস্টুরেন্টে পাঠানো হয়েছে। নতুন অর্ডার শুরু করতে এই QR পেজটি রিলোড করুন।', ratings: ['', 'আপনার অভিজ্ঞতা ভালো না হওয়ায় আমরা দুঃখিত।', 'আমরা আরও ভালো করার চেষ্টা করব।', 'আপনার সৎ মতামতের জন্য ধন্যবাদ।', 'আপনার ভালো লেগেছে জেনে আনন্দিত!', 'চমৎকার — ধন্যবাদ!'] },
    banglish: { eyebrow: 'YOUR EXPERIENCE MATTERS', title: 'Visit kemon laglo?', intro: 'Apnar feedback restaurant-ke aro bhalo hote help korbe.', rating: 'Overall rating', rateHint: 'Apnar experience onujayi star select korun.', language: 'Preferred language', comments: 'Apnar comments', optional: '(optional)', placeholder: 'Ki bhalo legeche ba ki improve kora jay janan…', anonymous: 'Anonymous vabe submit korun', name: 'Apnar naam', phone: 'Phone number', privacy: 'Anonymous submit korle naam o phone save hobe na.', submit: 'Feedback submit korun', sending: 'Submit hocche…', thanks: 'Feedback-er jonno dhonnobad!', received: 'Apnar feedback restaurant-er kache pouchhe geche.', ratings: ['', 'Dukkhojonok je apnar experience bhalo hoyni.', 'Amra aro bhalo korar chesta korbo.', 'Honest rating-er jonno dhonnobad.', 'Apnar bhalo legeche jene khushi holam!', 'Excellent — dhonnobad!'] },
  }[feedbackLanguage];
  const paymentResult = search.get('payment');
  const normalizedSearch = menuSearch.trim().toLocaleLowerCase();
  const visibleCategories = useMemo(() => (menu?.categories ?? []).map(category => ({
    ...category,
    items: category.items.filter(item => !normalizedSearch || `${item.name} ${item.description ?? ''}`.toLocaleLowerCase().includes(normalizedSearch)),
  })).filter(category => category.items.length > 0), [menu, normalizedSearch]);
  const selectedItems = useMemo(() => (menu?.categories ?? []).flatMap(category => category.items.filter(item => (cart[item.id] || 0) > 0).map(item => ({ ...item, quantity: cart[item.id] || 0 }))), [menu, cart]);

  function changeQuantity(id: string, delta: number) {
    setCart(current => ({ ...current, [id]: Math.max(0, Math.min(50, (current[id] || 0) + delta)) }));
  }
  function submitOrder(event: FormEvent) {
    event.preventDefault(); setError('');
    if (!count) { setError('Add at least one item to your order.'); return; }
    placeOrder.mutate();
  }
  function startPayment(event: FormEvent) {
    event.preventDefault(); setError('');
    if (!Object.values(customer).every(value => value.trim())) { setError('Complete all billing details to continue to SSLCommerz.'); return; }
    checkout.mutate();
  }

  if (menuQuery.isLoading || sessionQuery.isLoading) return <main className="grid min-h-screen place-items-center bg-slate-50 p-6"><div className="text-center"><div className="mx-auto mb-3 h-9 w-9 animate-spin rounded-full border-4 border-slate-200 border-t-green-600" /><p className="text-sm text-slate-600">Preparing your table menu…</p></div></main>;
  if (menuQuery.isError || !menu || sessionQuery.isError || !sessionQuery.data) return <main className="grid min-h-screen place-items-center bg-slate-50 p-6"><section className="max-w-sm rounded-2xl border bg-white p-8 text-center shadow-sm"><AlertTriangle className="mx-auto mb-3 h-9 w-9 text-amber-600"/><h1 className="font-semibold text-slate-900">QR code unavailable</h1><p className="mt-2 text-sm text-slate-600">This table QR may be inactive. Please ask restaurant staff for assistance.</p></section></main>;

  const activeStage = !order ? 0 : order.bill.status === 'PAID' ? 3 : 2;
  const statusLabels: Record<string,string> = { RECEIVED: 'Order received', PREPARING: 'Being prepared', READY: 'Ready to serve', COMPLETED: 'Completed', CANCELLED: 'Cancelled' };

  return <main className="min-h-screen bg-[#f6f8f6] pb-28 text-slate-900">
    <header className="sticky top-0 z-20 border-b border-slate-200 bg-white/95 backdrop-blur">
      <div className="mx-auto flex max-w-3xl items-center justify-between px-4 py-3">
        <div className="flex min-w-0 items-center gap-3">{menu.logoUrl ? <img src={menu.logoUrl} alt="" className="h-11 w-11 rounded-xl object-cover"/> : <div className="grid h-11 w-11 place-items-center rounded-xl text-white" style={{backgroundColor:color}}><Utensils className="h-5 w-5"/></div>}<div className="min-w-0"><h1 className="truncate font-semibold">{menu.restaurantName}</h1><p className="truncate text-xs text-slate-500">{menu.branchName} · {menu.tableLabel}</p></div></div>
        <span className={`rounded-full px-3 py-1.5 text-xs font-semibold ${sessionOpen ? 'bg-green-50 text-green-800' : 'bg-slate-100 text-slate-600'}`}>{sessionOpen ? 'Table session active' : 'Read-only session'}</span>
      </div>
      <div className="mx-auto flex max-w-3xl items-center gap-2 px-4 pb-3">{stages.map((stage,index)=><div key={stage} className="flex flex-1 items-center gap-2"><div className={`h-1.5 flex-1 rounded-full ${index<=activeStage?'bg-green-600':'bg-slate-200'}`}/><span className={`hidden text-[11px] sm:block ${index<=activeStage?'font-semibold text-green-800':'text-slate-400'}`}>{stage}</span></div>)}</div>
    </header>
    <div className="mx-auto max-w-3xl space-y-5 px-4 py-5">
      {paymentResult && <div className="rounded-xl border border-blue-200 bg-blue-50 p-3 text-sm text-blue-900">{paymentResult === 'success' ? 'Payment is being verified. Your bill status will update automatically.' : paymentResult === 'review' ? 'Your payment was received and is under review. Please wait for the restaurant to confirm it.' : 'Payment was not confirmed. You can retry from the bill below.'}</div>}
      <section className="rounded-2xl bg-gradient-to-r from-green-900 to-green-700 p-5 text-white"><p className="text-sm text-green-100">Welcome to your table</p><h2 className="mt-1 text-2xl font-semibold">Good food, easy ordering.</h2><p className="mt-2 max-w-lg text-sm text-green-100">Browse the menu, send your order and follow its progress right here. No app or account needed.</p></section>

      {sessionStatusQuery.data?.status === 'CLOSED' && <div className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900">This dining session has been closed by the restaurant. This page is now read-only. Please ask staff if you need anything else.</div>}
      {sessionStatusQuery.isError && <div className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900">We could not confirm whether this table session is still open. Ordering and payment are paused for safety. <button type="button" onClick={() => void sessionStatusQuery.refetch()} className="font-semibold underline">Check again</button></div>}
      {orderQuery.isError && !isHttpStatus(orderQuery.error, 404) && <div className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900">We could not refresh your order status. <button type="button" onClick={() => void orderQuery.refetch()} className="ml-1 font-semibold underline">Try again</button></div>}
      {orderQuery.isLoading && <div className="rounded-xl border border-slate-200 bg-white p-3 text-sm text-slate-500">Checking for an existing order…</div>}
      {canAddItems && <form onSubmit={submitOrder} className="space-y-5">
        <div className="flex items-end justify-between"><div><h2 className="text-lg font-semibold">Explore the menu</h2><p className="text-sm text-slate-500">Choose your favourites.</p></div><span className="text-xs text-slate-500">{menu.categories.reduce((n,c)=>n+c.items.length,0)} items</span></div>
        <label className="block"><span className="sr-only">Search menu</span><input value={menuSearch} onChange={e=>setMenuSearch(e.target.value)} type="search" placeholder="Search dishes or ingredients…" className="h-11 w-full rounded-xl border border-slate-200 bg-white px-4 text-sm outline-none focus:border-green-600"/></label>
        {menu.categories.length > 0 && <nav aria-label="Menu categories" className="flex gap-2 overflow-x-auto pb-1">{visibleCategories.map(category=><button key={category.id} type="button" onClick={()=>document.getElementById(`qr-category-${category.id}`)?.scrollIntoView({behavior:'smooth',block:'start'})} className="shrink-0 rounded-full border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700">{category.name}</button>)}</nav>}
        {menu.categories.length === 0 && <div className="rounded-xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">The menu is being updated. Please ask restaurant staff for assistance.</div>}
        {menu.categories.length > 0 && visibleCategories.length === 0 && <div className="rounded-xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">No dishes match “{menuSearch}”. Try another search.</div>}
        {visibleCategories.map(category=><section id={`qr-category-${category.id}`} key={category.id} className="scroll-mt-28 space-y-3"><h3 className="sticky top-[93px] z-10 rounded-lg bg-[#f6f8f6]/95 py-2 text-sm font-semibold text-slate-700 backdrop-blur">{category.name}</h3>{category.items.map(item=><article key={item.id} className="flex gap-3 rounded-2xl border border-slate-200 bg-white p-3 shadow-sm">{item.imageUrl ? <img src={item.imageUrl} alt={item.name} className="h-24 w-24 shrink-0 rounded-xl object-cover"/> : <div className="grid h-24 w-24 shrink-0 place-items-center rounded-xl bg-green-50 text-green-700"><Utensils className="h-7 w-7"/></div>}<div className="min-w-0 flex-1"><div className="flex items-start justify-between gap-2"><div><div className="flex flex-wrap items-center gap-2"><h4 className="font-semibold">{item.name}</h4>{item.popularityLabel && <span className="rounded-full bg-amber-50 px-2 py-0.5 text-[10px] font-semibold text-amber-800">{item.popularityLabel}</span>}</div>{item.description && <p className="mt-1 line-clamp-2 text-xs leading-5 text-slate-500">{item.description}</p>}</div><div className="shrink-0 text-right"><strong className="whitespace-nowrap text-sm">{money(item.price)}</strong>{item.discountPercent > 0 && <><p className="text-[11px] text-slate-400 line-through">{money(item.originalPrice ?? item.price)}</p><span className="mt-0.5 inline-block rounded bg-green-50 px-1.5 py-0.5 text-[10px] font-semibold text-green-700">{item.discountPercent}% OFF</span></>}</div></div>{item.recommendations?.length > 0 && <div className="mt-3 rounded-lg bg-green-50 p-2.5"><p className="text-[10px] font-semibold uppercase tracking-wide text-green-800">Pairs well with this</p><div className="mt-2 flex flex-wrap gap-2">{item.recommendations.map(recommendation=><button key={recommendation.id} type="button" disabled={!sessionOpen} title={recommendation.reason} onClick={()=>changeQuantity(recommendation.id,1)} className="rounded-full border border-green-200 bg-white px-2.5 py-1.5 text-[11px] font-medium text-green-900 disabled:opacity-50">+ {recommendation.name}</button>)}</div></div>}<div className="mt-3 flex items-center justify-end gap-3">{(cart[item.id]||0)>0 && <><button type="button" disabled={!sessionOpen} onClick={()=>changeQuantity(item.id,-1)} className="grid h-8 w-8 place-items-center rounded-full border border-slate-300 disabled:opacity-40" aria-label={`Remove ${item.name}`}><Minus className="h-4 w-4"/></button><span className="w-4 text-center text-sm font-semibold">{cart[item.id]}</span></>}<button type="button" disabled={!sessionOpen} onClick={()=>changeQuantity(item.id,1)} className="inline-flex h-8 items-center gap-1 rounded-full px-3 text-sm font-semibold text-white disabled:opacity-50" style={{backgroundColor:color}}><Plus className="h-4 w-4"/>{(cart[item.id]||0)>0?'Add more':'Add'}</button></div>{(cart[item.id]||0)>0 && <input disabled={!sessionOpen} value={instructions[item.id]||''} onChange={e=>setInstructions(s=>({...s,[item.id]:e.target.value}))} maxLength={300} placeholder="Special instructions (optional)" className="mt-2 w-full rounded-lg border border-slate-200 px-3 py-2 text-xs outline-none focus:border-green-600"/>}</div></article>)}</section>)}
        {selectedItems.length > 0 && <section className="rounded-2xl border border-green-200 bg-white p-4 shadow-sm"><div className="flex items-center justify-between"><div><h3 className="font-semibold">Your cart</h3><p className="mt-0.5 text-xs text-slate-500">{count} item{count===1?'':'s'} selected</p></div><strong className="text-base">{money(cartTotal)}</strong></div><div className="mt-3 divide-y divide-slate-100">{selectedItems.map(item=><div key={item.id} className="flex items-center justify-between gap-3 py-3"><div className="min-w-0"><p className="truncate text-sm font-medium">{item.name}</p><p className="text-xs text-slate-500">{money(item.price)} each · {money(item.price*item.quantity)}</p></div><div className="flex shrink-0 items-center gap-2"><button type="button" disabled={!sessionOpen} onClick={()=>changeQuantity(item.id,-1)} aria-label={`Remove one ${item.name}`} className="grid h-8 w-8 place-items-center rounded-full border border-slate-300 disabled:opacity-40"><Minus className="h-4 w-4"/></button><span className="w-5 text-center text-sm font-semibold">{item.quantity}</span><button type="button" disabled={!sessionOpen} onClick={()=>changeQuantity(item.id,1)} aria-label={`Add one ${item.name}`} className="grid h-8 w-8 place-items-center rounded-full border border-slate-300 disabled:opacity-40"><Plus className="h-4 w-4"/></button></div></div>)}</div><p className="mt-2 border-t border-slate-100 pt-3 text-xs text-slate-500">Prices are confirmed by the restaurant when your order is submitted.</p></section>}
        <label className="block text-sm font-medium">Order note (optional)<textarea disabled={!sessionOpen} value={customerNote} onChange={e=>setCustomerNote(e.target.value)} maxLength={500} rows={2} className="mt-2 w-full rounded-xl border border-slate-200 bg-white p-3 text-sm outline-none focus:border-green-600" placeholder="Anything else the kitchen should know?"/></label>
        {error && <p role="alert" className="text-sm text-red-600">{error}</p>}
        <button disabled={!canAddItems||!count||placeOrder.isPending||orderQuery.isLoading||(orderQuery.isError&&!isHttpStatus(orderQuery.error, 404))} className="w-full rounded-xl py-3.5 font-semibold text-white shadow-sm disabled:opacity-50" style={{backgroundColor:color}}>{placeOrder.isPending?'Sending your order…':`Place order · ${money(cartTotal)}`}</button>
      </form>}

      {order && <>{orderTickets.map(ticket => {
        const ticketRemainingMs = ticket.estimatedReadyAt ? Math.max(0, new Date(ticket.estimatedReadyAt).getTime() - now) : 0;
        const ticketRemainingMinutes = Math.floor(ticketRemainingMs / 60000);
        const ticketRemainingSeconds = Math.floor((ticketRemainingMs % 60000) / 1000);
        const orderStates = ['RECEIVED', 'PREPARING', 'READY', 'COMPLETED'];
        const currentState = orderStates.indexOf(ticket.status);
        return <div key={ticket.orderNumber} className="space-y-4">
          <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
            <div className="flex items-start justify-between gap-3"><div><p className="text-xs font-medium uppercase tracking-wide text-slate-500">Order number</p><h2 className="mt-1 text-xl font-bold">{ticket.orderNumber}</h2><p className="mt-1 text-sm text-slate-500">Placed {ticket.createdAt ? new Date(ticket.createdAt).toLocaleString() : 'just now'}</p></div><span className="rounded-full bg-green-50 px-3 py-1.5 text-xs font-semibold text-green-800">{statusLabels[ticket.status] || ticket.status}</span></div>
            <div className="mt-5 grid grid-cols-4 gap-2">{['RECEIVED','PREPARING','READY','COMPLETED'].map((status,index)=><div key={status} className="space-y-2 text-center"><div className={`mx-auto grid h-8 w-8 place-items-center rounded-full ${currentState >= index ? 'bg-green-600 text-white' : 'bg-slate-100 text-slate-400'}`}>{currentState >= index ? <CheckCircle2 className="h-4 w-4"/> : <Clock3 className="h-4 w-4"/>}</div><p className="text-[10px] text-slate-500">{['Received','Preparing','Ready','Completed'][index]}</p></div>)}</div>
            <p className="mt-3 text-xs text-slate-500">This order status refreshes automatically. Please ask staff if you need assistance.</p>
            {ticket.status === 'CANCELLED' && <p className="mt-3 rounded-lg bg-red-50 p-2 text-xs text-red-800">This order was cancelled by the restaurant.</p>}
          </section>
          {ticket.timerVisible && ticket.estimatedReadyAt && <section className="rounded-2xl border border-green-200 bg-green-50 p-4"><div className="flex items-start justify-between gap-3"><div><h3 className="font-semibold text-green-950">Preparation time · {ticket.orderNumber}</h3><p className="mt-1 text-sm text-green-800">Estimated ready time: {new Date(ticket.estimatedReadyAt).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })}.</p></div><div className="min-w-[88px] rounded-xl bg-white px-3 py-2 text-center"><p className="text-2xl font-bold tabular-nums text-green-900">{ticketRemainingMinutes}:{String(ticketRemainingSeconds).padStart(2, '0')}</p><p className="text-[10px] font-medium uppercase tracking-wide text-green-700">remaining</p></div></div>{ticketRemainingMs === 0 && <p className="mt-2 text-xs text-green-800">The estimated preparation time has passed. Please check with restaurant staff for an update.</p>}</section>}
          {ticket.preparationMinutes && ticket.status === 'RECEIVED' && <p className="rounded-xl border border-green-200 bg-green-50 p-3 text-sm text-green-900">Estimated preparation time for {ticket.orderNumber}: about {ticket.preparationMinutes} minutes after the kitchen starts preparing it.</p>}
          <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm"><h3 className="font-semibold">Items · {ticket.orderNumber}</h3><div className="mt-3 divide-y divide-slate-100">{ticket.items.map((item,index)=><div key={index} className="flex justify-between gap-3 py-3 text-sm"><div><p className="font-medium">{item.quantity} × {item.name}</p>{item.specialInstructions && <p className="mt-1 text-xs text-slate-500">{item.specialInstructions}</p>}</div><span className="font-medium">{money(item.lineTotal)}</span></div>)}</div></section>
        </div>;
      })}
      <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="flex items-center justify-between gap-3"><h3 className="font-semibold">Your bill & receipt</h3><span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${order.bill.status==='PAID'?'bg-green-50 text-green-800':order.bill.status==='VOID'?'bg-slate-100 text-slate-700':'bg-amber-50 text-amber-800'}`}>{order.bill.status==='PAID'?'Paid':order.bill.status==='VOID'?'Voided':order.bill.paymentStatus==='REVIEW_REQUIRED'?'Under review':order.bill.paymentStatus==='PENDING'?'Payment processing':'Payment due'}</span></div>
        <div className="mt-3 rounded-xl border border-slate-200 bg-white p-4 text-slate-900">
          <div className="border-b border-dashed border-slate-300 pb-3 text-center">
            <h4 className="text-lg font-bold">{menu.restaurantName}</h4>
            <p className="mt-1 text-xs text-slate-600">{menu.branchName} · Table {menu.tableLabel}</p>
            <p className="mt-3 text-sm font-semibold">ORDER BILL</p>
            <p className="mt-1 text-xs text-slate-600">{order.bill.billNumber}</p>
          </div>
          <div className="grid grid-cols-2 gap-2 border-b border-dashed border-slate-300 py-3 text-xs">
            <div><p className="text-slate-500">Orders in this session</p><p className="mt-1 font-semibold">{orderTickets.map(ticket => ticket.orderNumber).join(', ')}</p></div>
            <div><p className="text-slate-500">Date</p><p className="mt-1 font-semibold">{new Date(order.createdAt).toLocaleString()}</p></div>
            <div><p className="text-slate-500">Bill generated</p><p className="mt-1 font-semibold">{new Date(order.bill.generatedAt).toLocaleString()}</p></div>
            <div><p className="text-slate-500">Payment status</p><p className="mt-1 font-semibold">{order.bill.status==='PAID'?'Paid':order.bill.status==='VOID'?'Voided':order.bill.paymentStatus==='REVIEW_REQUIRED'?'Under review':order.bill.paymentStatus==='PENDING'?'Processing':'Unpaid'}</p></div>
          </div>
          <div className="py-3">
            <div className="mb-2 grid grid-cols-[1fr_auto_auto] gap-3 text-[11px] font-semibold uppercase tracking-wide text-slate-500"><span>Item</span><span>Qty</span><span className="text-right">Amount</span></div>
            {order.items.map((item,index)=><div key={index} className="grid grid-cols-[1fr_auto_auto] gap-3 border-t border-slate-100 py-2 text-xs"><div><p className="font-medium">{item.name}</p><p className="mt-0.5 text-[11px] text-slate-500">{money(item.unitPrice)} each</p>{item.specialInstructions&&<p className="mt-1 text-[11px] text-slate-500">{item.specialInstructions}</p>}</div><span>{item.quantity}</span><span className="text-right font-medium">{money(item.lineTotal)}</span></div>)}
          </div>
          <div className="border-t border-dashed border-slate-300 pt-3"><div className="flex justify-between text-sm text-slate-600"><span>Subtotal</span><span>{money(order.bill.subtotal)}</span></div><div className="mt-2 flex justify-between text-lg font-bold"><span>Total ({order.bill.currency})</span><span>{money(order.bill.total)}</span></div></div>
          {order.bill.status==='PAID'&&<p className="mt-3 rounded-lg bg-green-50 p-2 text-center text-xs font-semibold text-green-800">Payment received · Thank you!</p>}
          {order.bill.paymentStatus==='REVIEW_REQUIRED'&&<p className="mt-3 rounded-lg bg-amber-50 p-2 text-xs text-amber-900">Payment received and awaiting restaurant verification. Please do not pay again.</p>}
          <p className="mt-4 text-center text-[10px] text-slate-400">Thank you for dining with us · Powered by SpiceRoute</p>
        </div>
        <button
          type="button"
          disabled={billPdfLoading}
          onClick={() => {
            setBillPdfLoading(true);
            try {
              const pdf = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
              const pageWidth = pdf.internal.pageSize.getWidth();
              const margin = 16;
              const pdfMoney = (amount: number) => `BDT ${amount.toFixed(2)}`;

              pdf.setFont('helvetica', 'bold');
              pdf.setFontSize(18);
              pdf.text(menu.restaurantName, pageWidth / 2, 20, {
                align: 'center',
                maxWidth: pageWidth - margin * 2,
              });
              pdf.setFont('helvetica', 'normal');
              pdf.setFontSize(10);
              pdf.text(`${menu.branchName} · Table ${menu.tableLabel}`, pageWidth / 2, 27, {
                align: 'center',
                maxWidth: pageWidth - margin * 2,
              });
              pdf.setFont('helvetica', 'bold');
              pdf.setFontSize(13);
              pdf.text('ORDER BILL', pageWidth / 2, 38, { align: 'center' });

              pdf.setFont('helvetica', 'normal');
              pdf.setFontSize(9);
              pdf.text(`Bill: ${order.bill.billNumber}`, margin, 48);
              pdf.text(`Orders: ${orderTickets.map(ticket => ticket.orderNumber).join(', ')}`, margin, 54, { maxWidth: pageWidth - margin * 2 });
              pdf.text(`Created: ${new Date(order.createdAt).toLocaleString()}`, pageWidth - margin, 48, {
                align: 'right',
              });
              const paymentLabel = order.bill.status === 'PAID'
                ? 'Paid'
                : order.bill.paymentStatus === 'REVIEW_REQUIRED'
                  ? 'Under review'
                  : order.bill.paymentStatus === 'PENDING'
                    ? 'Processing'
                    : 'Unpaid';
              pdf.text(`Payment status: ${paymentLabel}`, pageWidth - margin, 54, {
                align: 'right',
              });

              autoTable(pdf, {
                startY: 62,
                margin: { left: margin, right: margin },
                head: [['Item', 'Qty', 'Unit price', 'Amount']],
                body: order.items.map((item) => [
                  item.name,
                  String(item.quantity),
                  pdfMoney(Number(item.unitPrice)),
                  pdfMoney(Number(item.lineTotal)),
                ]),
                theme: 'grid',
                styles: {
                  font: 'helvetica',
                  fontSize: 9,
                  cellPadding: 3,
                  overflow: 'linebreak',
                },
                headStyles: {
                  fillColor: [67, 138, 59],
                  textColor: 255,
                  fontStyle: 'bold',
                },
                columnStyles: {
                  1: { halign: 'center', cellWidth: 16 },
                  2: { halign: 'right', cellWidth: 34 },
                  3: { halign: 'right', cellWidth: 34 },
                },
              });

              const finalY = (pdf as jsPDF & { lastAutoTable?: { finalY: number } })
                .lastAutoTable?.finalY ?? 70;
              let totalsY = finalY + 12;
              if (totalsY > pdf.internal.pageSize.getHeight() - 30) {
                pdf.addPage();
                totalsY = 20;
              }

              pdf.setFont('helvetica', 'normal');
              pdf.setFontSize(10);
              pdf.text('Subtotal', pageWidth - margin - 68, totalsY);
              pdf.text(pdfMoney(Number(order.bill.subtotal)), pageWidth - margin, totalsY, {
                align: 'right',
              });
              pdf.setFont('helvetica', 'bold');
              pdf.setFontSize(12);
              pdf.text('Total', pageWidth - margin - 68, totalsY + 8);
              pdf.text(pdfMoney(Number(order.bill.total)), pageWidth - margin, totalsY + 8, {
                align: 'right',
              });

              pdf.setFont('helvetica', 'normal');
              pdf.setFontSize(8);
              pdf.setTextColor(110);
              pdf.text('Thank you for dining with us · Powered by SpiceRoute', pageWidth / 2,
                pdf.internal.pageSize.getHeight() - 10, { align: 'center' });

              const safeBillNumber = order.bill.billNumber.replace(/[^A-Za-z0-9_-]/g, '_');
              pdf.save(`spiceroute-bill-${safeBillNumber}.pdf`);
              setError('');
            } catch {
              setError('The bill PDF could not be generated. Please try again.');
            } finally {
              setBillPdfLoading(false);
            }
          }}
          className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl border border-slate-300 px-4 py-3 text-sm font-semibold text-slate-800 disabled:opacity-50"
        >
          ↓ {billPdfLoading ? 'Preparing PDF…' : 'Download bill PDF'}
        </button>
        {order.bill.status==='UNPAID'&&order.bill.paymentStatus!=='REVIEW_REQUIRED'&&!sessionOpen&&sessionStatusQuery.data?.status==='CLOSED'&&<div className="mt-4 rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900">This session is closed. Payment actions are disabled on this read-only page. Please contact restaurant staff.</div>}
        {order.status==='CANCELLED'&&<div className="mt-4 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-800">This order was cancelled. Please contact restaurant staff.</div>}
        {order.bill.status==='UNPAID'&&order.bill.paymentStatus!=='REVIEW_REQUIRED'&&order.status!=='CANCELLED'&&sessionOpen&&<form onSubmit={startPayment} className="mt-4 space-y-3"><p className="text-sm text-slate-600">Pay the full amount securely through SSLCommerz.</p>{([['name','Full name','text'],['email','Email address','email'],['phone','Phone number','tel'],['address','Billing address','text'],['city','City','text'],['postalCode','Postal code','text']] as const).map(([key,label,type])=><label key={key} className="block text-xs font-medium text-slate-600">{label}<input required type={type} value={customer[key]} onChange={e=>setCustomer(s=>({...s,[key]:e.target.value}))} className="mt-1 h-10 w-full rounded-lg border border-slate-200 px-3 text-sm text-slate-900 outline-none focus:border-green-600"/></label>)}<button disabled={checkout.isPending} className="flex w-full items-center justify-center gap-2 rounded-xl py-3.5 font-semibold text-white disabled:opacity-50" style={{backgroundColor:color}}><CreditCard className="h-4 w-4"/>{checkout.isPending?'Connecting to SSLCommerz…':`Pay full bill · ${money(order.bill.total)}`}</button></form>}
      </section>
      {order.bill.status==='PAID' && <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm"><div><p className="text-xs font-semibold uppercase tracking-wide text-green-700">{feedbackText.eyebrow}</p><h3 className="mt-1 text-lg font-semibold">{feedbackText.title}</h3><p className="mt-1 text-sm text-slate-500">{feedbackText.intro}</p></div>{feedbackSent?<div role="status" className="mt-4 rounded-xl border border-green-200 bg-green-50 p-4"><CheckCircle2 className="h-6 w-6 text-green-700"/><p className="mt-2 font-semibold text-green-900">{feedbackText.thanks}</p><p className="mt-1 text-sm text-green-800">{feedbackText.received}</p></div>:<form onSubmit={e=>{e.preventDefault();if(!rating||!foodRating||!serviceRating||!ambienceRating)return;if(comment.trim().length>1000){setError('Please keep your comment within 1,000 characters.');return;}if(!anonymous&&!feedbackName.trim()){setError('Please enter your name or submit anonymously.');return;}setError('');feedback.mutate();}} className="mt-4 space-y-4"><fieldset><legend className="text-sm font-medium text-slate-800">{feedbackText.rating} <span className="text-red-600">*</span></legend><div className="mt-2 flex flex-wrap items-center gap-2" role="radiogroup" aria-label={feedbackText.rating}>{[1,2,3,4,5].map(n=><button type="button" key={n} role="radio" aria-checked={rating===n} onClick={()=>setRating(n)} aria-label={`${n} out of 5 stars`} className={`grid h-11 w-11 place-items-center rounded-xl border text-2xl transition ${n<=rating?'border-amber-300 bg-amber-50 text-amber-500':'border-slate-200 bg-white text-slate-300'}`}>★</button>)}</div><p className="mt-2 text-xs text-slate-500">{rating===0?feedbackText.rateHint:feedbackText.ratings[rating]}</p></fieldset>{([
  { key: 'food', label: feedbackText.food, rating: foodRating, setRating: setFoodRating, comment: foodComment, setComment: setFoodComment },
  { key: 'service', label: feedbackText.service, rating: serviceRating, setRating: setServiceRating, comment: serviceComment, setComment: setServiceComment },
  { key: 'ambience', label: feedbackText.ambience, rating: ambienceRating, setRating: setAmbienceRating, comment: ambienceComment, setComment: setAmbienceComment },
] as const).map(category => <fieldset key={category.key} className="rounded-xl border border-slate-200 p-3"><legend className="px-1 text-sm font-medium text-slate-800">{category.label} <span className="text-red-600">*</span></legend><div className="mt-1 flex items-center gap-2" role="radiogroup" aria-label={category.label}>{[1,2,3,4,5].map(n=><button type="button" key={n} role="radio" aria-checked={category.rating===n} onClick={()=>category.setRating(n)} aria-label={category.label + ': ' + n + ' out of 5'} className={'grid h-9 w-9 place-items-center rounded-lg border text-xl ' + (n<=category.rating?'border-amber-300 bg-amber-50 text-amber-500':'border-slate-200 bg-white text-slate-300')}>★</button>)}</div><textarea value={category.comment} onChange={e=>category.setComment(e.target.value)} maxLength={1000} rows={2} placeholder={feedbackText.placeholder} aria-label={category.label + ' comments'} className="mt-3 w-full rounded-lg border border-slate-200 p-2.5 text-sm outline-none focus:border-green-600"/></fieldset>)}
<label className="block text-sm font-medium text-slate-700">{feedbackText.language}<select value={feedbackLanguage} onChange={e=>setFeedbackLanguage(e.target.value as 'en'|'bn'|'banglish')} className="mt-1 h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm"><option value="en">English</option><option value="bn">বাংলা</option><option value="banglish">Banglish</option></select></label><label className="block text-sm font-medium text-slate-700">{feedbackText.comments} <span className="font-normal text-slate-400">{feedbackText.optional}</span><textarea value={comment} onChange={e=>setComment(e.target.value)} maxLength={1000} rows={4} placeholder={feedbackText.placeholder} className="mt-1 w-full rounded-xl border border-slate-200 p-3 text-sm outline-none focus:border-green-600"/><span className="mt-1 block text-right text-xs text-slate-400">{comment.length}/1,000</span></label><div className="rounded-xl bg-slate-50 p-3"><label className="flex items-center gap-2 text-sm font-medium text-slate-700"><input type="checkbox" checked={anonymous} onChange={e=>setAnonymous(e.target.checked)} className="h-4 w-4 accent-green-700"/>{feedbackText.anonymous}</label>{!anonymous&&<div className="mt-3 grid gap-3 sm:grid-cols-2"><label className="block text-xs font-medium text-slate-600">{feedbackText.name} <span className="text-red-600">*</span><input required value={feedbackName} onChange={e=>setFeedbackName(e.target.value)} maxLength={150} autoComplete="name" className="mt-1 h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm"/></label><label className="block text-xs font-medium text-slate-600">{feedbackText.phone} <span className="font-normal text-slate-400">{feedbackText.optional}</span><input value={feedbackPhone} onChange={e=>setFeedbackPhone(e.target.value)} maxLength={30} autoComplete="tel" inputMode="tel" pattern="[0-9+() -]{6,30}" title="Use 6–30 digits, spaces, or + ( ) - characters." className="mt-1 h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm"/></label></div>}<p className="mt-2 text-xs text-slate-500">{feedbackText.privacy}</p></div><button disabled={!rating||!foodRating||!serviceRating||!ambienceRating||feedback.isPending} className="flex w-full items-center justify-center rounded-xl py-3 font-semibold text-white disabled:opacity-50" style={{backgroundColor:color}}>{feedback.isPending?feedbackText.sending:feedbackText.submit}</button>{feedback.isError&&<p role="alert" className="text-sm text-red-600">Feedback could not be submitted. Please try again.</p>}</form>}</section>}</>}
      {error && order && <p role="alert" className="text-sm text-red-600">{error}</p>}
      <footer className="pb-6 text-center text-xs text-slate-400">Powered by SpiceRoute · Secure table ordering</footer>
    </div>
    {count>0&&canAddItems&&<div className="fixed inset-x-0 bottom-0 z-30 border-t border-slate-200 bg-white/95 p-3 backdrop-blur"><div className="mx-auto flex max-w-3xl items-center justify-between"><div><p className="text-xs text-slate-500">{count} item{count===1?'':'s'} in cart</p><p className="font-bold">{money(cartTotal)}</p></div><button disabled={!sessionOpen||orderQuery.isLoading||(orderQuery.isError&&!isHttpStatus(orderQuery.error, 404))} onClick={()=>document.querySelector('form')?.requestSubmit()} className="inline-flex items-center gap-2 rounded-xl px-5 py-3 text-sm font-semibold text-white disabled:opacity-50" style={{backgroundColor:color}}><ShoppingBag className="h-4 w-4"/> Review & place order</button></div></div>}
  </main>;
}
