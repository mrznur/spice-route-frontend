
'use client';

import { useState } from 'react';
import { useParams } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import axios, { AxiosError } from 'axios';
import {
  Star,
  CheckCircle2,
  AlertTriangle,
  MapPin,
  Table2,
} from 'lucide-react';
import { PublicTableInfo } from '@/types';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Checkbox } from '@/components/ui/checkbox';
import { api } from '@/lib/api';
import { cn } from '@/lib/utils';

const BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8080';

const DEFAULT_BRAND_COLOR = '#7A0E22';

const schema = z.object({
  rating: z.number().min(1).max(5),
  comment: z.string().optional(),
  customerName: z.string().optional(),
  phone: z.string().optional(),
  language: z.enum(['en', 'bn', 'banglish']),
  anonymous: z.boolean(),
});

type FormData = z.infer<typeof schema>;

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

const ratingColors = [
  '',
  '#EF4444',
  '#F97316',
  '#EAB308',
  '#22C55E',
  '#16A34A',
];

function BrandMark({
  logoUrl,
  primaryColor,
  sizeClass,
  textClass,
}: {
  logoUrl: string | null;
  primaryColor: string;
  sizeClass: string;
  textClass: string;
}) {
  const [imageFailed, setImageFailed] = useState(false);

  if (logoUrl && !imageFailed) {
    return (
      <img
        src={logoUrl}
        alt="Restaurant logo"
        className={`${sizeClass} rounded-lg object-contain`}
        onError={() => setImageFailed(true)}
      />
    );
  }

  return (
    <div
      className={`${sizeClass} rounded-lg flex items-center justify-center font-bold ${textClass}`}
      style={{ background: primaryColor, color: '#FFF7E6' }}
    >
      SR
    </div>
  );
}

function StarRating({
  value,
  onChange,
  error,
  labels,
  selectRatingText,
  rateStarsText,
}: {
  value: number;
  onChange: (v: number) => void;
  error?: boolean;
  labels: string[];
  selectRatingText: string;
  rateStarsText: string;
}) {
  const [hovered, setHovered] = useState(0);
  const display = hovered || value;

  return (
    <div className="space-y-2">
      <div className="flex gap-2">
        {[1, 2, 3, 4, 5].map((star) => (
          <button
            key={star}
            type="button"
            onMouseEnter={() => setHovered(star)}
            onMouseLeave={() => setHovered(0)}
            onClick={() => onChange(star)}
            aria-label={`${rateStarsText} ${star}`}
            className="transition-transform active:scale-95 focus:outline-none"
          >
            <Star
              className={cn(
                'w-10 h-10 sm:w-12 sm:h-12 transition-colors',
                star <= display ? 'fill-current' : ''
              )}
              style={{
                color:
                  star <= display
                    ? ratingColors[display] || DEFAULT_BRAND_COLOR
                    : '#333',
              }}
            />
          </button>
        ))}
      </div>

      <div className="h-5">
        {display > 0 && (
          <span
            className="text-sm font-semibold"
            style={{ color: ratingColors[display] }}
          >
            {labels[display]}
          </span>
        )}

        {error && display === 0 && (
          <span className="text-sm" style={{ color: '#EF4444' }}>
            {selectRatingText}
          </span>
        )}
      </div>
    </div>
  );
}

