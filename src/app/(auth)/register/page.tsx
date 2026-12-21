
"use client";

import { Suspense, useState, type ReactNode, type ChangeEvent } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import type { AxiosError } from "axios";
import {
  Eye,
  EyeOff,
  ArrowRight,
  CheckCircle,
  QrCode,
  GitBranch,
  Star,
  Loader2,
  Mail,
  User,
  Store,
  MapPin,
  Globe,
} from "lucide-react";

import api from "@/lib/api";
import type { AuthResponse, ApiError } from "@/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const schema = z.object({
  restaurantName: z.string().min(2, "Restaurant name is required"),
  name: z.string().min(2, "Name must be at least 2 characters"),
  email: z.string().email("Enter a valid email"),
  password: z.string().min(8, "Password must be at least 8 characters"),
  phone: z.string().optional(),
  address: z.string().optional(),
  city: z.string().optional(),
  postalCode: z.string().optional(),
  country: z.string().optional(),
});

type FormData = z.infer<typeof schema>;
type SelectedPlan = "STARTER" | "GROWTH";

const RESTAURANT_IMAGE =
  "https://images.openai.com/static-rsc-4/F9CjWLWal2fdAJpgfEqww1BKsrNxTP4OvfWY8_tNFAi6Mz7dldHkcHKvncjpQugIrPU4_9PIrpTlPU6YbCHhwSqcpQc8rbR1CTfeqneRU06JPKRiL7h8Zm9YT7dyAADwTIWq3rQy_8yEcpEGHdobw0M37v-SItUsC7a7gpYWWEc?purpose=inline";

const inputClassName =
  "h-11 w-full border-[#D9DEE5] bg-white text-[#111827] placeholder:text-[#9CA3AF] focus-visible:border-[#59A653] focus-visible:ring-[#59A653]/20";

const primaryButtonClassName =
  "h-12 w-full bg-[#59A653] text-white hover:bg-[#438A3B] focus-visible:ring-[#59A653]/30";

const textFields = [
  {
    name: "restaurantName",
    label: "Restaurant name",
    placeholder: "Your restaurant name",
    autoComplete: "organization",
    type: "text",
    icon: Store,
  },
  {
    name: "name",
    label: "Your name",
    placeholder: "Enter your full name",
    autoComplete: "name",
    type: "text",
    icon: User,
  },
  {
    name: "email",
    label: "Work email",
    placeholder: "you@restaurant.com",
    autoComplete: "email",
    type: "email",
    icon: Mail,
  },
] as const;

const billingFields = [
  {
    name: "address",
    label: "Billing address",
    placeholder: "Street address",
    autoComplete: "street-address",
    maxLength: 255,
    icon: MapPin,
  },
  {
    name: "city",
    label: "City",
    placeholder: "Your city",
    autoComplete: "address-level2",
    maxLength: 100,
    icon: MapPin,
  },
  {
    name: "postalCode",
    label: "Postal code",
    placeholder: "Postal code",
    autoComplete: "postal-code",
    maxLength: 20,
    icon: MapPin,
  },
] as const;

const steps = [
  {
    icon: QrCode,
    title: "Create your account",
    description: "Set up your restaurant in minutes.",
  },
  {
    icon: GitBranch,
    title: "Add branches and tables",
    description: "Give every table its own QR code.",
  },
  {
    icon: Star,
    title: "Collect guest feedback",
    description: "Turn opinions into better experiences.",
  },
];

const benefits = [
  "1 branch, up to 10 tables",
  "Unique QR code per table",
  "Basic analytics dashboard",
  "No credit card required",
];

