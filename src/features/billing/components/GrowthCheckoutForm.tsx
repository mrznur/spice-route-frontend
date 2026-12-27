"use client";

import { useState } from "react";
import { AxiosError } from "axios";
import { toast } from "sonner";

import { api } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { Button } from "@/components/ui/button";
import type { ApiError } from "@/types";

interface CheckoutResponse {
  paymentId: string;
  transactionId: string;
  amountBdt: number;
  currency: string;
  status: string;
  gatewayPageUrl: string;
}

interface CheckoutForm {
  phone: string;
  address: string;
  city: string;
  postalCode: string;
  country: string;
}

interface StoredCheckout {
  key: string;
  fingerprint: string;
  paymentId?: string;
}

const initialValues: CheckoutForm = {
  phone: "",
  address: "",
  city: "",
  postalCode: "",
  country: "Bangladesh",
};

function getStorageKey(userId: string, restaurantId: string): string {
  return `spiceroute:growth-checkout:${userId}:${restaurantId}`;
}

async function fingerprintBillingDetails(
  values: CheckoutForm,
): Promise<string> {
  const normalized = JSON.stringify({
    phone: values.phone.trim(),
    address: values.address.trim(),
    city: values.city.trim(),
    postalCode: values.postalCode.trim(),
    country: values.country.trim(),
  });

  const digest = await crypto.subtle.digest(
    "SHA-256",
    new TextEncoder().encode(normalized),
  );

  return Array.from(new Uint8Array(digest))
    .map((byte) => byte.toString(16).padStart(2, "0"))
    .join("");
}

