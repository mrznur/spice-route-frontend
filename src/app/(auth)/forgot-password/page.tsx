
"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle,
  Loader2,
  Mail,
} from "lucide-react";
import type { AxiosError } from "axios";
import { toast } from "sonner";

import api from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const schema = z.object({
  email: z.string().email("Enter a valid email address"),
});

type FormData = z.infer<typeof schema>;

const RESTAURANT_IMAGE =
  "https://images.openai.com/static-rsc-4/F9CjWLWal2fdAJpgfEqww1BKsrNxTP4OvfWY8_tNFAi6Mz7dldHkcHKvncjpQugIrPU4_9PIrpTlPU6YbCHhwSqcpQc8rbR1CTfeqneRU06JPKRiL7h8Zm9YT7dyAADwTIWq3rQy_8yEcpEGHdobw0M37v-SItUsC7a7gpYWWEc?purpose=inline";

const inputClassName =
  "h-12 w-full border-[#D9DEE5] bg-white pl-11 text-[#111827] placeholder:text-[#9CA3AF] focus-visible:border-[#59A653] focus-visible:ring-[#59A653]/20";

const primaryButtonClassName =
  "h-12 w-full bg-[#59A653] text-white hover:bg-[#438A3B] focus-visible:ring-[#59A653]/30";

