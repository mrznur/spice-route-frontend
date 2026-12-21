
'use client';

import { useState } from 'react';
import { useParams } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import type { AxiosError } from 'axios';
import { AlertTriangle } from 'lucide-react';

import type { PublicTableInfo } from '@/types';
import { api } from '@/lib/api';
import { getLogoUrl } from '@/hooks/useRestaurant';

import FeedbackHeader from '@/components/public-feedback/FeedbackHeader';
import FeedbackForm, {
  type FeedbackFormValues,
} from '@/components/public-feedback/FeedbackForm';
import FeedbackSuccess from '@/components/public-feedback/FeedbackSuccess';
import FeedbackFooter from '@/components/public-feedback/FeedbackFooter';

const DEFAULT_BRAND_COLOR = '#53A548';

const schema = z.object({
  rating: z.number().min(1).max(5),
  comment: z.string().optional(),
  foodRating: z.number().min(1).max(5).optional(),
  foodComment: z.string().optional(),
  serviceRating: z.number().min(1).max(5).optional(),
  serviceComment: z.string().optional(),
  ambienceRating: z.number().min(1).max(5).optional(),
  ambienceComment: z.string().optional(),
  customerName: z.string().optional(),
  phone: z.string().optional(),
  language: z.enum(['en', 'bn', 'banglish']),
  anonymous: z.boolean(),
});

const translations = {
  en: {
    loading: 'Loading...',
    qrNotFound: 'QR Code Not Found',
    invalidQr: 'This QR code is invalid or no longer active.',
    thankYou: 'Thank you!',
    feedbackReceived: 'Your feedback for',
    receivedEnd: 'has been received.',
    poweredBy: 'Powered by Spice Route',
    experience: 'How was your experience?',
    rating: 'Your rating',
    poor: 'Poor',
    fair: 'Fair',
    good: 'Good',
    veryGood: 'Very Good',
    excellent: 'Excellent',
    selectRating: 'Please select a rating',
    comments: 'Comments',
    food: 'Food',
    service: 'Service',
    ambience: 'Ambience',
    commentPlaceholder:
      'Tell us what you loved or how we can improve...',
    anonymous: 'Submit anonymously',
    anonymousDescription:
      'Do not include my name or phone number with this feedback.',
    name: 'Name',
    namePlaceholder: 'Your name',
    phone: 'Phone',
    language: 'Language',
    english: 'English',
    bengali: 'বাংলা (Bengali)',
    banglish: 'Banglish',
    submit: 'Submit Feedback',
    submitting: 'Submitting…',
    feedbackNotice:
      'Your feedback may be shared with restaurant staff to improve service.',
    submitError: 'Something went wrong. Please try again.',
    rateStars: 'Rate',
  },
  bn: {
    loading: 'লোড হচ্ছে...',
    qrNotFound: 'কিউআর কোড পাওয়া যায়নি',
    invalidQr: 'এই কিউআর কোডটি সঠিক নয় অথবা আর সক্রিয় নেই।',
    thankYou: 'ধন্যবাদ!',
    feedbackReceived: 'আপনার',
    receivedEnd: 'টেবিলের জন্য দেওয়া মতামতটি গ্রহণ করা হয়েছে।',
    poweredBy: 'স্পাইস রুট দ্বারা পরিচালিত',
    experience: 'আপনার অভিজ্ঞতা কেমন ছিল?',
    rating: 'আপনার মূল্যায়ন',
    poor: 'খারাপ',
    fair: 'মোটামুটি',
    good: 'ভালো',
    veryGood: 'খুব ভালো',
    excellent: 'চমৎকার',
    selectRating: 'অনুগ্রহ করে একটি রেটিং দিন',
    comments: 'আপনার মতামত',
    food: 'খাবার',
    service: 'সেবা',
    ambience: 'পরিবেশ',
    commentPlaceholder:
      'আপনার ভালো লাগার বিষয়গুলো বা আমাদের উন্নতির পরামর্শ লিখুন...',
    anonymous: 'নাম প্রকাশ না করে মতামত দিন',
    anonymousDescription:
      'এই মতামতের সঙ্গে আমার নাম বা ফোন নম্বর যুক্ত করবেন না।',
    name: 'নাম',
    namePlaceholder: 'আপনার নাম',
    phone: 'ফোন নম্বর',
    language: 'ভাষা',
    english: 'English',
    bengali: 'বাংলা',
    banglish: 'Banglish',
    submit: 'মতামত জমা দিন',
    submitting: 'জমা হচ্ছে…',
    feedbackNotice:
      'সেবার মান উন্নত করতে আপনার মতামত রেস্টুরেন্টের কর্মীদের সঙ্গে শেয়ার করা হতে পারে।',
    submitError: 'সমস্যা হয়েছে। অনুগ্রহ করে আবার চেষ্টা করুন।',
    rateStars: 'স্টার রেটিং',
  },
};

