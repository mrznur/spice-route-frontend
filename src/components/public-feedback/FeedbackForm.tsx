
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
  foodRating?: number;
  foodComment?: string;
  serviceRating?: number;
  serviceComment?: string;
  ambienceRating?: number;
  ambienceComment?: string;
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
  food: string;
  service: string;
  ambience: string;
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
}

interface FeedbackFormProps {
  register: UseFormRegister<FeedbackFormValues>;
  setValue: UseFormSetValue<FeedbackFormValues>;
  errors: FieldErrors<FeedbackFormValues>;
  handleFormSubmit: (event: FormEvent<HTMLFormElement>) => void;
  rating: number;
  foodRating: number;
  serviceRating: number;
  ambienceRating: number;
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
  foodRating,
  serviceRating,
  ambienceRating,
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

  const categoryRating = (
    field: 'foodRating' | 'serviceRating' | 'ambienceRating',
    value: number,
  ) => (
    <StarRating
      value={value}
      onChange={(nextValue) =>
        setValue(field, nextValue, {
          shouldDirty: true,
          shouldValidate: true,
        })
      }
      labels={ratingLabels}
      selectRatingText={t.selectRating}
      rateStarsText={t.rateStars}
    />
  );

  return (
    <section className="rounded-2xl border border-[var(--ds-border)] bg-white p-5 shadow-sm sm:p-6">
      <div className="mb-6">
        <h2 className="text-lg font-semibold tracking-tight text-[var(--ds-text)]">
          {t.experience}
        </h2>
        <div
          className="mt-2 h-1 w-10 rounded-full"
          style={{ backgroundColor: brandColor || 'var(--ds-accent)' }}
        />
      </div>

      <form onSubmit={handleFormSubmit} className="space-y-6">
        <div className="space-y-2">
          <Label className="text-sm font-medium text-[var(--ds-text)]">
            {t.rating}
            <span className="ml-1 text-[var(--ds-red-text)]">*</span>
          </Label>

          <StarRating
            value={rating}
            onChange={(value) =>
              setValue('rating', value, {
                shouldValidate: true,
                shouldDirty: true,
              })
            }
            error={!!errors.rating}
            labels={ratingLabels}
            selectRatingText={t.selectRating}
            rateStarsText={t.rateStars}
          />
        </div>

        <div className="space-y-4 rounded-xl border border-[var(--ds-border)] p-4">
          <h3 className="text-sm font-semibold text-[var(--ds-text)]">
            {t.food}
          </h3>
          {categoryRating('foodRating', foodRating)}
          <Textarea
            id="foodComment"
            rows={2}
            placeholder={t.commentPlaceholder}
            {...register('foodComment')}
            className="resize-y rounded-xl border-[var(--ds-border-2)] bg-white text-[var(--ds-text)] placeholder:text-[var(--ds-text-3)] focus-visible:ring-[var(--ds-accent)]"
            style={{ fontSize: '16px' }}
          />
        </div>

        <div className="space-y-4 rounded-xl border border-[var(--ds-border)] p-4">
          <h3 className="text-sm font-semibold text-[var(--ds-text)]">
            {t.service}
          </h3>
          {categoryRating('serviceRating', serviceRating)}
          <Textarea
            id="serviceComment"
            rows={2}
            placeholder={t.commentPlaceholder}
            {...register('serviceComment')}
            className="resize-y rounded-xl border-[var(--ds-border-2)] bg-white text-[var(--ds-text)] placeholder:text-[var(--ds-text-3)] focus-visible:ring-[var(--ds-accent)]"
            style={{ fontSize: '16px' }}
          />
        </div>

        <div className="space-y-4 rounded-xl border border-[var(--ds-border)] p-4">
          <h3 className="text-sm font-semibold text-[var(--ds-text)]">
            {t.ambience}
          </h3>
          {categoryRating('ambienceRating', ambienceRating)}
          <Textarea
            id="ambienceComment"
            rows={2}
            placeholder={t.commentPlaceholder}
            {...register('ambienceComment')}
            className="resize-y rounded-xl border-[var(--ds-border-2)] bg-white text-[var(--ds-text)] placeholder:text-[var(--ds-text-3)] focus-visible:ring-[var(--ds-accent)]"
            style={{ fontSize: '16px' }}
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="comment" className="text-sm font-medium text-[var(--ds-text)]">
            {t.comments}
          </Label>
          <Textarea
            id="comment"
            rows={4}
            placeholder={t.commentPlaceholder}
            {...register('comment')}
            className="min-h-24 resize-y rounded-xl border-[var(--ds-border-2)] bg-white text-[var(--ds-text)] placeholder:text-[var(--ds-text-3)] focus-visible:ring-[var(--ds-accent)]"
            style={{ fontSize: '16px' }}
          />
        </div>

        <div className="flex items-start gap-3 rounded-xl border border-[var(--ds-border)] bg-[var(--ds-surface)] p-4">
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
          <div className="min-w-0 space-y-1">
            <Label
              htmlFor="anonymous"
              className="cursor-pointer text-sm font-medium text-[var(--ds-text)]"
            >
              {t.anonymous}
            </Label>
            <p className="text-xs leading-relaxed text-[var(--ds-text-2)]">
              {t.anonymousDescription}
            </p>
          </div>
        </div>

        {!anonymous && (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="customerName" className="text-sm font-medium text-[var(--ds-text)]">
                {t.name}
              </Label>
              <Input
                id="customerName"
                placeholder={t.namePlaceholder}
                {...register('customerName')}
                className="h-11 rounded-xl border-[var(--ds-border-2)] bg-white text-[var(--ds-text)] placeholder:text-[var(--ds-text-3)] focus-visible:ring-[var(--ds-accent)]"
                style={{ fontSize: '16px' }}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="phone" className="text-sm font-medium text-[var(--ds-text)]">
                {t.phone}
              </Label>
              <Input
                id="phone"
                type="tel"
                placeholder="+880..."
                {...register('phone')}
                className="h-11 rounded-xl border-[var(--ds-border-2)] bg-white text-[var(--ds-text)] placeholder:text-[var(--ds-text-3)] focus-visible:ring-[var(--ds-accent)]"
                style={{ fontSize: '16px' }}
              />
            </div>
          </div>
        )}

        <div className="space-y-2">
          <Label htmlFor="language" className="text-sm font-medium text-[var(--ds-text)]">
            {t.language}
          </Label>
          <select
            id="language"
            {...register('language')}
            className="h-11 w-full rounded-xl border border-[var(--ds-border-2)] bg-white px-3 text-[var(--ds-text)] transition-colors focus:border-[var(--ds-accent)] focus:outline-none focus:ring-2 focus:ring-[rgba(83,165,72,0.12)]"
            style={{ fontSize: '16px' }}
          >
            <option value="en">{t.english}</option>
            <option value="bn">{t.bengali}</option>
            <option value="banglish">{t.banglish}</option>
          </select>
        </div>

        {submitError && (
          <p
            role="alert"
            className="rounded-xl border border-[var(--ds-red)]/20 bg-[var(--ds-red-muted)] px-4 py-3 text-sm text-[var(--ds-red-text)]"
          >
            {submitError}
          </p>
        )}

        <Button
          type="submit"
          className="h-12 w-full rounded-xl font-semibold shadow-sm transition-all hover:brightness-95 disabled:cursor-not-allowed disabled:opacity-60"
          style={{
            backgroundColor: brandColor || 'var(--ds-accent)',
            color: '#FFFFFF',
          }}
          disabled={isSubmitting || rating === 0}
        >
          {isSubmitting ? t.submitting : t.submit}
        </Button>

        <p className="text-center text-xs leading-relaxed text-[var(--ds-text-3)]">
          {t.feedbackNotice}
        </p>
      </form>
    </section>
  );
}