export function GrowthCheckoutForm({ monthlyPriceBdt }: { monthlyPriceBdt: number }) {
  const { user, isLoading } = useAuth();

  const [values, setValues] = useState(initialValues);
  const [submitting, setSubmitting] = useState(false);

  function updateField(field: keyof CheckoutForm, value: string) {
    setValues((current) => ({ ...current, [field]: value }));
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (submitting || isLoading) return;

    if (!user?.id || !user.restaurantId) {
      toast.error(
        "Your account session is not ready. Please refresh and try again.",
      );
      return;
    }

    setSubmitting(true);

    try {
      const storageKey = getStorageKey(user.id, user.restaurantId);
      const fingerprint = await fingerprintBillingDetails(values);

      let stored: StoredCheckout | null = null;

      const existing = localStorage.getItem(storageKey);

      if (existing) {
        try {
          const parsed: unknown = JSON.parse(existing);

          if (
            typeof parsed !== "object" ||
            parsed === null ||
            !("key" in parsed) ||
            !("fingerprint" in parsed) ||
            typeof parsed.key !== "string" ||
            typeof parsed.fingerprint !== "string"
          ) {
            throw new Error("Invalid stored checkout record.");
          }

          stored = parsed as StoredCheckout;
        } catch {
          throw new Error(
            "An earlier checkout record could not be read. Please contact support before starting another payment.",
          );
        }

        if (stored.fingerprint !== fingerprint) {
          throw new Error(
            "An earlier checkout is unresolved. Use the original billing details to recover it before changing them.",
          );
        }
      } else {
        stored = {
          key: crypto.randomUUID(),
          fingerprint,
        };

        // Persist before sending the payment request.
        localStorage.setItem(storageKey, JSON.stringify(stored));
      }

      let response = await api.post<CheckoutResponse>(
        "/api/payments/checkout/growth",
        values,
        {
          headers: {
            "Idempotency-Key": stored.key,
          },
        },
      );

      // A saved idempotency key can belong to an attempt that failed while
      // the customer was away at the gateway. Retry once with a fresh key so
      // the owner does not need to submit the form twice.
      if (response.data.status === "FAILED") {
        localStorage.removeItem(storageKey);
        stored = {
          key: crypto.randomUUID(),
          fingerprint,
        };
        localStorage.setItem(storageKey, JSON.stringify(stored));

        response = await api.post<CheckoutResponse>(
          "/api/payments/checkout/growth",
          values,
          {
            headers: {
              "Idempotency-Key": stored.key,
            },
          },
        );
      }

      const checkout = response.data;
      // Save the backend payment ID so this attempt can be correlated
      // with payment history if the browser reloads or recovery is needed.
      if (checkout.paymentId) {
        stored.paymentId = checkout.paymentId;
        localStorage.setItem(storageKey, JSON.stringify(stored));
      }

      if (checkout.status === "FAILED") {
        localStorage.removeItem(storageKey);
        throw new Error(
          "The previous payment attempt failed. You can try again.",
        );
      }

      if (checkout.status === "VALID") {
        localStorage.removeItem(storageKey);
        window.location.assign("/dashboard?payment=success");
        return;
      }

      if (checkout.status === "REVIEW_REQUIRED") {
        localStorage.removeItem(storageKey);
        window.location.assign("/dashboard?payment=review");
        return;
      }

      if (checkout.status !== "PENDING") {
        throw new Error(
          `Unexpected payment status: ${checkout.status}. The checkout record has been preserved.`,
        );
      }

      if (!checkout.gatewayPageUrl) {
        throw new Error(
          "The payment is still pending, but no gateway URL was returned. Your checkout record has been preserved. Please retry using the same billing details.",
        );
      }

      window.location.assign(checkout.gatewayPageUrl);
    } catch (error) {
      const axiosError = error as AxiosError<ApiError>;

      const message =
        axiosError.response?.data?.error ||
        (error instanceof Error
          ? error.message
          : "Unable to start payment. Please try again.");

      toast.error(message);
      setSubmitting(false);
    }
  }

  const inputClass =
    "w-full h-10 rounded-md px-3 text-sm outline-none focus:ring-1 focus:ring-[var(--ds-accent)]";

  const inputStyle = {
    background: "var(--ds-bg)",
    color: "var(--ds-text)",
    border: "1px solid var(--ds-border)",
  };

  return (
    <section
      id="growth-checkout"
      className="rounded-md overflow-hidden"
      style={{
        background: "var(--ds-surface)",
        border: "1px solid var(--ds-border)",
      }}
    >
      <div
        className="px-5 py-4"
        style={{ borderBottom: "1px solid var(--ds-border)" }}
      >
        <div className="flex items-center gap-2">
          <h2
            className="text-sm font-semibold"
            style={{ color: "var(--ds-text)" }}
          >
            Upgrade to Growth
          </h2>
          <span
            className="text-[10px] rounded px-2 py-0.5"
            style={{
              background: "var(--ds-accent-muted)",
              color: "var(--ds-accent-text)",
            }}
          >
            ৳{monthlyPriceBdt.toLocaleString('en-BD')} / month
          </span>
        </div>

        <p className="text-xs mt-1" style={{ color: "var(--ds-text-3)" }}>
          Enter your billing contact details to continue to secure payment. Your
          subscription activates only after payment verification.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="p-5 space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <label className="space-y-1.5">
            <span
              className="text-xs font-medium"
              style={{ color: "var(--ds-text-2)" }}
            >
              Phone number
            </span>
            <input
              className={inputClass}
              style={inputStyle}
              type="tel"
              autoComplete="tel"
              required
              maxLength={30}
              value={values.phone}
              onChange={(event) => updateField("phone", event.target.value)}
              placeholder="+8801XXXXXXXXX"
            />
          </label>

          <label className="space-y-1.5">
            <span
              className="text-xs font-medium"
              style={{ color: "var(--ds-text-2)" }}
            >
              Country
            </span>
            <input
              className={inputClass}
              style={inputStyle}
              required
              maxLength={100}
              autoComplete="country-name"
              value={values.country}
              onChange={(event) => updateField("country", event.target.value)}
            />
          </label>
        </div>

        <label className="block space-y-1.5">
          <span
            className="text-xs font-medium"
            style={{ color: "var(--ds-text-2)" }}
          >
            Billing address
          </span>
          <input
            className={inputClass}
            style={inputStyle}
            required
            maxLength={255}
            autoComplete="street-address"
            value={values.address}
            onChange={(event) => updateField("address", event.target.value)}
            placeholder="Street address"
          />
        </label>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <label className="space-y-1.5">
            <span
              className="text-xs font-medium"
              style={{ color: "var(--ds-text-2)" }}
            >
              City
            </span>
            <input
              className={inputClass}
              style={inputStyle}
              required
              maxLength={100}
              autoComplete="address-level2"
              value={values.city}
              onChange={(event) => updateField("city", event.target.value)}
              placeholder="Dhaka"
            />
          </label>

          <label className="space-y-1.5">
            <span
              className="text-xs font-medium"
              style={{ color: "var(--ds-text-2)" }}
            >
              Postal code
            </span>
            <input
              className={inputClass}
              style={inputStyle}
              required
              maxLength={20}
              autoComplete="postal-code"
              value={values.postalCode}
              onChange={(event) =>
                updateField("postalCode", event.target.value)
              }
              placeholder="1212"
            />
          </label>
        </div>

        <div
          className="rounded-md p-3 text-xs"
          style={{
            background: "var(--ds-hover)",
            color: "var(--ds-text-2)",
          }}
        >
          You will be redirected to SSLCommerz to complete payment. SpiceRoute
          does not collect or store your card details.
        </div>

        <Button
          type="submit"
          disabled={submitting || isLoading || !user?.restaurantId}
          loading={submitting}
          className="w-full sm:w-auto"
        >
          Continue to secure payment · ৳{monthlyPriceBdt.toLocaleString('en-BD')}
        </Button>
      </form>
    </section>
  );
}
