"use client";

import { Suspense, useState, type ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import { AxiosError } from "axios";
import {
  Eye,
  EyeOff,
  ArrowRight,
  CheckCircle,
  QrCode,
  GitBranch,
  Star,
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

const textFields = [
  {
    name: "restaurantName",
    label: "Restaurant name",
    placeholder: "Your restaurant name",
    autoComplete: "organization",
    type: "text",
  },
  {
    name: "name",
    label: "Your name",
    placeholder: "Enter your full name",
    autoComplete: "name",
    type: "text",
  },
  {
    name: "email",
    label: "Work email",
    placeholder: "you@restaurant.com",
    autoComplete: "email",
    type: "email",
  },
] as const;

const billingFields = [
  {
    name: "phone",
    label: "Phone number",
    placeholder: "1XXXXXXXXX",
    autoComplete: "tel-national",
    maxLength: 10,
  },
  {
    name: "address",
    label: "Billing address",
    placeholder: "Street address",
    autoComplete: "street-address",
    maxLength: 255,
  },
  {
    name: "city",
    label: "City",
    placeholder: "Your city",
    autoComplete: "address-level2",
    maxLength: 100,
  },
  {
    name: "postalCode",
    label: "Postal code",
    placeholder: "Postal code",
    autoComplete: "postal-code",
    maxLength: 20,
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
    <div className="space-y-1.5">
      <Label htmlFor={id}>{label}</Label>
      {children}
      {error && (
        <p className="text-xs" style={{ color: "var(--ds-red-text)" }}>
          {error}
        </p>
      )}
    </div>
  );
}

function normalizeBangladeshPhone(value: string) {
  let digits = value.replace(/\D/g, "");

  if (digits.startsWith("880")) {
    digits = digits.slice(3);
  }

  if (digits.startsWith("0")) {
    digits = digits.slice(1);
  }

  return digits.slice(0, 10);
}

function validateBangladeshPhone(value: string) {
  return /^1[3-9]\d{8}$/.test(value);
}

function RegisterPageContent() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const requestedPlan = searchParams.get("plan");
  const selectedPlan: SelectedPlan =
    requestedPlan === "GROWTH" ? "GROWTH" : "STARTER";

  const checkoutAction = searchParams.get("action") === "PAY" ? "PAY" : "TRIAL";

  const requiresPayment = selectedPlan === "GROWTH" && checkoutAction === "PAY";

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

  const handlePhoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const formatted = normalizeBangladeshPhone(e.target.value);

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
          setError(field, {
            type: "manual",
            message,
          });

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

      if (
        (values.phone && values.phone.length > 10) ||
        (values.address && values.address.length > 255) ||
        (values.city && values.city.length > 100) ||
        (values.postalCode && values.postalCode.length > 20) ||
        (values.country && values.country.length > 100)
      ) {
        toast.error("One or more billing fields exceed the allowed length.");
        return;
      }

      if (hasBillingErrors) {
        return;
      }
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
        registrationPayload,
      );

      toast.success(
        "Account created! Please check your email to verify your account.",
      );

      const redirectParams = new URLSearchParams();

      redirectParams.set("email", values.email);

      if (selectedPlan === "GROWTH") {
        redirectParams.set("plan", "GROWTH");
        redirectParams.set("action", checkoutAction);

        if (requiresPayment) {
          redirectParams.set(
            "phone",
            values.phone ? `+880${values.phone}` : "",
          );
          redirectParams.set("address", values.address?.trim() || "");
          redirectParams.set("city", values.city?.trim() || "");
          redirectParams.set("postalCode", values.postalCode?.trim() || "");
          redirectParams.set("country", values.country?.trim() || "");
        }
      }

      router.push(`/verify-pending?${redirectParams.toString()}`);
      return;
    } catch (err) {
      const apiError = (err as AxiosError<ApiError>).response?.data;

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
    <main className="min-h-screen flex" style={{ background: "var(--ds-bg)" }}>
      <aside
        className="hidden lg:flex lg:w-[46%] xl:w-5/12 flex-col justify-between relative overflow-hidden p-10 xl:p-14"
        style={{
          background: "var(--ds-sidebar)",
          borderRight: "1px solid var(--ds-border)",
        }}
      >
        <Link href="/" className="logo-link relative z-10 w-fit mb-10">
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
            style={{ color: "var(--ds-accent-text)" }}
          >
            Start your restaurant journey
          </p>

          <h1
            className="text-4xl xl:text-5xl font-bold leading-[1.15] tracking-tight"
            style={{ color: "var(--ds-text)" }}
          >
            Better feedback.
            <br />
            Better decisions.
            <br />
            <span style={{ color: "var(--ds-accent-text)" }}>
              Better dining.
            </span>
          </h1>

          <p
            className="mt-4 text-sm xl:text-base leading-relaxed"
            style={{ color: "var(--ds-text-2)", maxWidth: "22rem" }}
          >
            Bring every guest&apos;s voice into one place. Understand what
            works, improve what doesn&apos;t, and build experiences people
            remember.
          </p>

          <div className="mt-8 space-y-4">
            {steps.map(({ icon: Icon, title, description }) => (
              <div key={title} className="flex items-center gap-3">
                <div
                  className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0"
                  style={{
                    background: "var(--ds-elevated)",
                    color: "var(--ds-accent-text)",
                    border: "1px solid var(--ds-border)",
                  }}
                  aria-hidden="true"
                >
                  <Icon className="h-4 w-4" />
                </div>

                <div>
                  <p
                    className="text-xs font-semibold"
                    style={{ color: "var(--ds-text)" }}
                  >
                    {title}
                  </p>
                  <p
                    className="text-xs mt-0.5"
                    style={{ color: "var(--ds-text-3)" }}
                  >
                    {description}
                  </p>
                </div>
              </div>
            ))}
          </div>

          <div
            className="mt-8 rounded-lg p-4"
            style={{
              background: "rgba(255,255,255,0.02)",
              border: "1px solid var(--ds-border)",
            }}
          >
            <p
              className="text-xs font-semibold tracking-widest uppercase mb-3"
              style={{ color: "var(--ds-text-3)" }}
            >
              Included for free
            </p>

            <div className="space-y-2">
              {benefits.map((item) => (
                <div key={item} className="flex items-center gap-2">
                  <CheckCircle
                    className="h-3.5 w-3.5 shrink-0"
                    style={{ color: "var(--ds-accent-text)" }}
                  />
                  <span
                    className="text-xs"
                    style={{ color: "var(--ds-text-2)" }}
                  >
                    {item}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div
          className="relative z-10 flex justify-between text-xs"
          style={{ color: "var(--ds-text-3)" }}
        >
          <span>© {new Date().getFullYear()} SpiceRoute</span>
          <span>Built for better dining experiences.</span>
        </div>
      </aside>

      <section
        className="flex flex-1 flex-col justify-center items-center px-6 py-10 sm:px-10 relative"
        style={{ background: "var(--ds-bg)" }}
      >
        <div className="relative z-10 w-full max-w-[460px]">
          <Link
            href="/"
            className="logo-link lg:hidden flex justify-center mb-8"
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

          <div className="mb-7">
            <p
              className="text-[11px] font-semibold tracking-widest uppercase mb-3"
              style={{ color: "var(--ds-accent-text)" }}
            >
              {selectedPlan === "GROWTH"
                ? checkoutAction === "PAY"
                  ? "Growth subscription"
                  : "14-day Growth trial"
                : "Get started for free"}
            </p>

            <h2
              className="text-2xl sm:text-[28px] font-bold tracking-tight"
              style={{ color: "var(--ds-text)" }}
            >
              Create your account
            </h2>

            <div className="flex items-center gap-2 mt-3">
              <Link
                href="/"
                className="flex items-center gap-1 text-sm font-medium transition-colors"
                style={{ color: "var(--ds-accent-text)" }}
              >
                <span className="text-xs">←</span> Back to Home
              </Link>
            </div>

            <p className="text-sm mt-2" style={{ color: "var(--ds-text-2)" }}>
              {requiresPayment
                ? "Create your account and provide billing details to start your Growth subscription."
                : selectedPlan === "GROWTH"
                  ? "Create your account to start your 14-day Growth trial."
                  : "Create your account and start using SpiceRoute for free."}
            </p>
          </div>

           <form
             onSubmit={handleSubmit(onSubmit)}
             className="space-y-5"
             noValidate
           >
             {textFields.map((field) => (
               <FormField
                 key={field.name}
                 id={field.name}
                 label={field.label}
                 error={errors[field.name]?.message}
               >
                 <Input
                   id={field.name}
                   type={field.type || "text"}
                   placeholder={field.placeholder}
                   autoComplete={field.autoComplete}
                   {...register(field.name)}
                   aria-invalid={!!errors[field.name]}
                   className={`h-11 ${errors[field.name] ? "border-[var(--ds-red)]" : ""}`}
                 />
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
                  {...register("password")}
                  aria-invalid={!!errors.password}
                  className={`h-11 pr-11 ${
                    errors.password ? "border-[var(--ds-red)]" : ""
                  }`}
                />

                <button
                  type="button"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  aria-pressed={showPassword}
                  onClick={() => setShowPassword((v) => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 hover:opacity-80 transition-opacity"
                  style={{ color: "var(--ds-text-3)" }}
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              </div>
            </FormField>

            {requiresPayment && (
              <section
                className="space-y-4 pt-4 mt-4"
                style={{ borderTop: "1px solid var(--ds-border)" }}
              >
                <div>
                  <h3
                    className="text-sm font-semibold"
                    style={{ color: "var(--ds-text)" }}
                  >
                    Billing details
                  </h3>
                  <p
                    className="text-xs mt-1"
                    style={{ color: "var(--ds-text-3)" }}
                  >
                    Required to create your secure SSLCommerz checkout.
                  </p>
                </div>

                {billingFields.map((field) => (
                  <FormField
                    key={field.name}
                    id={field.name}
                    label={field.label}
                    error={errors[field.name]?.message}
                  >
                    {field.name === "phone" ? (
                      <div className="relative">
                        <span
                          className="absolute left-3 top-1/2 -translate-y-1/2 text-xs font-medium"
                          style={{ color: "var(--ds-text-3)" }}
                        >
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
                          aria-invalid={!!errors.phone}
                          className={`h-11 pl-14 ${
                            errors.phone ? "border-[var(--ds-red)]" : ""
                          }`}
                        />
                      </div>
                    ) : (
                      <Input
                        id={field.name}
                        type="text"
                        placeholder={field.placeholder}
                        autoComplete={field.autoComplete}
                        maxLength={field.maxLength}
                        {...register(field.name)}
                        aria-invalid={!!errors[field.name]}
                        className={`h-11 ${
                          errors[field.name] ? "border-[var(--ds-red)]" : ""
                        }`}
                      />
                    )}
                  </FormField>
                ))}

                <FormField
                  id="country"
                  label="Country"
                  error={errors.country?.message}
                >
                  <Input
                    id="country"
                    type="text"
                    placeholder="Country"
                    autoComplete="country-name"
                    maxLength={100}
                    {...register("country")}
                    aria-invalid={!!errors.country}
                    className={`h-11 ${
                      errors.country ? "border-[var(--ds-red)]" : ""
                    }`}
                  />
                </FormField>

                <p className="text-xs" style={{ color: "var(--ds-text-3)" }}>
                  Growth subscription: ৳999/month. Your plan activates after
                  successful payment verification.
                </p>
              </section>
            )}

            <Button
              type="submit"
              disabled={isSubmitting}
              className="w-full h-11 font-semibold text-sm mt-2 transition-all duration-200"
              style={{
                background: "var(--ds-accent)",
                color: "#fff",
                boxShadow: "0 0 0 0 var(--ds-accent)",
                transition:
                  "transform 0.2s ease, box-shadow 0.2s ease, background 0.2s ease",
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.boxShadow =
                  "0 0 0 4px rgba(122, 14, 34, 0.3)";
                e.currentTarget.style.transform = "translateY(-1px)";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.boxShadow = "0 0 0 0 var(--ds-accent)";
                e.currentTarget.style.transform = "translateY(0)";
              }}
            >
              {isSubmitting ? (
                <>
                  <span className="h-4 w-4 rounded-full border-2 border-white/30 border-t-white animate-spin mr-2" />
                  Creating account…
                </>
              ) : (
                <>
                  {selectedPlan === "GROWTH"
                    ? checkoutAction === "PAY"
                      ? "Create account & pay ৳999"
                      : "Create account & start trial"
                    : "Create your account"}
                  <ArrowRight className="h-4 w-4 ml-2" />
                </>
              )}
            </Button>
          </form>

          <div
            className="mt-6 pt-5 text-center"
            style={{ borderTop: "1px solid var(--ds-border)" }}
          >
            <p className="text-sm" style={{ color: "var(--ds-text-3)" }}>
              Already have an account?{" "}
              <Link
                href={loginHref}
                className="font-semibold hover:underline"
                style={{ color: "var(--ds-accent-text)" }}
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

export default function RegisterPage() {
  return (
    <Suspense
      fallback={
        <main
          className="min-h-screen flex"
          style={{ background: "var(--ds-bg)" }}
        >
          <section
            className="flex flex-1 flex-col justify-center items-center px-6 py-10 sm:px-10 relative"
            style={{ background: "var(--ds-bg)" }}
          >
            <div className="relative z-10 w-full max-w-[460px]">
              <Link
                href="/"
                className="logo-link flex items-center justify-center mb-8"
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
                className="flex items-center gap-1 text-sm font-medium transition-colors justify-center mb-8"
                style={{ color: "var(--ds-accent-text)" }}
              >
                <span className="text-xs">←</span> Back to Home
              </div>

              <div className="text-center" style={{ color: "var(--ds-text)" }}>
                <p className="text-base">Loading registration…</p>
              </div>
            </div>
          </section>
        </main>
      }
    >
      <RegisterPageContent />
    </Suspense>
  );
}
