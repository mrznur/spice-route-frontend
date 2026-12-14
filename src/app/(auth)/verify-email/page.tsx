
'use client';

import { useEffect, useState, useCallback, useRef } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { AxiosError } from 'axios';
import {
  CheckCircle,
  AlertCircle,
  Loader2,
  X,
} from 'lucide-react';
import api from '@/lib/api';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import type { ApiError } from '@/types';

type VerifyState = 'loading' | 'success' | 'expired' | 'invalid' | 'error';

export default function VerifyEmailPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const token = searchParams.get('token');

  const [state, setState] = useState<VerifyState>('loading');
  const [resendEmail, setResendEmail] = useState('');
  const [isResending, setIsResending] = useState(false);

  // Prevent duplicate verification requests in React Strict Mode.
  const submittedToken = useRef<string | null>(null);
  const successToastShown = useRef(false);

  const verifyToken = useCallback(async () => {
    if (!token) {
      setState('invalid');
      return;
    }

    try {
      await api.post('/api/auth/verify-email', { token });
      setState('success');
    } catch (err) {
      const axiosErr = err as AxiosError<ApiError>;
      const status = axiosErr.response?.status;
      const errorMsg = axiosErr.response?.data?.error ?? '';
      const normalizedError = errorMsg.toLowerCase();

      // Some backends return 400 when a previously used token
      // belongs to an account that is already verified.
      if (
        normalizedError.includes('already verified') ||
        normalizedError.includes('already been verified')
      ) {
        setState('success');
      } else if (status === 400) {
        if (normalizedError.includes('expired')) {
          setState('expired');
        } else {
          setState('invalid');
        }
      } else {
        setState('error');
      }
    }
  }, [token]);

  // Submit once for each token.
  useEffect(() => {
    if (!token) {
      setState('invalid');
      return;
    }

    if (submittedToken.current === token) return;

    submittedToken.current = token;
    setState('loading');
    void verifyToken();
  }, [token, verifyToken]);

  // Show success feedback and navigate using Next.js router.
  useEffect(() => {
    if (state !== 'success') return;

    if (!successToastShown.current) {
      successToastShown.current = true;
      toast.success('Email verified successfully!');
    }

    const timeout = window.setTimeout(() => {
      router.replace('/dashboard');
    }, 500);

    return () => window.clearTimeout(timeout);
  }, [state, router]);

  async function handleResend(e: React.FormEvent) {
    e.preventDefault();

    if (!resendEmail.trim() || isResending) return;

    setIsResending(true);

    try {
      await api.post('/api/auth/resend-verification', {
        email: resendEmail.trim(),
      });

      toast.success('Verification email sent. Please check your inbox.');
      setResendEmail('');
    } catch (err) {
      const axiosErr = err as AxiosError<ApiError>;
      const status = axiosErr.response?.status;
      const errorMsg = axiosErr.response?.data?.error;

      if (status === 429) {
        toast.error('Too many requests. Please wait before trying again.');
      } else if (status === 400) {
        toast.error(errorMsg || 'Unable to resend verification email.');
      } else {
        toast.error('Failed to resend email. Please try again.');
      }
    } finally {
      setIsResending(false);
    }
  }

  function ResendForm() {
    return (
      <form onSubmit={handleResend} className="w-full max-w-md space-y-3">
        <p className="text-sm" style={{ color: 'var(--ds-text-3)' }}>
          Request a new verification email:
        </p>

        <div className="flex gap-2">
          <Input
            type="email"
            placeholder="your@email.com"
            value={resendEmail}
            onChange={(e) => setResendEmail(e.target.value)}
            disabled={isResending}
            aria-label="Email for resending verification"
            className="h-11 flex-1"
          />

          <Button
            type="submit"
            disabled={isResending || !resendEmail.trim()}
            className="h-11 transition-all duration-200"
            style={{
              background: 'var(--ds-accent)',
              color: '#fff',
              boxShadow: '0 0 0 0 var(--ds-accent)',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.boxShadow =
                '0 0 0 4px rgba(122, 14, 34, 0.3)';
              e.currentTarget.style.transform = 'translateY(-1px)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.boxShadow = '0 0 0 0 var(--ds-accent)';
              e.currentTarget.style.transform = 'translateY(0)';
            }}
          >
            {isResending ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin mr-2" />
                Sending…
              </>
            ) : (
              'Resend email'
            )}
          </Button>
        </div>

        <p className="text-xs text-center" style={{ color: 'var(--ds-text-3)' }}>
          Rate limited to 3 requests per hour. We don&apos;t reveal whether an
          email is registered.
        </p>
      </form>
    );
  }

  function renderState() {
    switch (state) {
      case 'loading':
        return (
          <div
            className="flex flex-col items-center gap-4"
            style={{ color: 'var(--ds-text)' }}
          >
            <Loader2
              className="h-12 w-12 animate-spin"
              style={{ color: 'var(--ds-accent)' }}
            />
            <p className="text-center text-base">Verifying your email…</p>
            <p
              className="text-sm text-center"
              style={{ color: 'var(--ds-text-3)' }}
            >
              Please wait while we confirm your account.
            </p>
          </div>
        );

      case 'success':
        return (
          <div
            className="flex flex-col items-center gap-5 text-center"
            style={{ color: 'var(--ds-text)' }}
          >
            <div
              className="w-16 h-16 rounded-full flex items-center justify-center mx-auto"
              style={{
                background: 'var(--ds-green-muted)',
                border: '1px solid var(--ds-green)',
              }}
            >
              <CheckCircle
                className="h-8 w-8"
                style={{ color: 'var(--ds-green)' }}
              />
            </div>

            <div>
              <h2 className="text-2xl font-bold">Email verified</h2>
              <p className="mt-2" style={{ color: 'var(--ds-text-2)' }}>
                Your email has been verified successfully. Redirecting to your
                dashboard…
              </p>
            </div>

            <Loader2
              className="h-8 w-8 animate-spin"
              style={{ color: 'var(--ds-accent)' }}
            />
          </div>
        );

      case 'expired':
        return (
          <div
            className="flex flex-col items-center gap-5 text-center"
            style={{ color: 'var(--ds-text)' }}
          >
            <div
              className="w-16 h-16 rounded-full flex items-center justify-center mx-auto"
              style={{
                background: 'var(--ds-orange-muted)',
                border: '1px solid var(--ds-orange)',
              }}
            >
              <AlertCircle
                className="h-8 w-8"
                style={{ color: 'var(--ds-orange)' }}
              />
            </div>

            <div>
              <h2 className="text-2xl font-bold">
                Verification link expired
              </h2>
              <p className="mt-2" style={{ color: 'var(--ds-text-2)' }}>
                This verification link has expired. Verification links are
                valid for 24 hours.
              </p>
            </div>

            <ResendForm />
          </div>
        );

      case 'invalid':
        return (
          <div
            className="flex flex-col items-center gap-5 text-center"
            style={{ color: 'var(--ds-text)' }}
          >
            <div
              className="w-16 h-16 rounded-full flex items-center justify-center mx-auto"
              style={{
                background: 'var(--ds-red-muted)',
                border: '1px solid var(--ds-red)',
              }}
            >
              <X
                className="h-8 w-8"
                style={{ color: 'var(--ds-red)' }}
              />
            </div>

            <div>
              <h2 className="text-2xl font-bold">
                Invalid verification link
              </h2>
              <p className="mt-2" style={{ color: 'var(--ds-text-2)' }}>
                This verification link is not valid or has already been used.
              </p>
            </div>

            <ResendForm />
          </div>
        );

      case 'error':
      default:
        return (
          <div
            className="flex flex-col items-center gap-5 text-center"
            style={{ color: 'var(--ds-text)' }}
          >
            <div
              className="w-16 h-16 rounded-full flex items-center justify-center mx-auto"
              style={{
                background: 'var(--ds-red-muted)',
                border: '1px solid var(--ds-red)',
              }}
            >
              <AlertCircle
                className="h-8 w-8"
                style={{ color: 'var(--ds-red)' }}
              />
            </div>

            <div>
              <h2 className="text-2xl font-bold">Something went wrong</h2>
              <p className="mt-2" style={{ color: 'var(--ds-text-2)' }}>
                We couldn&apos;t verify your email. Please try again or request
                a new link.
              </p>
            </div>

            <ResendForm />
          </div>
        );
    }
  }

  return (
    <main className="min-h-screen flex" style={{ background: 'var(--ds-bg)' }}>
      <aside
        className="hidden lg:flex lg:w-[46%] xl:w-5/12 flex-col justify-between relative overflow-hidden p-10 xl:p-14"
        style={{
          background: 'var(--ds-sidebar)',
          borderRight: '1px solid var(--ds-border)',
        }}
      >
        <Link
          href="/"
          aria-label="SpiceRoute home"
          className="logo-link relative z-10 inline-flex w-fit mb-10"
        >
          <Image
            src="/spice-route-logo.webp"
            alt="Spice Route"
            width={140}
            height={71}
            priority
            className="object-contain"
            style={{ opacity: 0.95 }}
          />
        </Link>

        <div className="relative z-10 max-w-lg py-8">
          <p
            className="text-[11px] font-semibold tracking-widest uppercase mb-5"
            style={{ color: 'var(--ds-accent-text)' }}
          >
            Email verification
          </p>

          <h1
            className="text-4xl xl:text-5xl font-bold leading-[1.15] tracking-tight"
            style={{ color: 'var(--ds-text)' }}
          >
            Verify your
            <br />
            email address
            <br />
            <span style={{ color: 'var(--ds-accent-text)' }}>
              to get started.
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
            className="mt-4 text-sm xl:text-base leading-relaxed"
            style={{ color: 'var(--ds-text-2)', maxWidth: '22rem' }}
          >
            We&apos;ve sent a verification link to your email. Click the link
            or use this page to confirm your account and access your restaurant
            dashboard.
          </p>
        </div>

        <div
          className="relative z-10 flex items-center justify-between text-xs"
          style={{ color: 'var(--ds-text-3)' }}
        >
          <span>© {new Date().getFullYear()} SpiceRoute</span>
          <span>Built for better dining experiences.</span>
        </div>
      </aside>

      <section
        className="flex flex-1 flex-col justify-center items-center px-6 py-10 sm:px-10 relative"
        style={{ background: 'var(--ds-bg)' }}
      >
        <div className="relative z-10 w-full max-w-[420px]">
          <Link
            href="/"
            className="logo-link lg:hidden flex items-center justify-center mb-8"
          >
            <Image
              src="/spice-route-logo.webp"
              alt="Spice Route"
              width={120}
              height={61}
              priority
              className="object-contain"
            />
          </Link>

          {renderState()}

          <div
            className="mt-7 pt-6 text-center lg:hidden"
            style={{ borderTop: '1px solid var(--ds-border)' }}
          >
            <Link
              href="/"
              className="flex items-center gap-1 text-sm font-medium transition-colors justify-center"
              style={{ color: 'var(--ds-accent-text)' }}
            >
              <span className="text-xs">←</span> Back to Home
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}
