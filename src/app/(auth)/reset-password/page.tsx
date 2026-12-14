'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { toast } from 'sonner';
import { ArrowRight, Lock, Loader2, CheckCircle, AlertCircle, Eye, EyeOff } from 'lucide-react';
import { AxiosError } from 'axios';
import api from '@/lib/api';
import type { ApiError } from '@/types';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

const schema = z.object({
  password: z
    .string()
    .min(8, 'Password must be at least 8 characters')
    .max(72, 'Password must be at most 72 characters')
    .regex(/^[\x20-\x7E]+$/, 'Password must contain printable ASCII characters only'),
  confirmPassword: z.string().min(1, 'Please confirm your password'),
}).refine((data) => data.password === data.confirmPassword, {
  message: 'Passwords do not match',
  path: ['confirmPassword'],
});

type ResetState = 'loading' | 'ready' | 'success' | 'expired' | 'invalid' | 'error' | 'missing';

export default function ResetPasswordPage() {
  const searchParams = useSearchParams();
  const token = searchParams.get('token');

  const [state, setState] = useState<ResetState>('loading');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
    watch,
    setError,
    clearErrors,
  } = useForm<{
    password: string;
    confirmPassword: string;
  }>({
    resolver: zodResolver(schema),
    mode: 'onChange',
  });

  watch('password');
  watch('confirmPassword');

  useEffect(() => {
    if (!token) {
      setState('missing');
      return;
    }
    setState('ready');
  }, [token]);

  async function onSubmit(values: { password: string; confirmPassword: string }) {
    setIsSubmitting(true);
    clearErrors();

    try {
      await api.post('/api/auth/reset-password', {
        token: token!,
        newPassword: values.password,
      });
      toast.success('Password has been reset successfully!');
      setState('success');
    } catch (err) {
      const axiosErr = err as AxiosError<ApiError>;
      const status = axiosErr.response?.status;
      const errorMsg = axiosErr.response?.data?.error;

      if (status === 400) {
        if (errorMsg?.includes('expired') || errorMsg?.includes('Expired')) {
          setError('confirmPassword', { message: 'This reset link has expired. Please request a new one.' });
          setState('expired');
        } else if (errorMsg?.includes('Invalid') || errorMsg?.includes('invalid')) {
          setError('confirmPassword', { message: 'This reset link is invalid or has already been used.' });
          setState('invalid');
        } else {
          setError('confirmPassword', { message: errorMsg || 'Failed to reset password. Please try again.' });
          setState('error');
        }
      } else if (status === 429) {
        setError('confirmPassword', { message: 'Too many requests. Please wait before trying again.' });
        setState('error');
      } else {
        setError('confirmPassword', { message: 'An unexpected error occurred. Please try again.' });
        setState('error');
      }
    } finally {
      setIsSubmitting(false);
    }
  }

  function renderState() {
    switch (state) {
      case 'loading':
        return (
          <div className="flex flex-col items-center gap-4" style={{ color: 'var(--ds-text)' }}>
            <Loader2 className="h-12 w-12 animate-spin" style={{ color: 'var(--ds-accent)' }} />
            <p className="text-center text-base">Validating reset link…</p>
            <p className="text-sm text-center" style={{ color: 'var(--ds-text-3)' }}>
              Please wait while we verify your reset link.
            </p>
          </div>
        );

      case 'missing':
        return (
          <div className="flex flex-col items-center gap-5 text-center" style={{ color: 'var(--ds-text)' }}>
            <div
              className="w-16 h-16 rounded-full flex items-center justify-center mx-auto"
              style={{
                background: 'var(--ds-red-muted)',
                border: '1px solid var(--ds-red)',
              }}
            >
              <AlertCircle className="h-8 w-8" style={{ color: 'var(--ds-red)' }} />
            </div>
            <div>
              <h2 className="text-2xl font-bold">Missing reset token</h2>
              <p className="mt-2" style={{ color: 'var(--ds-text-2)' }}>
                This reset link is missing the required token. Please request a new password reset link.
              </p>
            </div>
            <Link
              href="/forgot-password"
              className="inline-flex items-center gap-2 mt-2"
              style={{ color: 'var(--ds-accent-text)' }}
            >
              <Button
                className="h-11"
                style={{ background: 'var(--ds-accent)', color: '#fff' }}
              >
                Request new reset link
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
          </div>
        );

      case 'ready':
        return (
          <form
            onSubmit={handleSubmit(onSubmit)}
            className="space-y-4"
            noValidate
          >
            <div className="space-y-1.5">
              <Label htmlFor="password">New password</Label>
              <div className="relative">
                <Input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  placeholder="Enter new password"
                  autoComplete="new-password"
                  {...register('password')}
                  aria-invalid={!!errors.password}
                  className={`h-11 pr-11 ${errors.password ? 'border-[var(--ds-red)]' : ''}`}
                  disabled={isSubmitting}
                />
                <button
                  type="button"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  aria-pressed={showPassword}
                  onClick={() => setShowPassword((p) => !p)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 transition-opacity hover:opacity-80"
                  style={{ color: 'var(--ds-text-3)' }}
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
                {errors.password && (
                  <p className="text-xs" style={{ color: 'var(--ds-red-text)' }}>
                    {errors.password.message}
                  </p>
                )}
              </div>
              <p className="text-xs" style={{ color: 'var(--ds-text-3)' }}>
                Must be 8-72 characters, printable ASCII only.
              </p>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="confirmPassword">Confirm new password</Label>
              <div className="relative">
                <Input
                  id="confirmPassword"
                  type={showPassword ? 'text' : 'password'}
                  placeholder="Confirm new password"
                  autoComplete="new-password"
                  {...register('confirmPassword')}
                  aria-invalid={!!errors.confirmPassword}
                  className={`h-11 pr-11 ${errors.confirmPassword ? 'border-[var(--ds-red)]' : ''}`}
                  disabled={isSubmitting}
                />
                <Lock
                  className="absolute right-3 top-1/2 -translate-y-1/2 transition-opacity hover:opacity-80"
                  style={{ color: 'var(--ds-text-3)' }}
                  aria-hidden="true"
                />
                {errors.confirmPassword && (
                  <p className="text-xs" style={{ color: 'var(--ds-red-text)' }}>
                    {errors.confirmPassword.message}
                  </p>
                )}
              </div>
            </div>

            <Button
              type="submit"
              disabled={isSubmitting}
              className="w-full h-11 font-semibold text-sm mt-2"
              style={{ background: 'var(--ds-accent)', color: '#fff' }}
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Resetting…
                </>
              ) : (
                <>
                  Reset password
                  <ArrowRight className="h-4 w-4" />
                </>
              )}
            </Button>
          </form>
        );

      case 'success':
        return (
          <div className="flex flex-col items-center gap-5 text-center" style={{ color: 'var(--ds-text)' }}>
            <div
              className="w-16 h-16 rounded-full flex items-center justify-center mx-auto"
              style={{
                background: 'var(--ds-green-muted)',
                border: '1px solid var(--ds-green)',
              }}
            >
              <CheckCircle className="h-8 w-8" style={{ color: 'var(--ds-green)' }} />
            </div>
            <div>
              <h2 className="text-2xl font-bold">Password reset!</h2>
              <p className="mt-2" style={{ color: 'var(--ds-text-2)' }}>
                Your password has been updated. You can now sign in with your new password.
              </p>
            </div>
            <Link
              href="/login"
              className="inline-flex items-center gap-2 mt-2"
              style={{ color: 'var(--ds-accent-text)' }}
            >
              <Button
                className="h-11"
                style={{ background: 'var(--ds-accent)', color: '#fff' }}
              >
                Sign in to dashboard
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
          </div>
        );

      case 'expired':
        return (
          <div className="flex flex-col items-center gap-5 text-center" style={{ color: 'var(--ds-text)' }}>
            <div
              className="w-16 h-16 rounded-full flex items-center justify-center mx-auto"
              style={{
                background: 'var(--ds-orange-muted)',
                border: '1px solid var(--ds-orange)',
              }}
            >
              <AlertCircle className="h-8 w-8" style={{ color: 'var(--ds-orange)' }} />
            </div>
            <div>
              <h2 className="text-2xl font-bold">Reset link expired</h2>
              <p className="mt-2" style={{ color: 'var(--ds-text-2)' }}>
                This password reset link has expired. Reset links are valid for 30 minutes.
              </p>
            </div>
            <Link
              href="/forgot-password"
              className="inline-flex items-center gap-2 mt-2"
              style={{ color: 'var(--ds-accent-text)' }}
            >
              <Button
                className="h-11"
                style={{ background: 'var(--ds-accent)', color: '#fff' }}
              >
                Request new reset link
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
          </div>
        );

      case 'invalid':
        return (
          <div className="flex flex-col items-center gap-5 text-center" style={{ color: 'var(--ds-text)' }}>
            <div
              className="w-16 h-16 rounded-full flex items-center justify-center mx-auto"
              style={{
                background: 'var(--ds-red-muted)',
                border: '1px solid var(--ds-red)',
              }}
            >
              <AlertCircle className="h-8 w-8" style={{ color: 'var(--ds-red)' }} />
            </div>
            <div>
              <h2 className="text-2xl font-bold">Invalid reset link</h2>
              <p className="mt-2" style={{ color: 'var(--ds-text-2)' }}>
                This password reset link is not valid or has already been used.
              </p>
            </div>
            <Link
              href="/forgot-password"
              className="inline-flex items-center gap-2 mt-2"
              style={{ color: 'var(--ds-accent-text)' }}
            >
              <Button
                className="h-11"
                style={{ background: 'var(--ds-accent)', color: '#fff' }}
              >
                Request new reset link
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
          </div>
        );

      case 'error':
      default:
        return (
          <div className="flex flex-col items-center gap-5 text-center" style={{ color: 'var(--ds-text)' }}>
            <div
              className="w-16 h-16 rounded-full flex items-center justify-center mx-auto"
              style={{
                background: 'var(--ds-red-muted)',
                border: '1px solid var(--ds-red)',
              }}
            >
              <AlertCircle className="h-8 w-8" style={{ color: 'var(--ds-red)' }} />
            </div>
            <div>
              <h2 className="text-2xl font-bold">Something went wrong</h2>
              <p className="mt-2" style={{ color: 'var(--ds-text-2)' }}>
                We couldn&apos;t reset your password. Please try again or request a new link.
              </p>
            </div>
            <Link
              href="/forgot-password"
              className="inline-flex items-center gap-2 mt-2"
              style={{ color: 'var(--ds-accent-text)' }}
            >
              <Button
                className="h-11"
                style={{ background: 'var(--ds-accent)', color: '#fff' }}
              >
                Request new reset link
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
          </div>
        );
    }
  }

  return (
    <main className="min-h-screen flex" style={{ background: 'var(--ds-bg)' }}>
      <aside
        className="hidden lg:flex lg:w-[46%] xl:w-5/12 flex-col justify-between relative overflow-hidden p-12 xl:p-16"
        style={{
          background: 'var(--ds-sidebar)',
          borderRight: '1px solid var(--ds-border)',
        }}
      >
        <div
          className="absolute -top-40 -left-40 w-[480px] h-[480px] rounded-full pointer-events-none"
          style={{
            background:
              'radial-gradient(circle, rgba(122,14,34,0.18), transparent 70%)',
          }}
        />

        <div
          className="absolute bottom-[-180px] right-[-160px] w-[500px] h-[500px] rounded-full pointer-events-none"
          style={{
            background:
              'radial-gradient(circle, rgba(245,124,0,0.07), transparent 70%)',
          }}
        />

        <Link
          href="/"
          aria-label="Spice Route home"
          className="logo-link relative z-10 inline-flex w-fit"
        >
          <Image
            src="/spice-route-logo.webp"
            alt="Spice Route"
            width={150}
            height={76}
            priority
            className="object-contain"
            style={{ opacity: 0.95 }}
          />
        </Link>

        <div className="relative z-10 max-w-lg py-10">
          <Link
            href="/"
            className="inline-flex items-center gap-1 text-sm font-medium transition-colors mb-6"
            style={{ color: 'var(--ds-accent-text)' }}
          >
            <span className="text-xs">←</span> Back to Home
          </Link>
          <p
            className="text-[11px] font-semibold tracking-widest uppercase mb-6"
            style={{ color: 'var(--ds-accent-text)' }}
          >
            Reset your password
          </p>

          <h1
            className="text-4xl xl:text-5xl font-bold leading-[1.15] tracking-tight"
            style={{ color: 'var(--ds-text)' }}
          >
            Set a new
            <br />
            password
            <br />
            <span style={{ color: 'var(--ds-accent-text)' }}>
              for your account.
            </span>
          </h1>

          <p
            className="mt-5 text-sm xl:text-base leading-relaxed"
            style={{ color: 'var(--ds-text-2)', maxWidth: '22rem' }}
          >
            Your new password must be different from previous passwords.
            Make it strong and memorable.
          </p>
        </div>

        <div
          className="relative z-10 flex items-center justify-between text-xs"
          style={{ color: 'var(--ds-text-3)' }}
        >
          <span>© {new Date().getFullYear()} Spice Route</span>
          <span>Built for better dining experiences.</span>
        </div>
      </aside>

      <section
        className="flex flex-1 flex-col justify-center items-center px-6 py-10 sm:px-10 relative"
        style={{ background: 'var(--ds-bg)' }}
      >
        <div
          className="lg:hidden absolute top-0 left-0 right-0 h-72 pointer-events-none"
          style={{
            background:
              'radial-gradient(ellipse at top, rgba(122,14,34,0.1), transparent 70%)',
          }}
        />

          <div className="relative z-10 w-full max-w-[400px]">
          <Link
            href="/"
            className="logo-link lg:hidden flex items-center justify-center mb-10"
          >
            <Image
              src="/spice-route-logo.webp"
              alt="Spice Route"
              width={130}
              height={66}
              priority
              className="object-contain"
            />
          </Link>

            <div className="lg:hidden mb-4">
              <Link
                href="/"
                className="flex items-center gap-1 text-sm font-medium transition-colors justify-center"
                style={{ color: 'var(--ds-accent-text)' }}
              >
                <span className="text-xs">←</span> Back to Home
              </Link>
            </div>

            <div className="mb-8">
            <h2
              className="text-2xl sm:text-[28px] font-bold tracking-tight"
              style={{ color: 'var(--ds-text)' }}
            >
              Reset your password
            </h2>

            <p className="text-sm mt-2" style={{ color: 'var(--ds-text-2)' }}>
              Enter your new password below. It must be 8-72 characters.
            </p>
          </div>

          {renderState()}

          <div
            className="mt-7 pt-6 text-center"
            style={{ borderTop: '1px solid var(--ds-border)' }}
          >
            <p className="text-sm" style={{ color: 'var(--ds-text-3)' }}>
              Remember your password?{' '}
              <Link
                href="/login"
                className="font-semibold hover:underline"
                style={{ color: 'var(--ds-accent-text)' }}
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