export default function ForgotPasswordPage() {
  const [isSubmitted, setIsSubmitted] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: { email: "" },
  });

  async function onSubmit(values: FormData) {
    try {
      await api.post("/api/auth/forgot-password", {
        email: values.email.trim(),
      });

      setIsSubmitted(true);
    } catch (error) {
      const axiosError = error as AxiosError<{ error: string }>;
      const status = axiosError.response?.status;

      if (status === 429) {
        toast.error("Too many requests. Please wait before trying again.");
      } else if (status && status >= 500) {
        toast.error("Server error. Please try again later.");
      } else if (!axiosError.response) {
        toast.error(
          "Network error. Please check your connection and try again."
        );
      }
    }
  }

  return (
    <main className="min-h-screen bg-white lg:grid lg:grid-cols-[47%_53%]">
      {/* Branding panel */}
      <aside className="relative hidden min-h-screen overflow-hidden bg-[#F4F7F2] lg:flex lg:flex-col lg:justify-between">
        <div
          className="absolute inset-0 bg-cover bg-center"
          style={{ backgroundImage: `url("${RESTAURANT_IMAGE}")` }}
        />

        <div className="absolute inset-0 bg-white/75" />
        <div className="absolute inset-0 bg-gradient-to-br from-white/80 via-white/50 to-[#E8F2E5]/80" />

        <div className="absolute -bottom-48 -left-40 h-[580px] w-[580px] rounded-full bg-[#59A653]/10" />
        <div className="absolute -bottom-32 -left-24 h-[420px] w-[420px] rounded-full border border-[#59A653]/15" />

        <div className="relative z-10 px-14 pt-12 xl:px-20">
          <Link href="/" aria-label="SpiceRoute home">
            <Image
              src="/spice-route-logo.webp"
              alt="SpiceRoute"
              width={174}
              height={48}
              priority
              className="h-auto w-[174px] object-contain"
            />
          </Link>
        </div>

        <div className="relative z-10 max-w-xl px-14 pb-24 xl:px-20">

          <p className="mb-5 text-xs font-semibold tracking-[0.16em] text-[#438A3B]">
            ACCOUNT RECOVERY
          </p>

          <h1 className="max-w-lg text-4xl font-semibold leading-[1.2] tracking-tight text-[#111827] xl:text-5xl">
            Forgot your password?
            <span className="mt-2 block text-[#438A3B]">
              No problem.
            </span>
          </h1>

          <p className="mt-6 max-w-md text-lg leading-8 text-[#596273]">
            Enter your email address and we&apos;ll send you a link to reset
            your password.
          </p>
        </div>

        <div className="relative z-10 px-14 pb-8 text-sm text-[#6B7280] xl:px-20">
          © {new Date().getFullYear()} SpiceRoute. All rights reserved.
        </div>
      </aside>

      {/* Form panel */}
      <section className="relative flex min-h-screen flex-col px-6 py-6 sm:px-10 lg:px-14 xl:px-20">
        <header className="flex items-center justify-between">
          <Link href="/" className="lg:hidden">
            <Image
              src="/spice-route-logo.webp"
              alt="SpiceRoute"
              width={150}
              height={42}
              priority
              className="h-auto w-[150px] object-contain"
            />
          </Link>

          <Link
            href="/"
            className="ml-auto inline-flex items-center gap-2 text-sm font-medium text-[#6B7280] transition hover:text-[#59A653]"
          >
            <ArrowLeft size={16} />
            Back to Home
          </Link>
        </header>

        <div className="flex flex-1 items-center justify-center py-12">
          <div className="w-full max-w-[430px]">
            <div className="mb-9">
              <p className="mb-5 text-xs font-semibold tracking-[0.16em] text-[#59A653]">
                SPICEROUTE
                <span className="mx-2 text-[#C4C9D0]">/</span>
                <span className="text-[#9299A5]">ACCOUNT RECOVERY</span>
              </p>

              <h2 className="text-3xl font-semibold tracking-tight text-[#111827]">
                {isSubmitted ? "Check your inbox" : "Reset your password"}
              </h2>

              <p className="mt-3 text-[15px] leading-6 text-[#6B7280]">
                {isSubmitted
                  ? "If an account exists with this email address, you will receive a password reset link shortly."
                  : "Enter your email address and we'll send you a link to reset your password."}
              </p>
            </div>

            {!isSubmitted ? (
              <form
                onSubmit={handleSubmit(onSubmit)}
                noValidate
                className="space-y-5"
              >
                <div className="space-y-2">
                  <Label
                    htmlFor="email"
                    className="text-sm font-medium text-[#374151]"
                  >
                    Email address
                  </Label>

                  <div className="relative">
                    <Mail className="absolute left-3.5 top-1/2 h-[18px] w-[18px] -translate-y-1/2 text-[#9CA3AF]" />

                    <Input
                      id="email"
                      type="email"
                      autoComplete="email"
                      placeholder="you@restaurant.com"
                      aria-invalid={!!errors.email}
                      aria-describedby={
                        errors.email ? "email-error" : undefined
                      }
                      disabled={isSubmitting}
                      className={inputClassName}
                      {...register("email")}
                    />
                  </div>

                  {errors.email && (
                    <p
                      id="email-error"
                      className="text-sm text-red-600"
                      role="alert"
                    >
                      {errors.email.message}
                    </p>
                  )}
                </div>

                <Button
                  type="submit"
                  disabled={isSubmitting}
                  className={primaryButtonClassName}
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Sending...
                    </>
                  ) : (
                    <>
                      Send reset link
                      <ArrowRight className="ml-2 h-4 w-4" />
                    </>
                  )}
                </Button>
              </form>
            ) : (
              <div className="space-y-7">
                <div
                  className="flex items-start gap-4 rounded-xl border border-[#59A653]/20 bg-[#59A653]/5 p-5"
                  role="status"
                >
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#59A653]/10">
                    <CheckCircle className="h-6 w-6 text-[#438A3B]" />
                  </div>

                  <div>
                    <h3 className="font-semibold text-[#111827]">
                      Request received
                    </h3>
                    <p className="mt-1 text-sm leading-6 text-[#6B7280]">
                      Check your inbox for further instructions. If you
                      don&apos;t see the email, check your spam folder.
                    </p>
                  </div>
                </div>

                <Link
                  href="/login"
                  className="flex h-12 w-full items-center justify-center rounded-lg bg-[#59A653] text-sm font-semibold text-white transition hover:bg-[#438A3B] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#59A653]/30"
                >
                  Back to login
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Link>
              </div>
            )}

            <div className="mt-9 border-t border-[#EEF0F2] pt-6 text-center">
              <p className="text-sm text-[#9CA3AF]">
                Remember your password?{" "}
                <Link
                  href="/login"
                  className="font-semibold text-[#438A3B] transition hover:underline"
                >
                  Sign in
                </Link>
              </p>
            </div>
          </div>
        </div>

        <footer className="border-t border-[#EEF0F2] pt-5 text-xs text-[#9CA3AF] lg:border-0 lg:pt-0">
          © {new Date().getFullYear()} SpiceRoute
        </footer>
      </section>
    </main>
  );
}
