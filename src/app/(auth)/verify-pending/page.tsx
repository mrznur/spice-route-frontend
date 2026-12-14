
'use client';

import { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { AxiosError } from 'axios';
import { Loader2, Mail } from 'lucide-react';
import { toast } from 'sonner';
import api from '@/lib/api';
import type { ApiError } from '@/types';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

export default function VerifyPendingPage() {
  const searchParams = useSearchParams();
  const email = searchParams.get('email') || '';

  return (
    <main
      className="min-h-screen flex"
      style={{ background: 'var(--ds-bg)' }}
    >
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
            Verify your email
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
            style={{
              color: 'var(--ds-text-2)',
              maxWidth: '22rem',
            }}
          >
            We&apos;ve sent a verification link to your email. Open that email
            and click the verification link to confirm your account and access
            your restaurant dashboard.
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
        <div className="relative z-10 w-full max-w-[460px]">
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

          <div
            className="flex flex-col items-center gap-6"
            style={{ color: 'var(--ds-text)' }}
          >
            <div className="lg:hidden w-full">
              <Link
                href="/"
                className="flex items-center gap-1 text-sm font-medium transition-colors justify-center mb-4"
                style={{ color: 'var(--ds-accent-text)' }}
              >
                <span className="text-xs">←</span> Back to Home
              </Link>
            </div>

            <div
              className="w-20 h-20 rounded-full flex items-center justify-center mx-auto"
              style={{
                background: 'var(--ds-accent-muted)',
                border: '1px solid var(--ds-accent)',
              }}
            >
              <Mail
                className="h-10 w-10"
                style={{ color: 'var(--ds-accent)' }}
              />
            </div>

            <div className="text-center">
              <h2 className="text-2xl font-bold">Check your email</h2>

              <p
                className="mt-3 text-base"
                style={{ color: 'var(--ds-text-2)' }}
              >
                We&apos;ve sent a verification link to{' '}
                <strong>{email || 'your registered email address'}</strong>.
              </p>

              <p
                className="mt-2 text-sm"
                style={{ color: 'var(--ds-text-3)' }}
              >
                Open the email and click the verification link to activate
                your account. You can then return to sign in.
              </p>
            </div>

            <div className="w-full max-w-md space-y-4">
              <Link
                href="/"
                className="w-full h-11 flex items-center justify-center rounded-md font-medium transition-all duration-200"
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
                  e.currentTarget.style.boxShadow =
                    '0 0 0 0 var(--ds-accent)';
                  e.currentTarget.style.transform = 'translateY(0)';
                }}
              >
                Back to Home
              </Link>

              <p
                className="text-xs text-center"
                style={{ color: 'var(--ds-text-3)' }}
              >
                Didn&apos;t receive the email? Request a new one below.
              </p>

              <ResendForm initialEmail={email} />
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}

function ResendForm({ initialEmail }: { initialEmail: string }) {
  const [resendEmail, setResendEmail] = useState(initialEmail);
  const [isResending, setIsResending] = useState(false);

  async function handleResend(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    const normalizedEmail = resendEmail.trim();

    if (!normalizedEmail || isResending) return;

    setIsResending(true);

    try {
      await api.post('/api/auth/resend-verification', {
        email: normalizedEmail,
      });

      toast.success(
        'Verification email sent. Please check your inbox.'
      );
    } catch (err) {
      const axiosErr = err as AxiosError<ApiError>;
      const status = axiosErr.response?.status;
      const errorMsg = axiosErr.response?.data?.error;

      if (status === 429) {
        toast.error(
          'Too many requests. Please wait before trying again.'
        );
      } else if (status === 400) {
        toast.error(
          errorMsg || 'Unable to resend verification email.'
        );
      } else {
        toast.error(
          'Failed to resend email. Please try again.'
        );
      }
    } finally {
      setIsResending(false);
    }
  }

  return (
    <form
      onSubmit={handleResend}
      className="w-full max-w-md space-y-3"
    >
      <div className="flex gap-2">
        <Input
          type="email"
          placeholder="your@email.com"
          value={resendEmail}
          onChange={(e) => setResendEmail(e.target.value)}
          disabled={isResending}
          required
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
            e.currentTarget.style.boxShadow =
              '0 0 0 0 var(--ds-accent)';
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

      <p
        className="text-xs text-center"
        style={{ color: 'var(--ds-text-3)' }}
      >
        Rate limited to 3 requests per hour. We don&apos;t reveal whether an
        email is registered.
      </p>
    </form>
  );
}
