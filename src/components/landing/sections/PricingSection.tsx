import { Fragment } from "react";
import Link from "next/link";
import { Check, Minus, ArrowRight } from "lucide-react";

const plans = [
  {
    name: "Starter",
    audience: "For individual restaurants getting started",
    price: "৳0",
    period: "/forever",
    description: "Start collecting guest feedback without a subscription.",
    cta: "Start Free",
    href: "/register",
    popular: false,
    features: [
      "1 branch",
      "Up to 10 tables",
      "QR code feedback collection",
      "Guest feedback in Bengali and English",
      "Basic rating analytics",
      "Restaurant dashboard",
    ],
  },
  {
    name: "Growth",
    audience: "For growing restaurant groups",
    price: "৳999",
    period: "/month",
    description: "Manage up to five branches with unlimited tables and manager accounts.",
    cta: "Start 14-Day Free Trial",
    href: "/register",
    popular: true,
    features: [
      "Up to 5 branches",
      "Unlimited tables",
      "Unlimited manager accounts",
      "QR code feedback collection",
      "Guest feedback in Bengali and English",
      "Feedback analytics",
      "Feedback summaries",
      "QR code downloads (PNG and PDF)",
      "Restaurant branding and logo",
    ],
  },
  {
    name: "Enterprise",
    audience: "For larger restaurant chains and franchises",
    price: "৳2,999",
    period: "/month",
    description: "Higher operating limits for larger restaurant businesses.",
    cta: null,
    href: null,
    popular: false,
    features: [
      "Unlimited branches",
      "Unlimited tables",
      "Unlimited manager accounts",
      "QR code feedback collection",
      "Guest feedback in Bengali and English",
      "Feedback analytics",
      "Feedback summaries",
      "QR code downloads (PNG and PDF)",
      "Restaurant branding and logo",
    ],
  },
];

const comparisonGroups = [
  {
    title: "Feedback",
    rows: [
      {
        feature: "QR code feedback collection",
        starter: true,
        growth: true,
        enterprise: true,
      },
      {
        feature: "Bengali and English feedback",
        starter: true,
        growth: true,
        enterprise: true,
      },
      {
        feature: "Rating analytics",
        starter: true,
        growth: true,
        enterprise: true,
      },
      {
        feature: "Feedback summaries",
        starter: false,
        growth: true,
        enterprise: true,
      },
    ],
  },
  {
    title: "Business limits",
    rows: [
      {
        feature: "Branches",
        starter: "1",
        growth: "Up to 5",
        enterprise: "Unlimited",
      },
      {
        feature: "Tables",
        starter: "Up to 10",
        growth: "Unlimited",
        enterprise: "Unlimited",
      },
      {
        feature: "Manager accounts",
        starter: "—",
        growth: "Unlimited",
        enterprise: "Unlimited",
      },
    ],
  },
  {
    title: "Management and branding",
    rows: [
      {
        feature: "QR code downloads",
        starter: "PNG",
        growth: "PNG and PDF",
        enterprise: "PNG and PDF",
      },
      {
        feature: "Restaurant branding and logo",
        starter: false,
        growth: true,
        enterprise: true,
      },
    ],
  },
];

type Entitlement = boolean | string;

