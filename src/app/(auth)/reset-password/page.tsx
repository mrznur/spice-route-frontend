
'use client';

import { Suspense, useEffect, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { toast } from 'sonner';
import {
  ArrowRight,
  Loader2,
  CheckCircle,
  AlertCircle,
  Eye,
  EyeOff,
  Lock,
} from 'lucide-react';
import { AxiosError } from 'axios';

import api from '@/lib/api';
import type { ApiError } from '@/types';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

const RESTAURANT_IMAGE =
  'https://images.openai.com/static-rsc-4/F9CjWLWal2fdAJpgfEqww1BKsrNxTP4OvfWY8_tNFAi6Mz7dldHkcHKvncjpQugIrPU4_9PIrpTlPU6YbCHhwSqcpQc8rbR1CTfeqneRU06JPKRiL7h8Zm9YT7dyAADwTIWq3rQy_8yEcpEGHdobw0M37v-SItUsC7a7gpYWWEc?purpose=inline';

const schema = z
  .object({
    password: z
      .string()
      .min(8, 'Password must be at least 8 characters')
      .max(72, 'Password must be at most 72 characters')
      .regex(
        /^[\x20-\x7E]+$/,
        'Password must contain printable ASCII characters only'
      ),
    confirmPassword: z.string().min(1, 'Please confirm your password'),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  });

type FormValues = z.infer<typeof schema>;

type ResetState =
  | 'loading'
  | 'ready'
  | 'success'
  | 'expired'
  | 'invalid'
  | 'error'
  | 'missing';

const primaryButtonClass =
  'h-11 w-full bg-[#53A548] text-white font-semibold hover:bg-[#438A3B] focus-visible:ring-2 focus-visible:ring-[#53A548]/30 disabled:opacity-60';

function ResetPasswordContent() {
  const searchParams = useSearchParams();
  const [tokenInput, setTokenInput] = useState(searchParams.get('token') ?? '');
  const token = tokenInput.trim();

  const [state, setState] = useState<ResetState>('loading');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
    setError,
    clearErrors,
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    mode: 'onChange',
  });

  useEffect(() => {
    setState('ready');
  }, []);

  async function onSubmit(values: FormValues) {
    if (!token) {
      setState('missing');
      return;
    }

    setIsSubmitting(true);
    clearErrors();

    try {
      await api.post('/api/auth/reset-password', {
        token,
        newPassword: values.password,
      });

      toast.success('Password has been reset successfully!');
      setState('success');
    } catch (err) {
      const axiosErr = err as AxiosError<ApiError>;
      const status = axiosErr.response?.status;
      const errorMsg = axiosErr.response?.data?.error;

      if (status === 400) {
        if (
          errorMsg?.includes('expired') ||
          errorMsg?.includes('Expired')
        ) {
          setError('confirmPassword', {
            message:
              'This reset link has expired. Please request a new one.',
          });
          setState('expired');
        } else if (
          errorMsg?.includes('Invalid') ||
          errorMsg?.includes('invalid')
        ) {
          setError('confirmPassword', {
            message:
              'This reset link is invalid or has already been used.',
          });
          setState('invalid');
        } else {
          setError('confirmPassword', {
            message:
              errorMsg || 'Failed to reset password. Please try again.',
          });
          setState('error');
        }
      } else if (status === 429) {
        setError('confirmPassword', {
          message: 'Too many requests. Please wait before trying again.',
        });
        setState('error');
      } else {
        setError('confirmPassword', {
          message: 'An unexpected error occurred. Please try again.',
        });
        setState('error');
      }
    } finally {
      setIsSubmitting(false);
    }
  }

  function StateIcon({
    type,
  }: {
    type: 'success' | 'error' | 'warning';
  }) {
    const styles = {
      success: {
        background: '#EFF8ED',
        border: '#D5EBD0',
        color: '#438A3B',
      },
      error: {
        background: '#FEF2F2',
        border: '#FECACA',
        color: '#DC2626',
      },
      warning: {
        background: '#FFF7ED',
        border: '#FED7AA',
        color: '#C2410C',
      },
    };

    const style = styles[type];

    return (
      <div
        className="flex h-16 w-16 items-center justify-center rounded-full border"
        style={{
          background: style.background,
          borderColor: style.border,
        }}
      >
        {type === 'success' ? (
          <CheckCircle className="h-8 w-8" style={{ color: style.color }} />
        ) : (
          <AlertCircle className="h-8 w-8" style={{ color: style.color }} />
        )}
      </div>
    );
  }

  function StateAction({
    href,
    children,
  }: {
    href: string;
    children: React.ReactNode;
  }) {
    return (
      <Link
        href={href}
        className="inline-flex h-11 items-center justify-center gap-2 rounded-md bg-[#53A548] px-5 text-sm font-semibold text-white transition-colors hover:bg-[#438A3B] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#53A548]/30"
      >
        {children}
      </Link>
    );
  }

  function renderState() {
    switch (state) {
      case 'loading':
        return (
          <div className="flex flex-col items-center gap-4 py-8 text-center">
            <Loader2 className="h-10 w-10 animate-spin text-[#53A548]" />
            <div>
              <h3 className="text-lg font-semibold text-[#1F2937]">
                Validating reset link
              </h3>
              <p className="mt-2 text-sm text-[#6B7280]">
                Please wait while we verify your reset link.
              </p>
            </div>
          </div>
        );

      case 'missing':
        return (
          <div className="flex flex-col items-center gap-5 py-4 text-center">
            <StateIcon type="error" />

            <div>
              <h3 className="text-xl font-bold text-[#1F2937]">
                Missing reset token
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#6B7280]">
                This reset link is missing the required token. Please request
                a new password reset link.
              </p>
            </div>

            <StateAction href="/forgot-password">
              Request new reset link
              <ArrowRight className="h-4 w-4" />
            </StateAction>
          </div>
        );

      case 'ready':
        return (
          <form
            onSubmit={handleSubmit(onSubmit)}
            className="space-y-5"
            noValidate
          >
            <div className="space-y-2">
              <Label htmlFor="reset-code" className="text-sm font-medium text-[#171717]">
                Reset code from your email
              </Label>
              <Input
                id="reset-code"
                value={tokenInput}
                onChange={(event) => setTokenInput(event.target.value)}
                autoComplete="one-time-code"
                placeholder="Paste your one-time reset code"
                disabled={isSubmitting}
                required
                className="h-11 border-[#D1D5DB] bg-white text-[#171717]"
              />
              <p className="text-xs text-[#666666]">The code is not included in the email link. Copy it from the email and paste it here.</p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="password" className="text-sm font-medium text-[#374151]">
                New password
              </Label>

              <div className="relative">
                <Input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  placeholder="Enter new password"
                  autoComplete="new-password"
                  disabled={isSubmitting}
                  aria-invalid={!!errors.password}
                  aria-describedby={
                    errors.password ? 'password-error' : 'password-hint'
                  }
                  className={`h-11 bg-white pr-11 text-[#1F2937] placeholder:text-[#9CA3AF] ${
                    errors.password
                      ? 'border-red-400 focus-visible:ring-red-200'
                      : 'border-[#D1D5DB] focus-visible:border-[#53A548] focus-visible:ring-[#53A548]/20'
                  }`}
                  {...register('password')}
                />

                <button
                  type="button"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  aria-pressed={showPassword}
                  onClick={() => setShowPassword((previous) => !previous)}
                  disabled={isSubmitting}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#9CA3AF] transition-colors hover:text-[#374151]"
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              </div>

              {errors.password && (
                <p id="password-error" className="text-xs text-red-600">
                  {errors.password.message}
                </p>
              )}

              {!errors.password && (
                <p id="password-hint" className="text-xs text-[#9CA3AF]">
                  Must be 8–72 characters, using printable ASCII characters.
                </p>
              )}
            </div>

            <div className="space-y-2">
              <Label
                htmlFor="confirmPassword"
                className="text-sm font-medium text-[#374151]"
              >
                Confirm new password
              </Label>

              <div className="relative">
                <Input
                  id="confirmPassword"
                  type={showPassword ? 'text' : 'password'}
                  placeholder="Confirm new password"
                  autoComplete="new-password"
                  disabled={isSubmitting}
                  aria-invalid={!!errors.confirmPassword}
                  aria-describedby={
                    errors.confirmPassword ? 'confirmPassword-error' : undefined
                  }
                  className={`h-11 bg-white pr-11 text-[#1F2937] placeholder:text-[#9CA3AF] ${
                    errors.confirmPassword
                      ? 'border-red-400 focus-visible:ring-red-200'
                      : 'border-[#D1D5DB] focus-visible:border-[#53A548] focus-visible:ring-[#53A548]/20'
                  }`}
                  {...register('confirmPassword')}
                />

                <Lock
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#9CA3AF]"
                  size={16}
                  aria-hidden="true"
                />
              </div>

              {errors.confirmPassword && (
                <p id="confirmPassword-error" className="text-xs text-red-600">
                  {errors.confirmPassword.message}
                </p>
              )}
            </div>

            <Button
              type="submit"
              disabled={isSubmitting}
              className={primaryButtonClass}
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Resetting...
                </>
              ) : (
                <>
                  Reset password
                  <ArrowRight className="ml-2 h-4 w-4" />
                </>
              )}
            </Button>
          </form>
        );

      case 'success':
        return (
          <div className="flex flex-col items-center gap-5 py-4 text-center">
            <StateIcon type="success" />

            <div>
              <h3 className="text-xl font-bold text-[#1F2937]">
                Password reset!
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#6B7280]">
                Your password has been updated. You can now sign in with your
                new password.
              </p>
            </div>

            <StateAction href="/login">
              Sign in to dashboard
              <ArrowRight className="h-4 w-4" />
            </StateAction>
          </div>
        );

      case 'expired':
        return (
          <div className="flex flex-col items-center gap-5 py-4 text-center">
            <StateIcon type="warning" />

            <div>
              <h3 className="text-xl font-bold text-[#1F2937]">
                Reset link expired
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#6B7280]">
                This password reset link has expired. Reset links are valid
                for 30 minutes.
              </p>
            </div>

            <StateAction href="/forgot-password">
              Request new reset link
              <ArrowRight className="h-4 w-4" />
            </StateAction>
          </div>
        );

      case 'invalid':
        return (
          <div className="flex flex-col items-center gap-5 py-4 text-center">
            <StateIcon type="error" />

            <div>
              <h3 className="text-xl font-bold text-[#1F2937]">
                Invalid reset link
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#6B7280]">
                This password reset link is not valid or has already been used.
              </p>
            </div>

            <StateAction href="/forgot-password">
              Request new reset link
              <ArrowRight className="h-4 w-4" />
            </StateAction>
          </div>
        );

      case 'error':
      default:
        return (
          <div className="flex flex-col items-center gap-5 py-4 text-center">
            <StateIcon type="error" />

            <div>
              <h3 className="text-xl font-bold text-[#1F2937]">
                Something went wrong
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#6B7280]">
                We couldn&apos;t reset your password. Please try again or
                request a new reset link.
              </p>
            </div>

            <StateAction href="/forgot-password">
              Request new reset link
              <ArrowRight className="h-4 w-4" />
            </StateAction>
          </div>
        );
    }
  }

  return (
    <main className="flex min-h-screen bg-white">
      {/* Left branding panel */}
      <aside className="relative hidden overflow-hidden lg:flex lg:w-[47%] lg:flex-col lg:justify-between xl:w-5/12">
        <Image
          src={RESTAURANT_IMAGE}
          alt="Restaurant dining experience"
          fill
          priority
          sizes="(max-width: 1280px) 47vw, 41.67vw"
          className="object-cover"
        />

        <div className="absolute inset-0 bg-white/85" />
        <div className="absolute inset-0 bg-gradient-to-br from-[#EAF4E8]/50 via-white/20 to-white/70" />

        <div className="relative z-10 p-12 xl:p-16">
          <Link href="/" aria-label="Spice Route home" className="inline-flex">
            <Image
              src="/spice-route-logo.webp"
              alt="Spice Route"
              width={150}
              height={76}
              priority
              className="h-auto w-[150px] object-contain"
            />
          </Link>
        </div>

        <div className="relative z-10 max-w-xl px-12 pb-16 xl:px-16">
          <Link
            href="/"
            className="mb-8 inline-flex items-center gap-2 rounded-lg border border-[#D1D5DB] bg-white/80 px-4 py-2.5 text-sm font-medium text-[#374151] transition-colors hover:border-[#53A548] hover:bg-white hover:text-[#438A3B] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#53A548]/30"
          >
            <span aria-hidden="true">←</span>
            Back to Home
          </Link>

          <p className="mb-5 text-xs font-semibold uppercase tracking-[0.18em] text-[#438A3B]">
            Account security
          </p>

          <h1 className="text-4xl font-bold leading-[1.15] tracking-tight text-[#1F2937] xl:text-5xl">
            A fresh start
            <br />
            begins with
            <br />
            <span className="text-[#438A3B]">a secure password.</span>
          </h1>

          <p className="mt-6 max-w-md text-base leading-relaxed text-[#6B7280]">
            Choose a strong password to protect your SpiceRoute account and
            get back to managing your restaurant.
          </p>
        </div>

        <div className="relative z-10 flex items-center justify-between px-12 pb-8 text-xs text-[#9CA3AF] xl:px-16">
          <span>© {new Date().getFullYear()} Spice Route</span>
          <span>Built for better dining experiences.</span>
        </div>
      </aside>

      {/* Right form panel */}
      <section className="relative flex min-h-screen flex-1 flex-col items-center justify-center bg-white px-5 py-10 sm:px-10 lg:px-12">
        <div className="absolute inset-x-0 top-0 h-64 bg-gradient-to-b from-[#F7FBF6] to-transparent lg:hidden" />

        <div className="relative z-10 w-full max-w-[420px]">
          {/* Mobile logo */}
          <Link
            href="/"
            aria-label="Spice Route home"
            className="mb-10 flex justify-center lg:hidden"
          >
            <Image
              src="/spice-route-logo.webp"
              alt="Spice Route"
              width={130}
              height={66}
              priority
              className="h-auto w-[130px] object-contain"
            />
          </Link>

          <div className="mb-8">
            <h2 className="text-2xl font-bold tracking-tight text-[#1F2937] sm:text-[28px]">
              Reset your password
            </h2>

            <p className="mt-2 text-sm leading-relaxed text-[#6B7280]">
              Enter your new password below. It must be 8–72 characters.
            </p>
          </div>

          {renderState()}

          <div className="mt-8 border-t border-[#E5E7EB] pt-6 text-center">
            <p className="text-sm text-[#6B7280]">
              Remember your password?{' '}
              <Link
                href="/login"
                className="font-semibold text-[#438A3B] transition-colors hover:text-[#326D2C] hover:underline"
              >
                Sign in
              </Link>
            </p>
          </div>
        </div>
      </section>
    </main>
  );
}

export default function ResetPasswordPage() {
  return (
    <Suspense
      fallback={
        <main className="flex min-h-screen items-center justify-center bg-white">
          <div className="flex flex-col items-center gap-4">
            <Loader2 className="h-9 w-9 animate-spin text-[#53A548]" />
            <p className="text-sm text-[#6B7280]">Loading...</p>
          </div>
        </main>
      }
    >
      <ResetPasswordContent />
    </Suspense>
  );
}