export default function FeedbackPage() {
  const { qrToken } = useParams<{ qrToken: string }>();

  const [submitted, setSubmitted] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const {
    data: tableInfo,
    isLoading,
    isError,
  } = useQuery<PublicTableInfo>({
    queryKey: ['public-table', qrToken],
    queryFn: async () => {
      const { data } = await axios.get(
        BASE_URL + '/api/public/tables/' + qrToken
      );
      return data;
    },
    retry: false,
  });

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<FormData>({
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

  const ratingLabels = [
    '',
    t.poor,
    t.fair,
    t.good,
    t.veryGood,
    t.excellent,
  ];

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

  async function onSubmit(values: FormData) {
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
              borderColor: DEFAULT_BRAND_COLOR,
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
        <div
          className="w-full max-w-sm rounded-xl p-8 text-center"
          style={{
            background: '#0A0A0A',
            border: '1px solid #1C1210',
          }}
        >
          <div
            className="inline-flex items-center justify-center w-16 h-16 rounded-full mb-5"
            style={{ background: 'rgba(34,197,94,0.10)' }}
          >
            <CheckCircle2
              className="h-8 w-8"
              style={{ color: '#86EFAC' }}
            />
          </div>

          <h1
            className="text-xl font-semibold mb-2"
            style={{ color: '#F5EDE8' }}
          >
            {t.thankYou}
          </h1>

          <p className="text-sm" style={{ color: '#888' }}>
            {isBengali ? (
              <>
                {t.feedbackReceived}{' '}
                <span
                  className="font-medium"
                  style={{ color: '#F5EDE8' }}
                >
                  {tableInfo.tableLabel}
                </span>{' '}
                {t.receivedEnd}
              </>
            ) : (
              <>
                {t.feedbackReceived}{' '}
                <span
                  className="font-medium"
                  style={{ color: '#F5EDE8' }}
                >
                  {tableInfo.tableLabel}
                </span>{' '}
                {t.receivedEnd}
              </>
            )}
          </p>

          <div
            className="mt-5 pt-5 flex items-center justify-center gap-2"
            style={{ borderTop: '1px solid #1C1210' }}
          >
            <BrandMark
              logoUrl={tableInfo.logoUrl}
              primaryColor={brandColor}
              sizeClass="w-5 h-5"
              textClass="text-xs"
            />
            <span className="text-xs" style={{ color: '#555' }}>
              {t.poweredBy}
            </span>
          </div>
        </div>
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
        <div
          className="rounded-xl p-5 text-center"
          style={{
            background: '#0A0A0A',
            border: '1px solid #1C1210',
          }}
        >
          <div className="flex justify-center mb-3">
            <BrandMark
              logoUrl={tableInfo.logoUrl}
              primaryColor={brandColor}
              sizeClass="w-10 h-10"
              textClass="text-sm"
            />
          </div>

          <h1
            className="text-lg font-semibold"
            style={{ color: '#F5EDE8' }}
          >
            {tableInfo.restaurantName}
          </h1>

          <div
            className="flex items-center justify-center gap-3 mt-1.5 text-sm"
            style={{ color: '#888' }}
          >
            <span className="flex items-center gap-1">
              <MapPin className="h-3.5 w-3.5" />
              {tableInfo.branchName}
            </span>
            <span>·</span>
            <span className="flex items-center gap-1">
              <Table2 className="h-3.5 w-3.5" />
              {tableInfo.tableLabel}
            </span>
          </div>
        </div>

        <div
          className="rounded-xl p-6"
          style={{
            background: '#0A0A0A',
            border: '1px solid #1C1210',
          }}
        >
          <h2
            className="text-base font-semibold mb-5"
            style={{ color: '#F5EDE8' }}
          >
            {t.experience}
          </h2>

          <form
            onSubmit={handleSubmit(onSubmit)}
            className="space-y-5"
          >
            <div className="space-y-1.5">
              <Label style={{ color: '#9A8880' }}>
                {t.rating}{' '}
                <span style={{ color: '#FCA5A5' }}>*</span>
              </Label>

              <StarRating
                value={rating}
                onChange={(v) =>
                  setValue('rating', v, {
                    shouldValidate: true,
                  })
                }
                error={!!errors.rating}
                labels={ratingLabels}
                selectRatingText={t.selectRating}
                rateStarsText={t.rateStars}
              />
            </div>

            <div className="space-y-1.5">
              <Label
                htmlFor="comment"
                style={{ color: '#9A8880' }}
              >
                {t.comments}
              </Label>

              <Textarea
                id="comment"
                rows={3}
                placeholder={t.commentPlaceholder}
                {...register('comment')}
                style={{ fontSize: '16px' }}
              />
            </div>

            <div
              className="flex items-start gap-3 rounded-lg p-3"
              style={{
                background: '#111111',
                border: '1px solid #251916',
              }}
            >
              <Checkbox
                id="anonymous"
                checked={anonymous}
                onCheckedChange={(checked) =>
                  setValue('anonymous', checked === true, {
                    shouldDirty: true,
                  })
                }
                className="mt-0.5"
              />

              <div className="space-y-1">
                <Label
                  htmlFor="anonymous"
                  className="cursor-pointer"
                  style={{ color: '#F5EDE8' }}
                >
                  {t.anonymous}
                </Label>

                <p className="text-xs" style={{ color: '#888' }}>
                  {t.anonymousDescription}
                </p>
              </div>
            </div>

            {!anonymous && (
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label
                    htmlFor="customerName"
                    style={{ color: '#9A8880' }}
                  >
                    {t.name}
                  </Label>

                  <Input
                    id="customerName"
                    placeholder={t.namePlaceholder}
                    {...register('customerName')}
                    style={{ fontSize: '16px' }}
                  />
                </div>

                <div className="space-y-1.5">
                  <Label
                    htmlFor="phone"
                    style={{ color: '#9A8880' }}
                  >
                    {t.phone}
                  </Label>

                  <Input
                    id="phone"
                    type="tel"
                    placeholder="+880..."
                    {...register('phone')}
                    style={{ fontSize: '16px' }}
                  />
                </div>
              </div>
            )}

            <div className="space-y-1.5">
              <Label
                htmlFor="language"
                style={{ color: '#9A8880' }}
              >
                {t.language}
              </Label>

              <select
                id="language"
                {...register('language')}
                className="flex h-9 w-full rounded px-3 text-sm focus:outline-none"
                style={{
                  border: '1px solid #251916',
                  background: '#111111',
                  color: '#F5EDE8',
                  fontSize: '16px',
                }}
              >
                <option value="en">{t.english}</option>
                <option value="bn">{t.bengali}</option>
                <option value="banglish">{t.banglish}</option>
              </select>
            </div>

            {submitError && (
              <p
                className="text-sm rounded px-3 py-2"
                style={{
                  background: 'rgba(239,68,68,0.10)',
                  color: '#FCA5A5',
                  border: '1px solid #ef444422',
                }}
              >
                {submitError}
              </p>
            )}

            <Button
              type="submit"
              className="w-full h-11 font-medium"
              disabled={isSubmitting || rating === 0}
              style={{
                backgroundColor: brandColor,
                borderColor: brandColor,
                color: '#FFF7E6',
              }}
            >
              {isSubmitting ? t.submitting : t.submit}
            </Button>

            <p
              className="text-center text-xs"
              style={{ color: '#555' }}
            >
              {t.feedbackNotice}
            </p>
          </form>
        </div>

        <div className="flex items-center justify-center gap-2">
          <BrandMark
            logoUrl={tableInfo.logoUrl}
            primaryColor={brandColor}
            sizeClass="w-5 h-5"
            textClass="text-xs"
          />

          <span className="text-xs" style={{ color: '#555' }}>
            {t.poweredBy}
          </span>
        </div>
      </div>
    </div>
  );
}
