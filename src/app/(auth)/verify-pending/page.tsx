
'use client';

import { Suspense, useState, type FormEvent } from 'react';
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

const inputClassName =
  'h-11 flex-1 border-[#D1D5DB] bg-white text-[#1F2937] placeholder:text-[#9CA3AF] focus-visible:border-[#53A548] focus-visible:ring-[#53A548]/20';

function ResendForm({ initialEmail }: { initialEmail: string }) {
  const [email, setEmail] = useState(initialEmail);
  const [isResending, setIsResending] = useState(false);

  async function handleResend(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    const normalizedEmail = email.trim();

    if (!normalizedEmail || isResending) return;

    setIsResending(true);

    try {
      await api.post('/api/auth/resend-verification', {
        email: normalizedEmail,
      });

      toast.success('If this address belongs to an unverified account, a verification email has been sent.');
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
    <form onSubmit={handleResend} className="w-full space-y-3">
      <div className="flex flex-col gap-2 sm:flex-row">
        <Input
          type="email"
          placeholder="your@email.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          disabled={isResending}
          required
          aria-label="Email for resending verification"
          className={inputClassName}
          style={{ colorScheme: 'light' }}
        />

        <Button
          type="submit"
          disabled={isResending || !email.trim()}
          className="h-11 shrink-0 bg-[#53A548] text-white hover:bg-[#438A3B] focus-visible:ring-[#53A548]/30"
        >
          {isResending ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Sending…
            </>
          ) : (
            'Resend email'
          )}
        </Button>
      </div>

      <p className="text-center text-xs text-[#9CA3AF]">
        Rate limited to 3 requests per hour. We don&apos;t reveal whether an
        email is registered.
      </p>
    </form>
  );
}

function VerifyPendingContent() {
  const searchParams = useSearchParams();
  const email = searchParams.get('email') || '';

  return (
    <main className="flex min-h-screen bg-[#F1F1F1]">
      {/* Desktop branding panel */}
      <aside className="relative hidden w-[46%] flex-col justify-between overflow-hidden border-r border-[#E5E7EB] p-10 lg:flex xl:w-5/12 xl:p-14">
        <Link
          href="/"
          aria-label="SpiceRoute home"
          className="relative z-10 inline-flex w-fit"
        >
          <Image
            src="/spice-route-logo.webp"
            alt="Spice Route"
            width={140}
            height={71}
            priority
            className="object-contain"
          />
        </Link>

        <div className="relative z-10 max-w-lg py-8">
          <p className="mb-5 text-[11px] font-semibold uppercase tracking-widest text-[#438A3B]">
            Verify your email
          </p>

          <h1 className="text-4xl font-bold leading-[1.15] tracking-tight text-[#1F2937] xl:text-5xl">
            Verify your
            <br />
            email address
            <br />
            <span className="text-[#438A3B]">to get started.</span>
          </h1>

          <p className="mt-5 max-w-[22rem] text-sm leading-relaxed text-[#6B7280] xl:text-base">
            We&apos;ve sent a verification link to your email. Open that email
            and click the verification link to confirm your account and access
            your restaurant dashboard.
          </p>

          <Link
            href="/"
            className="mt-7 inline-flex items-center gap-2 rounded-lg border border-[#D1D5DB] bg-white px-4 py-2.5 text-sm font-medium text-[#374151] transition-colors hover:border-[#53A548] hover:bg-[#F7FBF6] hover:text-[#438A3B] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#53A548]/30"
          >
            ← Back to Home
          </Link>
        </div>

        <div className="relative z-10 flex items-center justify-between text-xs text-[#9CA3AF]">
          <span>© {new Date().getFullYear()} SpiceRoute</span>
          <span>Built for better dining experiences.</span>
        </div>
      </aside>

      {/* Verification instructions */}
      <section className="flex flex-1 items-center justify-center px-6 py-10 sm:px-10">
        <div className="w-full max-w-[460px] rounded-2xl border border-[#E5E7EB] bg-white p-6 shadow-sm sm:p-8">
          <Link
            href="/"
            aria-label="SpiceRoute home"
            className="mb-8 flex justify-center lg:hidden"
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

          <div className="flex flex-col items-center gap-6 text-center text-[#1F2937]">
            <div className="flex h-20 w-20 items-center justify-center rounded-full border border-[#53A548] bg-[#EEF7EC]">
              <Mail className="h-10 w-10 text-[#53A548]" />
            </div>

            <div>
              <h2 className="text-2xl font-bold tracking-tight">
                Check your email
              </h2>

              <p className="mt-3 text-base text-[#6B7280]">
                We&apos;ve sent a verification link to{' '}
                <strong className="break-all text-[#1F2937]">
                  {email || 'your registered email address'}
                </strong>.
              </p>

              <p className="mt-2 text-sm leading-relaxed text-[#9CA3AF]">
                Open the email and click the verification link to activate
                your account. You can then sign in.
              </p>
            </div>

            <div className="w-full space-y-4">
              <div className="border-t border-[#E5E7EB] pt-5">
                <p className="mb-3 text-sm text-[#6B7280]">
                  Didn&apos;t receive the email? Request a new one below.
                </p>

                <ResendForm initialEmail={email} />
              </div>

              <Link
                href="/"
                className="inline-flex text-sm font-medium text-[#438A3B] transition-colors hover:text-[#326D2C] hover:underline"
              >
                Back to Home
              </Link>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}

export default function VerifyPendingPage() {
  return (
    <Suspense
      fallback={
        <main className="flex min-h-screen items-center justify-center bg-[#F1F1F1]">
          <Loader2 className="h-8 w-8 animate-spin text-[#53A548]" />
        </main>
      }
    >
      <VerifyPendingContent />
    </Suspense>
  );
}
