'use client';

import { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { ArrowRight, Mail, Loader2, CheckCircle } from 'lucide-react';
import { AxiosError } from 'axios';
import { toast } from 'sonner';
import api from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

const schema = z.object({
  email: z.string().email('Enter a valid email address'),
});

type FormData = z.infer<typeof schema>;

export default function ForgotPasswordPage() {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FormData>({
    resolver: zodResolver(schema),
  });

  async function onSubmit(values: FormData) {
    setIsSubmitting(true);

    try {
      await api.post('/api/auth/forgot-password', { email: values.email.trim() });
      setIsSubmitted(true);
    } catch (err) {
      const axiosErr = err as AxiosError<{ error: string }>;
      const status = axiosErr.response?.status;

      if (status === 429) {
        toast.error('Too many requests. Please wait before trying again.');
      } else if (status && status >= 500) {
        toast.error('Server error. Please try again later.');
      } else if (!axiosErr.response) {
        toast.error('Network error. Please check your connection and try again.');
      }
    } finally {
      setIsSubmitting(false);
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
          className="logo-link relative z-10 inline-flex w-fit mb-8"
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
            Forgot your
            <br />
            password?
            <br />
            <span style={{ color: 'var(--ds-accent-text)' }}>
              No problem.
            </span>
          </h1>
          <div className="flex items-center gap-2 mt-3">
            <Link
              href="/"
              className="flex items-center gap-1 text-sm font-medium transition-colors"
              style={{ color: 'var(--ds-accent-text)' }}
            >
              <span className="text-xs">←</span> Back to Home
            </Link>
          </div>
          <p
            className="mt-5 text-sm xl:text-base leading-relaxed"
            style={{ color: 'var(--ds-text-2)', maxWidth: '22rem' }}
          >
            Enter your email address and we&apos;ll send you a link to reset your password.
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

          <div className="mb-8">
            <div className="lg:hidden mb-4">
              <Link
                href="/"
                className="flex items-center gap-1 text-sm font-medium transition-colors justify-center"
                style={{ color: 'var(--ds-accent-text)' }}
              >
                <span className="text-xs">←</span> Back to Home
              </Link>
            </div>
            <h2
              className="text-2xl sm:text-[28px] font-bold tracking-tight"
              style={{ color: 'var(--ds-text)' }}
            >
              Reset your password
            </h2>

            <p className="text-sm mt-2" style={{ color: 'var(--ds-text-2)' }}>
              Enter your email address and we&apos;ll send you a link to reset your password.
            </p>
          </div>

          {!isSubmitted ? (
            <form
              onSubmit={handleSubmit(onSubmit)}
              className="space-y-4"
              noValidate
            >
              <div className="space-y-1.5">
                <Label htmlFor="email">Email address</Label>
                <div className="relative">
                  <Input
                    id="email"
                    type="email"
                    placeholder="you@restaurant.com"
                    autoComplete="email"
                    {...register('email')}
                    aria-invalid={!!errors.email}
                    className={`h-11 ${errors.email ? 'border-[var(--ds-red)]' : ''}`}
                    disabled={isSubmitting}
                  />
                  <Mail
                    className="absolute right-3 top-1/2 -translate-y-1/2 transition-opacity hover:opacity-80"
                    style={{ color: 'var(--ds-text-3)' }}
                    aria-hidden="true"
                  />
                  {errors.email && (
                    <p className="text-xs" style={{ color: 'var(--ds-red-text)' }}>
                      {errors.email.message}
                    </p>
                  )}
                </div>
              </div>

              <Button
                type="submit"
                disabled={isSubmitting}
                className="w-full h-11 font-semibold text-sm mt-2 transition-all duration-200"
                style={{
                  background: 'var(--ds-accent)',
                  color: '#fff',
                  boxShadow: '0 0 0 0 var(--ds-accent)',
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.boxShadow = '0 0 0 4px rgba(122, 14, 34, 0.3)';
                  e.currentTarget.style.transform = 'translateY(-1px)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.boxShadow = '0 0 0 0 var(--ds-accent)';
                  e.currentTarget.style.transform = 'translateY(0)';
                }}
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Sending&hellip;
                  </>
                ) : (
                  <>
                    Send reset link
                    <ArrowRight className="h-4 w-4" />
                  </>
                )}
              </Button>
            </form>
          ) : (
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
                <h2 className="text-2xl font-bold">Check your inbox</h2>
                <p className="mt-2" style={{ color: 'var(--ds-text-2)' }}>
                  If an account exists with this email address, you will receive a
                  password reset link shortly.
                </p>
              </div>
              <Link
                href="/login"
                className="inline-flex items-center gap-2 mt-2"
                style={{ color: 'var(--ds-accent-text)' }}
              >
                <Button
                  className="h-11 transition-all duration-200"
                  style={{
                    background: 'var(--ds-accent)',
                    color: '#fff',
                    boxShadow: '0 0 0 0 var(--ds-accent)',
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.boxShadow = '0 0 0 4px rgba(122, 14, 34, 0.3)';
                    e.currentTarget.style.transform = 'translateY(-1px)';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.boxShadow = '0 0 0 0 var(--ds-accent)';
                    e.currentTarget.style.transform = 'translateY(0)';
                  }}
                >
                  Back to login
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
            </div>
          )}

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