export default function FeedbackPage() {
  const { qrToken } = useParams<{ qrToken: string }>();

  const [submitted, setSubmitted] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [logoFailed, setLogoFailed] = useState(false);

  const {
    data: tableInfo,
    isLoading,
    isError,
  } = useQuery<PublicTableInfo>({
    queryKey: ['public-table', qrToken],
    queryFn: async () => {
      const { data } = await api.get(
        `/api/public/tables/${encodeURIComponent(qrToken)}`
      );

      if (data.slug && !data.logoUrl) {
        data.logoUrl = getLogoUrl(data.slug);
      }

      return data;
    },
    retry: false,
    enabled: Boolean(qrToken),
  });

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<FeedbackFormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      rating: 0,
      foodRating: undefined,
      serviceRating: undefined,
      ambienceRating: undefined,
      language: 'en',
      anonymous: false,
    },
  });

  const rating = watch('rating');
  const foodRating = watch('foodRating') ?? 0;
  const serviceRating = watch('serviceRating') ?? 0;
  const ambienceRating = watch('ambienceRating') ?? 0;
  const anonymous = watch('anonymous');
  const language = watch('language');

  const isBengali = language === 'bn';
  const t = isBengali ? translations.bn : translations.en;

  const bengaliFont = isBengali
    ? {
        fontFamily:
          "'Noto Sans Bengali Variable', 'Inter', sans-serif",
      }
    : undefined;

  const brandColor =
    tableInfo?.primaryColor &&
    /^#[0-9a-fA-F]{6}$/.test(tableInfo.primaryColor)
      ? tableInfo.primaryColor
      : DEFAULT_BRAND_COLOR;

  async function onSubmit(values: FeedbackFormValues) {
    setSubmitError(null);

    try {
      await api.post('/api/public/feedback', {
        qrToken,
        rating: values.rating,
        comment: values.comment || undefined,
        foodRating: values.foodRating || undefined,
        foodComment: values.foodComment?.trim() || undefined,
        serviceRating: values.serviceRating || undefined,
        serviceComment: values.serviceComment?.trim() || undefined,
        ambienceRating: values.ambienceRating || undefined,
        ambienceComment: values.ambienceComment?.trim() || undefined,
        customerName: values.anonymous
          ? undefined
          : values.customerName || undefined,
        customerPhone: values.anonymous
          ? undefined
          : values.phone || undefined,
        language: values.language,
        anonymous: values.anonymous,
      });

      setSubmitted(true);
    } catch (err) {
      const e = err as AxiosError<{ error?: string }>;

      setSubmitError(
        e.response?.data?.error ?? t.submitError
      );
    }
  }

  // Loading state
  if (isLoading) {
    return (
      <main
        lang={isBengali ? 'bn' : 'en'}
        className="flex min-h-screen items-center justify-center bg-[var(--ds-bg)] px-4"
        style={bengaliFont}
      >
        <div className="flex flex-col items-center gap-4 rounded-2xl border border-[var(--ds-border)] bg-white px-10 py-9 shadow-sm">
          <div
            className="h-10 w-10 animate-spin rounded-full border-[3px] border-t-transparent"
            style={{
              borderColor: brandColor,
              borderTopColor: 'transparent',
            }}
            role="status"
            aria-label={t.loading}
          />

          <p className="text-sm font-medium text-[var(--ds-text-2)]">
            {t.loading}
          </p>
        </div>
      </main>
    );
  }

  // Invalid QR state
  if (isError || !tableInfo) {
    return (
      <main
        lang={isBengali ? 'bn' : 'en'}
        className="flex min-h-screen items-center justify-center bg-[var(--ds-bg)] px-4 py-8"
        style={bengaliFont}
      >
        <section className="w-full max-w-sm rounded-2xl border border-[var(--ds-border)] bg-white p-8 text-center shadow-sm">
          <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-[var(--ds-red-muted)]">
            <AlertTriangle
              className="h-8 w-8 text-[var(--ds-red-text)]"
              aria-hidden="true"
            />
          </div>

          <h1 className="mb-2 text-xl font-semibold text-[var(--ds-text)]">
            {t.qrNotFound}
          </h1>

          <p className="text-sm leading-6 text-[var(--ds-text-2)]">
            {t.invalidQr}
          </p>
        </section>
      </main>
    );
  }

  // Feedback submission success
  if (submitted) {
    return (
      <main
        lang={isBengali ? 'bn' : 'en'}
        className="flex min-h-screen items-center justify-center bg-[var(--ds-bg)] px-4 py-8"
        style={bengaliFont}
      >
        <FeedbackSuccess
          tableLabel={tableInfo.tableLabel}
          isBengali={isBengali}
          thankYouText={t.thankYou}
          feedbackReceivedText={t.feedbackReceived}
          receivedEndText={t.receivedEnd}
          poweredByText={t.poweredBy}
        />
      </main>
    );
  }

  // Main feedback page
  return (
    <main
      lang={isBengali ? 'bn' : 'en'}
      className="min-h-screen bg-[var(--ds-bg)] px-4 py-8"
      style={bengaliFont}
    >
      <div className="mx-auto w-full max-w-md space-y-5">
        <FeedbackHeader
          restaurantName={tableInfo.restaurantName}
          branchName={tableInfo.branchName}
          tableLabel={tableInfo.tableLabel}
          logoUrl={tableInfo.logoUrl}
          brandColor={brandColor}
          logoFailed={logoFailed}
          onLogoError={() => setLogoFailed(true)}
        />

        <FeedbackForm
          register={register}
          setValue={setValue}
          errors={errors}
          handleFormSubmit={handleSubmit(onSubmit)}
          rating={rating}
          foodRating={foodRating}
          serviceRating={serviceRating}
          ambienceRating={ambienceRating}
          anonymous={anonymous}
          isSubmitting={isSubmitting}
          submitError={submitError}
          brandColor={brandColor}
          texts={t}
        />

        <FeedbackFooter poweredByText={t.poweredBy} />
      </div>
    </main>
  );
}