function FormField({
  id,
  label,
  error,
  children,
}: {
  id: string;
  label: string;
  error?: string;
  children: ReactNode;
}) {
  return (
    <div className="min-w-0 space-y-1.5">
      <Label htmlFor={id} className="text-sm font-medium text-[#374151]">
        {label}
      </Label>
      {children}
      {error && (
        <p id={`${id}-error`} className="text-xs text-red-600" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}

function normalizeBangladeshPhone(value: string) {
  let digits = value.replace(/\D/g, "");

  if (digits.startsWith("880")) digits = digits.slice(3);
  if (digits.startsWith("0")) digits = digits.slice(1);

  return digits.slice(0, 10);
}

function validateBangladeshPhone(value: string) {
  return /^1[3-9]\d{8}$/.test(value);
}

function RegisterPageContent() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const selectedPlan: SelectedPlan =
    searchParams.get("plan") === "GROWTH" ? "GROWTH" : "STARTER";

  const checkoutAction =
    searchParams.get("action") === "PAY" ? "PAY" : "TRIAL";

  const requiresPayment =
    selectedPlan === "GROWTH" && checkoutAction === "PAY";

  const loginHref =
    selectedPlan === "GROWTH"
      ? `/login?plan=GROWTH&action=${checkoutAction}`
      : "/login";

  const [showPassword, setShowPassword] = useState(false);

  const {
    register,
    handleSubmit,
    setError,
    setValue,
    clearErrors,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: {
      country: "Bangladesh",
      phone: "",
    },
  });

  const phoneValue = watch("phone");

  const handlePhoneChange = (event: ChangeEvent<HTMLInputElement>) => {
    const formatted = normalizeBangladeshPhone(event.target.value);

    setValue("phone", formatted, {
      shouldDirty: true,
      shouldValidate: false,
    });

    clearErrors("phone");
  };

  async function onSubmit(values: FormData) {
    if (requiresPayment) {
      const requiredBillingFields = [
        ["phone", values.phone, "Phone number is required"],
        ["address", values.address, "Billing address is required"],
        ["city", values.city, "City is required"],
        ["postalCode", values.postalCode, "Postal code is required"],
        ["country", values.country, "Country is required"],
      ] as const;

      let hasBillingErrors = false;

      for (const [field, value, message] of requiredBillingFields) {
        if (!value?.trim()) {
          setError(field, { type: "manual", message });
          hasBillingErrors = true;
        }
      }

      if (values.phone && !validateBangladeshPhone(values.phone)) {
        setError("phone", {
          type: "manual",
          message: "Enter a valid Bangladesh mobile number.",
        });
        hasBillingErrors = true;
      }

      const exceedsLength =
        (values.phone && values.phone.length > 10) ||
        (values.address && values.address.length > 255) ||
        (values.city && values.city.length > 100) ||
        (values.postalCode && values.postalCode.length > 20) ||
        (values.country && values.country.length > 100);

      if (exceedsLength) {
        toast.error("One or more billing fields exceed the allowed length.");
        return;
      }

      if (hasBillingErrors) return;
    }

    try {
      const registrationPayload = {
        restaurantName: values.restaurantName,
        name: values.name,
        email: values.email,
        password: values.password,
      };

      await api.post<AuthResponse>(
        "/api/auth/register-owner",
        registrationPayload
      );

      toast.success(
        "Account created! Please check your email to verify your account."
      );

      const redirectParams = new URLSearchParams();
      redirectParams.set("email", values.email);

      if (selectedPlan === "GROWTH") {
        redirectParams.set("plan", "GROWTH");
        redirectParams.set("action", checkoutAction);

        if (requiresPayment) {
          redirectParams.set(
            "phone",
            values.phone ? `+880${values.phone}` : ""
          );
          redirectParams.set("address", values.address?.trim() || "");
          redirectParams.set("city", values.city?.trim() || "");
          redirectParams.set("postalCode", values.postalCode?.trim() || "");
          redirectParams.set("country", values.country?.trim() || "");
        }
      }

      // Store payment intent for post-verification redirect
      if (requiresPayment) {
        localStorage.setItem(
          "spiceroute:paymentIntent",
          JSON.stringify({
            plan: "GROWTH",
            action: "PAY",
            phone: values.phone ? `+880${values.phone}` : "",
            address: values.address?.trim() || "",
            city: values.city?.trim() || "",
            postalCode: values.postalCode?.trim() || "",
            country: values.country?.trim() || "",
          })
        );
      }

      router.push(`/verify-pending?${redirectParams.toString()}`);
    } catch (error) {
      const apiError = (error as AxiosError<ApiError>).response?.data;

      if (apiError?.errors) {
        Object.entries(apiError.errors).forEach(([field, message]) => {
          setError(field as keyof FormData, { message });
        });
      } else {
        toast.error(apiError?.error || "Registration failed");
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

        <div className="relative z-10 max-w-xl px-14 py-10 xl:px-20">
          <p className="mb-5 text-xs font-semibold tracking-[0.16em] text-[#438A3B]">
            START YOUR RESTAURANT JOURNEY
          </p>

          <h1 className="text-4xl font-semibold leading-[1.2] tracking-tight text-[#111827] xl:text-5xl">
            Better feedback.
            <br />
            Better decisions.
            <br />
            <span className="text-[#438A3B]">Better dining.</span>
          </h1>

          <p className="mt-6 max-w-md text-base leading-7 text-[#596273]">
            Bring every guest&apos;s voice into one place. Understand what
            works, improve what doesn&apos;t, and build experiences people
            remember.
          </p>

          <div className="mt-9 space-y-5">
            {steps.map(({ icon: Icon, title, description }) => (
              <div key={title} className="flex items-center gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#E5E7EB] bg-white text-[#438A3B]">
                  <Icon className="h-[18px] w-[18px]" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-[#1F2937]">
                    {title}
                  </p>
                  <p className="mt-0.5 text-xs text-[#6B7280]">
                    {description}
                  </p>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-9 max-w-md rounded-xl border border-[#E5E7EB] bg-white/70 p-5">
            <p className="mb-4 text-xs font-semibold uppercase tracking-wider text-[#6B7280]">
              Included for free
            </p>

            <div className="grid grid-cols-2 gap-x-4 gap-y-3">
              {benefits.map((item) => (
                <div key={item} className="flex items-start gap-2">
                  <CheckCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#438A3B]" />
                  <span className="text-xs leading-5 text-[#596273]">
                    {item}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="relative z-10 px-14 pb-8 text-sm text-[#6B7280] xl:px-20">
          © {new Date().getFullYear()} SpiceRoute. All rights reserved.
        </div>
      </aside>

      {/* Registration panel */}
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
            <span>Back to Home</span>
          </Link>
        </header>

        <div className="flex flex-1 items-center justify-center py-10">
          <div className="w-full max-w-[460px]">
            <div className="mb-8">
              <p className="mb-5 text-xs font-semibold tracking-[0.16em] text-[#59A653]">
                SPICEROUTE
                <span className="mx-2 text-[#C4C9D0]">/</span>
                <span className="text-[#9299A5]">CREATE ACCOUNT</span>
              </p>

              <h2 className="text-3xl font-semibold tracking-tight text-[#111827]">
                Create your account
              </h2>

              <p className="mt-3 text-[15px] leading-6 text-[#6B7280]">
                {requiresPayment
                  ? "Create your account and provide billing details to start your Growth subscription."
                  : selectedPlan === "GROWTH"
                    ? "Create your account to start your 14-day Growth trial."
                    : "Create your account and start using SpiceRoute for free."}
              </p>

              <p className="mt-4 text-xs font-semibold uppercase tracking-wider text-[#438A3B]">
                {selectedPlan === "GROWTH"
                  ? checkoutAction === "PAY"
                    ? "Growth subscription"
                    : "14-day Growth trial"
                  : "Get started for free"}
              </p>
            </div>

            <form
              onSubmit={handleSubmit(onSubmit)}
              noValidate
              className="space-y-5"
            >
              {textFields.map(({ name, label, placeholder, autoComplete, type, icon: Icon }) => (
                <FormField
                  key={name}
                  id={name}
                  label={label}
                  error={errors[name]?.message}
                >
                  <div className="relative">
                    <Icon className="absolute left-3.5 top-1/2 h-[18px] w-[18px] -translate-y-1/2 text-[#9CA3AF]" />
                    <Input
                      id={name}
                      type={type}
                      placeholder={placeholder}
                      autoComplete={autoComplete}
                      disabled={isSubmitting}
                      aria-invalid={!!errors[name]}
                      aria-describedby={errors[name] ? `${name}-error` : undefined}
                      className={`${inputClassName} pl-11`}
                      {...register(name)}
                    />
                  </div>
                </FormField>
              ))}

              <FormField
                id="password"
                label="Password"
                error={errors.password?.message}
              >
                <div className="relative">
                  <Input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    placeholder="At least 8 characters"
                    autoComplete="new-password"
                    disabled={isSubmitting}
                    aria-invalid={!!errors.password}
                    aria-describedby={errors.password ? "password-error" : undefined}
                    className={`${inputClassName} pr-11`}
                    {...register("password")}
                  />

                  <button
                    type="button"
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    aria-pressed={showPassword}
                    onClick={() => setShowPassword((value) => !value)}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#9CA3AF] transition hover:text-[#374151]"
                  >
                    {showPassword ? (
                      <EyeOff className="h-[18px] w-[18px]" />
                    ) : (
                      <Eye className="h-[18px] w-[18px]" />
                    )}
                  </button>
                </div>
              </FormField>

              {requiresPayment && (
                <section className="space-y-4 border-t border-[#EEF0F2] pt-6">
                  <div>
                    <h3 className="text-base font-semibold text-[#111827]">
                      Billing details
                    </h3>
                    <p className="mt-1 text-sm text-[#6B7280]">
                      Required to create your secure SSLCommerz checkout.
                    </p>
                  </div>

                  <FormField
                    id="phone"
                    label="Phone number"
                    error={errors.phone?.message}
                  >
                    <div className="relative">
                      <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-sm font-medium text-[#6B7280]">
                        +880
                      </span>
                      <Input
                        id="phone"
                        type="tel"
                        inputMode="numeric"
                        placeholder="1XXXXXXXXX"
                        autoComplete="tel-national"
                        maxLength={10}
                        value={phoneValue || ""}
                        onChange={handlePhoneChange}
                        disabled={isSubmitting}
                        aria-invalid={!!errors.phone}
                        aria-describedby={errors.phone ? "phone-error" : undefined}
                        className={`${inputClassName} pl-14`}
                      />
                    </div>
                  </FormField>

                  {billingFields.map(({ name, label, placeholder, autoComplete, maxLength, icon: Icon }) => (
                    <FormField
                      key={name}
                      id={name}
                      label={label}
                      error={errors[name]?.message}
                    >
                      <div className="relative">
                        <Icon className="absolute left-3.5 top-1/2 h-[18px] w-[18px] -translate-y-1/2 text-[#9CA3AF]" />
                        <Input
                          id={name}
                          type="text"
                          placeholder={placeholder}
                          autoComplete={autoComplete}
                          maxLength={maxLength}
                          disabled={isSubmitting}
                          aria-invalid={!!errors[name]}
                          aria-describedby={errors[name] ? `${name}-error` : undefined}
                          className={`${inputClassName} pl-11`}
                          {...register(name)}
                        />
                      </div>
                    </FormField>
                  ))}

                  <FormField
                    id="country"
                    label="Country"
                    error={errors.country?.message}
                  >
                    <div className="relative">
                      <Globe className="absolute left-3.5 top-1/2 h-[18px] w-[18px] -translate-y-1/2 text-[#9CA3AF]" />
                      <Input
                        id="country"
                        type="text"
                        placeholder="Country"
                        autoComplete="country-name"
                        maxLength={100}
                        disabled={isSubmitting}
                        aria-invalid={!!errors.country}
                        aria-describedby={errors.country ? "country-error" : undefined}
                        className={`${inputClassName} pl-11`}
                        {...register("country")}
                      />
                    </div>
                  </FormField>

                  <p className="text-xs leading-5 text-[#6B7280]">
                    Growth subscription: ৳999/month. Your plan activates
                    after successful payment verification.
                  </p>
                </section>
              )}

              <Button
                type="submit"
                disabled={isSubmitting}
                className={primaryButtonClassName}
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Creating account...
                  </>
                ) : (
                  <>
                    {selectedPlan === "GROWTH"
                      ? checkoutAction === "PAY"
                        ? "Create account & pay ৳999"
                        : "Create account & start trial"
                      : "Create your account"}
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </>
                )}
              </Button>
            </form>

            <div className="mt-8 border-t border-[#EEF0F2] pt-6 text-center">
              <p className="text-sm text-[#9CA3AF]">
                Already have an account?{" "}
                <Link
                  href={loginHref}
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

export default function RegisterPage() {
  return (
    <Suspense
      fallback={
        <main className="flex min-h-screen items-center justify-center bg-white px-6">
          <div className="flex flex-col items-center gap-4">
            <Image
              src="/spice-route-logo.webp"
              alt="SpiceRoute"
              width={150}
              height={48}
              priority
              className="h-auto w-[150px] object-contain"
            />
            <Loader2 className="h-5 w-5 animate-spin text-[#59A653]" />
            <p className="text-sm text-[#6B7280]">
              Loading registration...
            </p>
          </div>
        </main>
      }
    >
      <RegisterPageContent />
    </Suspense>
  );
}
