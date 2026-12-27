"use client";

import { useEffect, useState, type FormEvent } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import {
  ArrowLeft,
  ArrowRight,
  Eye,
  EyeOff,
  Mail,
  LockKeyhole,
  AlertCircle,
  Loader2,
} from "lucide-react";
import { AxiosError } from "axios";

import api from "@/lib/api";
import { useAuth } from "@/lib/auth";
import type { AuthResponse, ApiError } from "@/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const schema = z.object({
  email: z.string().email("Enter a valid email"),
  password: z.string().min(1, "Password is required"),
});

type FormData = z.infer<typeof schema>;

const RESTAURANT_IMAGE =
  "https://images.openai.com/static-rsc-4/F9CjWLWal2fdAJpgfEqww1BKsrNxTP4OvfWY8_tNFAi6Mz7dldHkcHKvncjpQugIrPU4_9PIrpTlPU6YbCHhwSqcpQc8rbR1CTfeqneRU06JPKRiL7h8Zm9YT7dyAADwTIWq3rQy_8yEcpEGHdobw0M37v-SItUsC7a7gpYWWEc?purpose=inline";

const inputClassName =
  "h-12 w-full border-[#D9DEE5] bg-white pl-10 text-[#111827] placeholder:text-[#9CA3AF] focus-visible:border-[#59A653] focus-visible:ring-[#59A653]/20";

const primaryButtonClassName =
  "h-12 w-full bg-[#59A653] text-white transition-colors hover:bg-[#438A3B] active:bg-[#367A35] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#59A653]/30 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60";

