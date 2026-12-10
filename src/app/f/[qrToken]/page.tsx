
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

const DEFAULT_BRAND_COLOR = '#7A0E22';

const schema = z.object({
  rating: z.number().min(1).max(5),
  comment: z.string().optional(),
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
      // Use database-backed logo endpoint if slug is available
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
      language: 'en',
      anonymous: false,
    },
  });

  const rating = watch('rating');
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

  if (isLoading) {
    return (
      <div
        lang={isBengali ? 'bn' : 'en'}
        className="min-h-screen flex items-center justify-center"
        style={{ background: '#000', ...bengaliFont }}
      >
        <div className="flex flex-col items-center gap-3">
          <div
            className="w-10 h-10 rounded-full border-2 animate-spin"
            style={{
              borderColor: brandColor,
              borderTopColor: 'transparent',
            }}
          />

          <p className="text-sm" style={{ color: '#888' }}>
            {t.loading}
          </p>
        </div>
      </div>
    );
  }

  if (isError || !tableInfo) {
    return (
      <div
        lang={isBengali ? 'bn' : 'en'}
        className="min-h-screen flex items-center justify-center px-4"
        style={{ background: '#000', ...bengaliFont }}
      >
        <div
          className="w-full max-w-sm rounded-xl p-8 text-center"
          style={{
            background: '#0A0A0A',
            border: '1px solid #1C1210',
          }}
        >
          <div
            className="inline-flex items-center justify-center w-14 h-14 rounded-full mb-4"
            style={{ background: 'rgba(239,68,68,0.10)' }}
          >
            <AlertTriangle
              className="h-7 w-7"
              style={{ color: '#FCA5A5' }}
            />
          </div>

          <h1
            className="text-lg font-semibold mb-2"
            style={{ color: '#F5EDE8' }}
          >
            {t.qrNotFound}
          </h1>

          <p className="text-sm" style={{ color: '#888' }}>
            {t.invalidQr}
          </p>
        </div>
      </div>
    );
  }

  if (submitted) {
    return (
      <div
        lang={isBengali ? 'bn' : 'en'}
        className="min-h-screen flex items-center justify-center px-4"
        style={{ background: '#000', ...bengaliFont }}
      >
        <FeedbackSuccess
          tableLabel={tableInfo.tableLabel}
          isBengali={isBengali}
          thankYouText={t.thankYou}
          feedbackReceivedText={t.feedbackReceived}
          receivedEndText={t.receivedEnd}
          poweredByText={t.poweredBy}
        />
      </div>
    );
  }

  return (
    <div
      lang={isBengali ? 'bn' : 'en'}
      className="min-h-screen py-8 px-4"
      style={{ background: '#000', ...bengaliFont }}
    >
      <div className="max-w-md mx-auto space-y-4">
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
          anonymous={anonymous}
          isSubmitting={isSubmitting}
          submitError={submitError}
          brandColor={brandColor}
          texts={t}
        />

        <FeedbackFooter poweredByText={t.poweredBy} />
      </div>
    </div>
  );
}