function FeatureValue({ value }: { value: Entitlement }) {
  if (value === true) {
    return (
      <span
        className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-[#EAF4E8] text-[#347D2D]"
        aria-label="Included"
        title="Included"
      >
        <Check size={15} strokeWidth={2.5} />
      </span>
    );
  }

  if (value === false) {
    return (
      <span
        className="inline-flex h-6 w-6 items-center justify-center text-[#AFAFAF]"
        aria-label="Not included"
        title="Not included"
      >
        <Minus size={15} />
      </span>
    );
  }

  return (
    <span className="text-sm font-medium text-[#222222]">{value}</span>
  );
}

export default function PricingSection() {
  return (
    <section
      id="pricing"
      className="relative isolate overflow-hidden border-b border-[#AFAFAF] bg-[#F2F2F2] py-14 sm:py-16 lg:py-20"
    >

      {/* Content uses the same centered frame */}
      <div className="relative z-10 mx-auto w-full max-w-[1360px] px-5 sm:px-8">
        {/* Section heading */}
        <div className="mx-auto mb-12 max-w-2xl text-center sm:mb-16">
          <p className="mb-4 font-mono text-xs font-medium uppercase tracking-[0.18em] text-[#53A548]">
            [ SIMPLE, TRANSPARENT PRICING ]
          </p>

          <h2 className="text-3xl font-semibold leading-[1.12] tracking-[-0.04em] text-[#111111] sm:text-4xl lg:text-[2.75rem]">
            Choose a plan that
            <br className="hidden sm:block" /> grows with your restaurant.
          </h2>

          <p className="mx-auto mt-5 max-w-xl text-sm leading-7 text-[#555555] sm:text-base">
            Every plan includes QR feedback collection and a restaurant dashboard.
            Growth and Enterprise add more branches, unlimited tables and
            feedback summaries.
          </p>
        </div>

        {/* Plan cards */}
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3 lg:gap-6">
          {plans.map((plan) => (
            <article
              key={plan.name}
              className={`relative flex flex-col border bg-white p-6 sm:p-7 ${
                plan.popular
                  ? "border-[#53A548] ring-1 ring-[#53A548]"
                  : "border-[#D0D0D0]"
              }`}
            >
              {plan.popular && (
                <div className="absolute -top-px left-6 -translate-y-1/2 bg-[#53A548] px-3 py-1 font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-white">
                  Most popular
                </div>
              )}

              <div className="border-b border-[#E2E2E2] pb-6">
                <h3 className="text-xl font-semibold text-[#111111]">
                  {plan.name}
                </h3>

                <p className="mt-2 min-h-5 text-sm text-[#666666]">
                  {plan.audience}
                </p>

                <div className="mt-7 flex items-baseline gap-1">
                  <span className="text-4xl font-semibold tracking-tight text-[#111111] sm:text-5xl">
                    {plan.price}
                  </span>
                  <span className="text-sm text-[#777777]">
                    {plan.period}
                  </span>
                </div>

                <p className="mt-4 min-h-12 text-sm leading-6 text-[#555555]">
                  {plan.description}
                </p>

                {plan.cta && plan.href ? (
                  <Link
                    href={plan.href}
                    className={`mt-6 flex min-h-12 w-full items-center justify-center gap-2 px-5 text-sm font-semibold transition-colors ${
                      plan.popular
                        ? "bg-[#53A548] text-white hover:bg-[#438D39]"
                        : "border border-[#222222] bg-white text-[#111111] hover:bg-[#F2F2F2]"
                    }`}
                  >
                    {plan.cta}
                    <ArrowRight size={16} />
                  </Link>
                ) : (
                  <div className="mt-6 flex min-h-12 w-full items-center justify-center border border-[#D0D0D0] bg-[#F7F7F7] px-4 text-center text-xs font-medium text-[#666666]">
                    Enterprise self-service checkout is not available yet.
                  </div>
                )}

                {/* Growth payment link only */}
                {plan.name === "Growth" && (
                  <Link
                    href="/register?plan=GROWTH&action=PAY"
                    className="mt-3 flex items-center justify-center gap-2 text-sm font-medium text-[#333333] underline underline-offset-4 transition-colors hover:text-[#53A548]"
                  >
                    Pay Now — ৳999/month
                    <ArrowRight size={14} />
                  </Link>
                )}
              </div>

              <div className="flex-1 pt-6">
                <p className="mb-5 font-mono text-[10px] font-semibold uppercase tracking-[0.15em] text-[#777777]">
                  WHAT IS INCLUDED
                </p>

                <ul className="space-y-3.5">
                  {plan.features.map((feature) => (
                    <li
                      key={feature}
                      className="flex items-start gap-3 text-sm leading-5 text-[#333333]"
                    >
                      <span className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-[#EAF4E8] text-[#347D2D]">
                        <Check size={11} strokeWidth={2.8} />
                      </span>
                      {feature}
                    </li>
                  ))}
                </ul>
              </div>
            </article>
          ))}
        </div>

        {/* Comparison table */}
        <div className="mt-20 sm:mt-24">
          <div className="mb-8">
            <p className="mb-3 font-mono text-xs font-medium uppercase tracking-[0.16em] text-[#53A548]">
              [ PLAN COMPARISON ]
            </p>

            <h3 className="text-2xl font-semibold tracking-tight text-[#111111] sm:text-3xl">
              Compare plans
            </h3>

            <p className="mt-3 text-sm leading-6 text-[#666666]">
              A closer look at what each plan includes.
            </p>
          </div>

          <div className="overflow-x-auto border border-[#D0D0D0] bg-white">
            <table className="w-full min-w-[650px] border-collapse text-left">
              <thead>
                <tr className="border-b border-[#D0D0D0] bg-[#F7F7F7]">
                  <th className="w-[40%] px-5 py-5 text-xs font-semibold uppercase tracking-wider text-[#555555] sm:px-7">
                    Feature
                  </th>
                  <th className="px-4 py-5 text-center text-sm font-semibold text-[#111111]">
                    Starter
                  </th>
                  <th className="bg-[#F1F7EF] px-4 py-5 text-center text-sm font-semibold text-[#347D2D]">
                    Growth
                  </th>
                  <th className="px-4 py-5 text-center text-sm font-semibold text-[#111111]">
                    Enterprise
                  </th>
                </tr>
              </thead>

              <tbody>
                {comparisonGroups.map((group) => (
                  <Fragment key={group.title}>
                    <tr className="border-y border-[#E2E2E2] bg-[#F7F7F7]">
                      <td
                        colSpan={4}
                        className="px-5 py-3 font-mono text-[10px] font-semibold uppercase tracking-[0.15em] text-[#777777] sm:px-7"
                      >
                        {group.title}
                      </td>
                    </tr>

                    {group.rows.map((row) => (
                      <tr
                        key={row.feature}
                        className="border-b border-[#EEEEEE] last:border-b-0"
                      >
                        <td className="px-5 py-4 text-sm text-[#333333] sm:px-7">
                          {row.feature}
                        </td>

                        <td className="px-4 py-4 text-center">
                          <FeatureValue value={row.starter} />
                        </td>

                        <td className="bg-[#F8FBF7] px-4 py-4 text-center">
                          <FeatureValue value={row.growth} />
                        </td>

                        <td className="px-4 py-4 text-center">
                          <FeatureValue value={row.enterprise} />
                        </td>
                      </tr>
                    ))}
                  </Fragment>
                ))}
              </tbody>
            </table>
          </div>

          <p className="mt-4 text-xs leading-5 text-[#777777]">
            All prices are in Bangladeshi Taka (BDT). Growth is billed monthly
            after the 14-day free trial. Enterprise self-service checkout is not
            currently available.
          </p>
        </div>
      </div>
    </section>
  );
}