export default function LoginPage() {
  const router = useRouter();
  const { login } = useAuth();

  const [showPassword, setShowPassword] = useState(false);
  const [loginError, setLoginError] = useState("");
  const [isUnverifiedOwner, setIsUnverifiedOwner] = useState(false);
  const [resendEmail, setResendEmail] = useState("");
  const [isResending, setIsResending] = useState(false);
  const [emailVerified, setEmailVerified] = useState(false);

  useEffect(() => {
    setEmailVerified(
      new URLSearchParams(window.location.search).get("verified") === "1"
    );
  }, []);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: { email: "", password: "" },
  });

  const onSubmit = async (values: FormData) => {
    setLoginError("");
    setIsUnverifiedOwner(false);

    try {
      const { data } = await api.post<AuthResponse>(
        "/api/auth/login",
        values
      );

      login(data);

      if (data.mustChangePassword) {
        toast.info("Please set a new password to continue.");
        router.replace("/first-login");
        return;
      }

      toast.success("Welcome back!");

      if (data.role === "SUPER_ADMIN") {
        router.push("/admin");
        return;
      }

      const params = new URLSearchParams(window.location.search);

      if (
        params.get("plan") === "GROWTH" &&
        params.get("action") === "PAY"
      ) {
        router.push("/dashboard/subscription?intent=GROWTH_PAY");
        return;
      }

      router.push("/dashboard");
    } catch (error) {
      const axiosError = error as AxiosError<ApiError>;
      const status = axiosError.response?.status;
      const message = axiosError.response?.data?.error;

      if (status === 401) {
        setLoginError("Invalid email or password. Please try again.");
      } else if (
        status === 403 &&
        message?.toLowerCase().includes("not verified")
      ) {
        setIsUnverifiedOwner(true);
        setResendEmail(values.email);
        setLoginError(
          "Your email is not verified. Please check your inbox for the verification link."
        );
      } else {
        setLoginError(
          message || "Unable to sign in. Please try again."
        );
      }
    }
  };

  const handleResendVerification = async (
    event: FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    const email = resendEmail.trim();
    if (!email || isResending) return;

    setIsResending(true);

    try {
      await api.post("/api/auth/resend-verification", { email });
      toast.success("Verification email sent. Please check your inbox.");
    } catch (error) {
      const axiosError = error as AxiosError<ApiError>;
      const status = axiosError.response?.status;
      const message = axiosError.response?.data?.error;

      if (status === 429) {
        toast.error("Too many requests. Please wait before trying again.");
      } else if (status === 400) {
        toast.error(message || "Unable to resend verification email.");
      } else {
        toast.error("Unable to resend verification email.");
      }
    } finally {
      setIsResending(false);
    }
  };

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
          <Link href="/" className="inline-flex items-center">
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

          <h1 className="max-w-lg text-4xl font-semibold leading-[1.2] tracking-tight text-[#111827] xl:text-5xl">
            Run your restaurant with <span className="text-[#59A653]">greater clarity.</span>
          </h1>

          <p className="mt-6 max-w-md text-lg leading-8 text-[#596273]">
            Manage operations, understand customers, and grow your business.
          </p>
        </div>

        <div className="relative z-10 px-14 pb-8 text-sm text-[#6B7280] xl:px-20">
          © {new Date().getFullYear()} SpiceRoute. All rights reserved.
        </div>
      </aside>

      {/* Login panel */}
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
                SPICEROUTE <span className="mx-2 text-[#C4C9D0]">/</span>
                <span className="text-[#9299A5]">ACCOUNT</span>
              </p>

              <h2 className="text-3xl font-semibold tracking-tight text-[#111827]">
                Welcome back
              </h2>

              <p className="mt-3 text-[15px] text-[#6B7280]">
                Sign in to access your SpiceRoute workspace.
              </p>
            </div>

            {emailVerified && (
              <div
                role="status"
                className="mb-6 rounded-lg border border-[#D5EBD0] bg-[#EFF8ED] p-4 text-sm leading-6 text-[#326D2C]"
              >
                <p className="font-semibold">Your email has been verified.</p>
                <p className="mt-1">
                  Enter the email address and password you used to create your
                  account to sign in to SpiceRoute.
                </p>
              </div>
            )}

            <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-5">
              <div className="space-y-2">
                <Label htmlFor="email" className="text-sm font-medium text-[#374151]">
                  Email address
                </Label>

                <div className="relative">
                  <Mail className="absolute left-3.5 top-1/2 h-[18px] w-[18px] -translate-y-1/2 text-[#9CA3AF]" />
                  <Input
                    id="email"
                    type="email"
                    autoComplete="email"
                    placeholder="name@restaurant.com"
                    aria-invalid={!!errors.email}
                    aria-describedby={errors.email ? "email-error" : undefined}
                    className={inputClassName}
                    {...register("email")}
                  />
                </div>

                {errors.email && (
                  <p id="email-error" className="text-sm text-red-600">
                    {errors.email.message}
                  </p>
                )}
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label htmlFor="password" className="text-sm font-medium text-[#374151]">
                    Password
                  </Label>

                  <Link
                    href="/forgot-password"
                    className="text-sm font-medium text-[#59A653] transition hover:text-[#438A3B]"
                  >
                    Forgot password?
                  </Link>
                </div>

                <div className="relative">
                  <LockKeyhole className="absolute left-3.5 top-1/2 h-[18px] w-[18px] -translate-y-1/2 text-[#9CA3AF]" />

                  <Input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    autoComplete="current-password"
                    placeholder="Enter your password"
                    aria-invalid={!!errors.password}
                    aria-describedby={errors.password ? "password-error" : undefined}
                    className={`${inputClassName} pr-12`}
                    {...register("password")}
                  />

                  <button
                    type="button"
                    onClick={() => setShowPassword((value) => !value)}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 rounded p-1 text-[#9CA3AF] transition hover:bg-[#59A653]/5 hover:text-[#438A3B] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#59A653]/30"
                  >
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>

                {errors.password && (
                  <p id="password-error" className="text-sm text-red-600">
                    {errors.password.message}
                  </p>
                )}
              </div>

              {loginError && (
                <div
                  role="alert"
                  className="flex gap-3 rounded-lg border border-red-100 bg-red-50 p-3.5 text-sm text-red-700"
                >
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                  <p>{loginError}</p>
                </div>
              )}

              <Button
                type="submit"
                disabled={isSubmitting}
                className={primaryButtonClassName}
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Signing in...
                  </>
                ) : (
                  <>
                    Sign in
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </>
                )}
              </Button>
            </form>

            {isUnverifiedOwner && (
              <div className="mt-5 rounded-lg border border-[#E5E7EB] bg-[#F9FAFB] p-4">
                <p className="text-sm font-medium text-[#111827]">
                  Need another verification email?
                </p>

                <form onSubmit={handleResendVerification} className="mt-3 space-y-3">
                  <Input
                    type="email"
                    value={resendEmail}
                    onChange={(event) => setResendEmail(event.target.value)}
                    required
                    aria-label="Email address for verification"
                    className="h-11 border-[#D9DEE5] bg-white"
                  />

                  <Button
                    type="submit"
                    variant="outline"
                    disabled={isResending || !resendEmail.trim()}
                    className="h-10 w-full border-[#59A653] text-[#438A3B] hover:bg-[#59A653]/5"
                  >
                    {isResending ? "Sending..." : "Resend verification email"}
                  </Button>
                </form>

                <p className="mt-3 text-xs leading-5 text-[#6B7280]">
                  For security, we limit resend requests to 3 per hour.
                  The response does not reveal whether an email is registered.
                </p>
              </div>
            )}

            <div className="my-7 flex items-center gap-4">
              <div className="h-px flex-1 bg-[#E5E7EB]" />
              <span className="text-xs font-medium uppercase tracking-wider text-[#9CA3AF]">
                New to SpiceRoute?
              </span>
              <div className="h-px flex-1 bg-[#E5E7EB]" />
            </div>

            <Link
              href="/register"
              className="flex h-12 w-full items-center justify-center rounded-lg border border-[#D9DEE5] bg-white text-sm font-semibold text-[#374151] transition hover:border-[#59A653] hover:bg-[#59A653]/5 hover:text-[#438A3B]"
            >
              Create an account
              <ArrowRight className="ml-2 h-4 w-4" />
            </Link>
          </div>
        </div>

        <footer className="flex items-center justify-between border-t border-[#EEF0F2] pt-5 text-xs text-[#9CA3AF] lg:border-0 lg:pt-0">
          <span>© {new Date().getFullYear()} SpiceRoute</span>
          <Link href="/#faq" className="transition hover:text-[#59A653]">
            Help center
          </Link>
        </footer>
      </section>
    </main>
  );
}