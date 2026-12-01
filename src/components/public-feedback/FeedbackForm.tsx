
import type { FormEvent } from 'react';
import type {
  FieldErrors,
  UseFormRegister,
  UseFormSetValue,
} from 'react-hook-form';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Checkbox } from '@/components/ui/checkbox';
import StarRating from './StarRating';

export interface FeedbackFormValues {
  rating: number;
  comment?: string;
  customerName?: string;
  phone?: string;
  language: 'en' | 'bn' | 'banglish';
  anonymous: boolean;
}

interface FeedbackFormTexts {
  experience: string;
  rating: string;
  poor: string;
  fair: string;
  good: string;
  veryGood: string;
  excellent: string;
  selectRating: string;
  comments: string;
  commentPlaceholder: string;
  anonymous: string;
  anonymousDescription: string;
  name: string;
  namePlaceholder: string;
  phone: string;
  language: string;
  english: string;
  bengali: string;
  banglish: string;
  submit: string;
  submitting: string;
  feedbackNotice: string;
  submitError: string;
  rateStars: string;
};

interface FeedbackFormProps {
  register: UseFormRegister<FeedbackFormValues>;
  setValue: UseFormSetValue<FeedbackFormValues>;
  errors: FieldErrors<FeedbackFormValues>;
  handleFormSubmit: (event: FormEvent<HTMLFormElement>) => void;
  rating: number;
  anonymous: boolean;
  isSubmitting: boolean;
  submitError: string | null;
  brandColor: string;
  texts: FeedbackFormTexts;
}

export default function FeedbackForm({
  register,
  setValue,
  errors,
  handleFormSubmit,
  rating,
  anonymous,
  isSubmitting,
  submitError,
  brandColor,
  texts: t,
}: FeedbackFormProps) {
  const ratingLabels = [
    '',
    t.poor,
    t.fair,
    t.good,
    t.veryGood,
    t.excellent,
  ];

  return (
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

      <form onSubmit={handleFormSubmit} className="space-y-5">
        <div className="space-y-1.5">
          <Label style={{ color: '#9A8880' }}>
            {t.rating}{' '}
            <span style={{ color: '#FCA5A5' }}>*</span>
          </Label>

          <StarRating
            value={rating}
            onChange={(value) =>
              setValue('rating', value, {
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
          style={{
            backgroundColor: brandColor,
            color: '#FFFFFF',
          }}
          disabled={isSubmitting || rating === 0}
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
  );
}
