
'use client';

import { Suspense, useCallback, useEffect, useRef, useState, type FormEvent } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { AxiosError } from 'axios';
import {
  AlertCircle,
  CheckCircle,
  Loader2,
  X,
  ArrowRight,
} from 'lucide-react';
import { toast } from 'sonner';

import api from '@/lib/api';
import type { ApiError } from '@/types';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

type VerifyState = 'loading' | 'ready' | 'success' | 'expired' | 'invalid' | 'error';

function ResendForm() {
  const [email, setEmail] = useState('');
  const [isResending, setIsResending] = useState(false);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    const normalizedEmail = email.trim();

    if (!normalizedEmail || isResending) return;

    setIsResending(true);

    try {
      await api.post('/api/auth/resend-verification', {
        email: normalizedEmail,
      });

      toast.success('If this address belongs to an unverified account, a verification email has been sent.');
      setEmail('');
    } catch (err) {
      const axiosErr = err as AxiosError<ApiError>;
      const status = axiosErr.response?.status;
      const errorMessage = axiosErr.response?.data?.error;

      if (status === 429) {
        toast.error('Too many requests. Please wait before trying again.');
      } else if (status === 400) {
        toast.error(errorMessage || 'Unable to resend verification email.');
      } else {
        toast.error('Failed to resend email. Please try again.');
      }
    } finally {
      setIsResending(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="w-full space-y-3">
      <div className="text-left">
        <label
          htmlFor="resend-email"
          className="mb-2 block text-sm font-medium text-[#374151]"
        >
          Email address
        </label>

        <div className="flex flex-col gap-3 sm:flex-row">
          <Input
            id="resend-email"
            type="email"
            placeholder="your@email.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            disabled={isResending}
            required
            className="h-11 flex-1 border-[#D1D5DB] bg-white text-[#1F2937] placeholder:text-[#9CA3AF] focus-visible:border-[#53A548] focus-visible:ring-[#53A548]/20"
          />

          <Button
            type="submit"
            disabled={isResending || !email.trim()}
            className="h-11 shrink-0 bg-[#53A548] px-5 text-white hover:bg-[#438A3B]"
          >
            {isResending ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Sending...
              </>
            ) : (
              'Resend email'
            )}
          </Button>
        </div>
      </div>

      <p className="text-left text-xs leading-relaxed text-[#9CA3AF]">
        Rate limited to 3 requests per hour. We don&apos;t reveal whether an
        email is registered.
      </p>
    </form>
  );
}

const stateContent: Record<
  Exclude<VerifyState, 'loading'>,
  {
    title: string;
    description: string;
    icon: typeof CheckCircle;
    color: string;
    background: string;
    border: string;
    showResend?: boolean;
  }
> = {
  ready: {
    title: 'Enter your verification code',
    description: 'Paste the one-time code from your email to verify your SpiceRoute account.',
    icon: AlertCircle,
    color: '#438A3B',
    background: '#EFF8ED',
    border: '#D5EBD0',
  },
  success: {
    title: 'Email verified successfully',
    description:
      'Your email address has been confirmed. Sign in with the email and password you used to create your account.',
    icon: CheckCircle,
    color: '#438A3B',
    background: '#EFF8ED',
    border: '#D5EBD0',
  },
  expired: {
    title: 'Verification link expired',
    description:
      'This verification link has expired. Verification links are valid for 24 hours. Request a new link to continue.',
    icon: AlertCircle,
    color: '#C2410C',
    background: '#FFF7ED',
    border: '#FED7AA',
    showResend: true,
  },
  invalid: {
    title: 'Invalid verification link',
    description:
      'This verification link is invalid or has already been used. You can request a new verification email below.',
    icon: X,
    color: '#DC2626',
    background: '#FEF2F2',
    border: '#FECACA',
    showResend: true,
  },
  error: {
    title: 'Verification unsuccessful',
    description:
      "We couldn't verify your email address. Please try again or request a new verification link.",
    icon: AlertCircle,
    color: '#DC2626',
    background: '#FEF2F2',
    border: '#FECACA',
    showResend: true,
  },
};

function VerifyEmailContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const token = searchParams.get('token');

  const [manualToken, setManualToken] = useState('');
  const [state, setState] = useState<VerifyState>('loading');

  const submittedToken = useRef<string | null>(null);
  const successToastShown = useRef(false);

  const verifyToken = useCallback(async (value: string) => {
    const normalizedToken = value.trim();
    if (!normalizedToken) {
      setState('invalid');
      return;
    }

    setState('loading');
    try {
      await api.post('/api/auth/verify-email', { token: normalizedToken });
      setState('success');
    } catch (err) {
      const axiosErr = err as AxiosError<ApiError>;
      const status = axiosErr.response?.status;
      const errorMessage = (axiosErr.response?.data?.error ?? '').toLowerCase();

      if (errorMessage.includes('already verified') || errorMessage.includes('already been verified')) {
        setState('success');
      } else if (status === 400) {
        setState(errorMessage.includes('expired') ? 'expired' : 'invalid');
      } else {
        setState('error');
      }
    }
  }, []);

  useEffect(() => {
    if (!token) {
      setState('ready');
      return;
    }

    if (submittedToken.current === token) return;
    submittedToken.current = token;
    void verifyToken(token);
  }, [token, verifyToken]);

  function handleManualVerification(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!manualToken.trim()) {
      toast.error('Enter the verification code from your email.');
      return;
    }
    void verifyToken(manualToken);
  }

  useEffect(() => {
    if (state !== 'success') return;

    if (!successToastShown.current) {
      successToastShown.current = true;
      toast.success('Email verified successfully!');
    }

      const timeout = window.setTimeout(() => {
      // Verification does not create an authenticated session.
      // Preserve any registration payment intent until the user signs in.
      let loginUrl = '/login?verified=1';

      try {
        const stored = localStorage.getItem('spiceroute:paymentIntent');
        if (stored) {
          const intent = JSON.parse(stored);
          localStorage.removeItem('spiceroute:paymentIntent');

          if (intent.plan === 'GROWTH' && intent.action === 'PAY') {
            loginUrl += '&plan=GROWTH&action=PAY';
          }
        }
      } catch {
        // Continue to sign-in if the stored intent is unavailable.
      }

      router.replace(loginUrl);
    }, 1500);

    return () => window.clearTimeout(timeout);
  }, [state, router]);

  const content = state === 'loading' ? null : stateContent[state];
  const Icon = content?.icon;

  return (
    <main className="flex min-h-screen bg-white">
      {/* Desktop branding panel */}
      <aside className="relative hidden overflow-hidden bg-[#F7FAF6] lg:flex lg:w-[47%] lg:flex-col lg:justify-between xl:w-5/12">
        <div className="absolute inset-0 bg-gradient-to-br from-[#EDF5EA] via-[#F8FAF7] to-white" />

        <div className="absolute -left-32 top-1/3 h-96 w-96 rounded-full bg-[#53A548]/[0.06] blur-3xl" />
        <div className="absolute -right-24 bottom-10 h-80 w-80 rounded-full bg-[#53A548]/[0.05] blur-3xl" />

        <div className="relative z-10 p-12 xl:p-16">
          <Link href="/" aria-label="SpiceRoute home">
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
          <p className="mb-5 text-xs font-semibold uppercase tracking-[0.16em] text-[#438A3B]">
            Account security
          </p>

          <h1 className="text-4xl font-bold leading-[1.15] tracking-tight text-[#1F2937] xl:text-5xl">
            One last step
            <br />
            <span className="text-[#438A3B]">before you begin.</span>
          </h1>

          <p className="mt-6 max-w-md text-base leading-relaxed text-[#6B7280]">
            Verify your email address to activate your SpiceRoute account
            and access the tools you need to manage your restaurant.
          </p>

          <div className="mt-10 flex items-center gap-3 rounded-xl border border-[#E5E7EB] bg-white/80 p-4">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#EFF8ED]">
              <CheckCircle className="h-5 w-5 text-[#438A3B]" />
            </div>
            <div>
              <p className="text-sm font-semibold text-[#1F2937]">
                Secure account access
              </p>
              <p className="mt-0.5 text-xs text-[#6B7280]">
                Email verification helps protect your account.
              </p>
            </div>
          </div>
        </div>

        <div className="relative z-10 px-12 pb-8 text-xs text-[#9CA3AF] xl:px-16">
          © {new Date().getFullYear()} Spice Route
        </div>
      </aside>

      {/* Verification content */}
      <section className="relative flex min-h-screen flex-1 flex-col items-center justify-center bg-white px-5 py-10 sm:px-10 lg:px-12">
        <div className="absolute inset-x-0 top-0 h-64 bg-gradient-to-b from-[#F7FBF6] to-transparent lg:hidden" />

        <div className="relative z-10 w-full max-w-[420px]">
          <Link
            href="/"
            aria-label="SpiceRoute home"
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
            <p className="mb-2 text-xs font-semibold uppercase tracking-[0.14em] text-[#438A3B]">
              Email verification
            </p>

            <h2 className="text-2xl font-bold tracking-tight text-[#1F2937] sm:text-[28px]">
              Verify your email
            </h2>

            <p className="mt-2 text-sm leading-relaxed text-[#6B7280]">
              We&apos;re confirming your email address.
            </p>
          </div>

          <div className="rounded-xl border border-[#E5E7EB] bg-white p-6 sm:p-8">
            {state === 'loading' ? (
              <div className="flex flex-col items-center gap-4 py-8 text-center">
                <div className="flex h-16 w-16 items-center justify-center rounded-full border border-[#D5EBD0] bg-[#EFF8ED]">
                  <Loader2 className="h-8 w-8 animate-spin text-[#53A548]" />
                </div>

                <div>
                  <h3 className="text-lg font-semibold text-[#1F2937]">
                    Verifying your email...
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#6B7280]">
                    Please wait while we confirm your account.
                  </p>
                </div>
              </div>
            ) : (
              <div className="space-y-6">
                <div className="flex flex-col items-center text-center">
                  <div
                    className="flex h-16 w-16 items-center justify-center rounded-full border"
                    style={{
                      backgroundColor: content?.background,
                      borderColor: content?.border,
                    }}
                  >
                    {Icon && (
                      <Icon
                        className="h-8 w-8"
                        style={{ color: content?.color }}
                      />
                    )}
                  </div>

                  <h3 className="mt-5 text-lg font-bold text-[#1F2937]">
                    {content?.title}
                  </h3>

                  <p className="mt-2 text-sm leading-relaxed text-[#6B7280]">
                    {content?.description}
                  </p>

                  {state === 'success' && (
                    <div className="mt-5 flex items-center gap-2 text-sm font-medium text-[#438A3B]">
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Redirecting you to sign in...
                    </div>
                  )}
                </div>

                {state === 'ready' && (
                  <form onSubmit={handleManualVerification} className="space-y-3 text-left">
                    <label htmlFor="verification-code" className="block text-sm font-semibold text-[#171717]">
                      Verification code
                    </label>
                    <Input
                      id="verification-code"
                      value={manualToken}
                      onChange={(event) => setManualToken(event.target.value)}
                      autoComplete="one-time-code"
                      placeholder="Paste the code from your email"
                      required
                      className="h-11 border-[#CFCFCF] bg-white text-[#171717]"
                    />
                    <Button type="submit" disabled={!manualToken.trim()} className="h-11 w-full bg-[#53A548] font-semibold text-white hover:bg-[#438A3B]">
                      Verify email address
                      <ArrowRight className="ml-2 h-4 w-4" />
                    </Button>
                  </form>
                )}

                {content?.showResend && (
                  <>
                    <div className="border-t border-[#E5E7EB]" />
                    <ResendForm />
                  </>
                )}
              </div>
            )}
          </div>

          <div className="mt-7 text-center">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#438A3B] transition-colors hover:text-[#326D2C]"
            >
              Back to Home
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}

export default function VerifyEmailPage() {
  return (
    <Suspense
      fallback={
        <main className="flex min-h-screen items-center justify-center bg-white">
          <Loader2 className="h-9 w-9 animate-spin text-[#53A548]" />
        </main>
      }
    >
      <VerifyEmailContent />
    </Suspense>
  );
}
