
'use client';

import { Fragment, useState } from 'react';
import Link from 'next/link';
import {
  Check,
  X,
  Gift,
  Zap,
  Crown,
  ChevronDown,
  QrCode,
  BarChart3,
  Languages,
  Building2,
} from 'lucide-react';

type Plan = {
  id: string;
  name: string;
  tagline: string;
  price: string;
  period: string;
  description: string;
  cta?: string;
  href?: string;
  secondaryCta?: string;
  secondaryHref?: string;
  icon: typeof Gift;
  featured: boolean;
  features: string[];
};

type ComparisonRow = {
  label: string;
  starter: boolean | string;
  growth: boolean | string;
  enterprise: boolean | string;
};

type ComparisonGroup = {
  category: string;
  rows: ComparisonRow[];
};

const plans: Plan[] = [
  {
    id: 'starter',
    name: 'Starter',
    tagline: 'For individual restaurants getting started',
    price: '৳0',
    period: '/forever',
    description: 'Start collecting guest feedback without a subscription.',
    cta: 'Start Free',
    href: '/register?plan=STARTER',
    icon: Gift,
    featured: false,
    features: [
      '1 branch',
      'Up to 10 tables',
      'QR code feedback collection',
      'Guest feedback in Bengali and English',
      'Basic rating analytics',
      'Restaurant dashboard',
    ],
  },
  {
    id: 'growth',
    name: 'Growth',
    tagline: 'For growing restaurant groups',
    price: '৳999',
    period: '/month',
    description: 'Manage multiple branches and get deeper feedback insights.',
    cta: 'Start 14-Day Free Trial',
    href: '/register?plan=GROWTH&action=TRIAL',
    secondaryCta: 'Pay Now — ৳999/month',
    secondaryHref: '/register?plan=GROWTH&action=PAY',
    icon: Zap,
    featured: true,
    features: [
      'Up to 5 branches',
      'Unlimited tables',
      'Unlimited manager accounts',
      'QR code feedback collection',
      'Guest feedback in Bengali and English',
      'Feedback analytics',
      'AI-powered feedback summaries',
      'QR code downloads (PNG and PDF)',
      'Restaurant branding and logo',
    ],
  },
  {
    id: 'enterprise',
    name: 'Enterprise',
    tagline: 'For larger restaurant chains and franchises',
    price: '৳2,999',
    period: '/month',
    description: 'Higher operating limits for larger restaurant businesses.',
    icon: Crown,
    featured: false,
    features: [
      'Unlimited branches',
      'Unlimited tables',
      'Unlimited manager accounts',
      'QR code feedback collection',
      'Guest feedback in Bengali and English',
      'Feedback analytics',
      'AI-powered feedback summaries',
      'QR code downloads (PNG and PDF)',
      'Restaurant branding and logo',
    ],
  },
];

const comparison: ComparisonGroup[] = [
  {
    category: 'Feedback',
    rows: [
      {
        label: 'QR code feedback collection',
        starter: true,
        growth: true,
        enterprise: true,
      },
      {
        label: 'Bengali and English feedback',
        starter: true,
        growth: true,
        enterprise: true,
      },
      {
        label: 'Rating analytics',
        starter: true,
        growth: true,
        enterprise: true,
      },
      {
        label: 'AI feedback summaries',
        starter: false,
        growth: true,
        enterprise: true,
      },
    ],
  },
  {
    category: 'Business limits',
    rows: [
      {
        label: 'Branches',
        starter: '1',
        growth: 'Up to 5',
        enterprise: 'Unlimited',
      },
      {
        label: 'Tables',
        starter: 'Up to 10',
        growth: 'Unlimited',
        enterprise: 'Unlimited',
      },
      {
        label: 'Manager accounts',
        starter: 'None',
        growth: 'Unlimited',
        enterprise: 'Unlimited',
      },
    ],
  },
  {
    category: 'Management and branding',
    rows: [
      {
        label: 'QR code downloads',
        starter: 'PNG',
        growth: 'PNG and PDF',
        enterprise: 'PNG and PDF',
      },
      {
        label: 'Restaurant branding and logo',
        starter: false,
        growth: true,
        enterprise: true,
      },
    ],
  },
];

const faqs = [
  {
    question: 'What is included in the Starter plan?',
    answer:
      'Starter is free and supports one branch with up to ten tables. You can collect guest feedback through QR codes and view basic rating analytics.',
  },
  {
    question: 'How does the Growth free trial work?',
    answer:
      'Growth includes a 14-day trial. You can select the free-trial option during registration or choose the Pay Now option.',
  },
  {
    question: 'Can I manage multiple restaurant branches?',
    answer:
      'Yes. Growth supports up to five branches, while Enterprise supports unlimited branches.',
  },
  {
    question: 'Are there limits on tables and manager accounts?',
    answer:
      'Starter supports up to ten tables and does not include manager accounts. Growth and Enterprise support unlimited tables and manager accounts.',
  },
  {
    question: 'What happens when I reach my plan limits?',
    answer:
      'The platform enforces your plan limits. You will need to upgrade to a plan with higher limits before adding more resources.',
  },
  {
    question: 'Can I use AI-powered feedback summaries?',
    answer:
      'AI-powered feedback summaries are included in Growth and Enterprise. Availability depends on the AI service configuration.',
  },
];

const productHighlights = [
  { icon: QrCode, label: 'QR feedback collection' },
  { icon: Languages, label: 'Bengali and English' },
  { icon: BarChart3, label: 'Feedback analytics' },
  { icon: Building2, label: 'Multi-branch management' },
];

export function PricingSection() {
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  return (
    <section
      id="pricing"
      className="relative py-20 lg:py-28"
      style={{
        background: 'var(--ds-surface)',
        borderTop: '1px solid var(--ds-border)',
        borderBottom: '1px solid var(--ds-border)',
      }}
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Heading */}
        <div className="mb-14 text-center">
          <p
            className="mb-3 text-xs font-semibold uppercase tracking-widest"
            style={{ color: 'var(--ds-accent-text)' }}
          >
            Simple, transparent pricing
          </p>

          <h2
            className="text-3xl font-bold leading-tight sm:text-4xl lg:text-5xl"
            style={{ color: 'var(--ds-text)' }}
          >
            Choose the plan that fits your{' '}
            <span style={{ color: 'var(--ds-accent-text)' }}>business</span>
          </h2>

          <p
            className="mx-auto mt-4 max-w-2xl text-base sm:text-lg"
            style={{ color: 'var(--ds-text-2)' }}
          >
            Start free. Upgrade as your restaurant business grows.
          </p>
        </div>

        {/* Pricing cards */}
        <div className="grid grid-cols-1 items-stretch gap-6 md:grid-cols-3">
          {plans.map((plan) => {
            const Icon = plan.icon;

            return (
              <article
                key={plan.id}
                className="relative flex flex-col overflow-hidden rounded-xl"
                style={{
                  background: plan.featured
                    ? 'var(--ds-elevated)'
                    : 'var(--ds-bg)',
                  border: `1px solid ${
                    plan.featured ? 'var(--ds-accent)' : 'var(--ds-border)'
                  }`,
                  boxShadow: plan.featured
                    ? '0 12px 40px rgba(122, 14, 34, 0.18)'
                    : '0 4px 24px rgba(0,0,0,0.12)',
                }}
              >
                <div
                  className="h-1 w-full"
                  style={{
                    background: plan.featured
                      ? 'linear-gradient(90deg, var(--ds-accent), var(--ds-orange))'
                      : 'var(--ds-border-2)',
                  }}
                />

                <div className="flex flex-1 flex-col p-6 sm:p-7">
                  {plan.featured && (
                    <span
                      className="mb-5 self-start rounded px-3 py-1 text-[10px] font-bold uppercase tracking-wider"
                      style={{
                        background: 'var(--ds-accent-muted)',
                        color: 'var(--ds-accent-text)',
                      }}
                    >
                      Most popular
                    </span>
                  )}

                  <div className="mb-4 flex items-center gap-3">
                    <div
                      className="flex h-10 w-10 items-center justify-center rounded-lg"
                      style={{
                        background: plan.featured
                          ? 'var(--ds-accent-muted)'
                          : 'var(--ds-surface)',
                        color: plan.featured
                          ? 'var(--ds-accent-text)'
                          : 'var(--ds-text-2)',
                      }}
                    >
                      <Icon className="h-5 w-5" />
                    </div>

                    <h3
                      className="text-lg font-semibold"
                      style={{ color: 'var(--ds-text)' }}
                    >
                      {plan.name}
                    </h3>
                  </div>

                  <p
                    className="mb-5 min-h-10 text-sm"
                    style={{ color: 'var(--ds-text-2)' }}
                  >
                    {plan.tagline}
                  </p>

                  <div className="mb-2">
                    <span
                      className="text-4xl font-bold tracking-tight"
                      style={{
                        color: plan.featured
                          ? 'var(--ds-accent-text)'
                          : 'var(--ds-text)',
                      }}
                    >
                      {plan.price}
                    </span>

                    <span
                      className="ml-1 text-sm"
                      style={{ color: 'var(--ds-text-3)' }}
                    >
                      {plan.period}
                    </span>
                  </div>

                  <p
                    className="mb-6 min-h-10 text-xs leading-relaxed"
                    style={{ color: 'var(--ds-text-3)' }}
                  >
                    {plan.description}
                  </p>

                  <div className="mb-7 space-y-3">
                    {plan.href && plan.cta ? (
                      <Link
                        href={plan.href}
                        className={`block w-full rounded-lg px-4 py-3 text-center text-sm font-semibold transition-all duration-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ds-accent)] ${
                          plan.featured ? 'lp-btn-primary' : 'lp-btn-outline'
                        }`}
                      >
                        {plan.cta}
                      </Link>
                    ) : (
                      <div
                        className="rounded-lg px-4 py-3 text-center text-xs"
                        style={{
                          background: 'var(--ds-surface)',
                          border: '1px solid var(--ds-border)',
                          color: 'var(--ds-text-3)',
                        }}
                      >
                        Enterprise self-service checkout is not available yet.
                      </div>
                    )}

                    {plan.secondaryHref && plan.secondaryCta && (
                      <Link
                        href={plan.secondaryHref}
                        className="block w-full rounded-lg px-4 py-3 text-center text-sm font-semibold transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ds-accent)]"
                        style={{
                          background: 'var(--ds-accent-muted)',
                          color: 'var(--ds-accent-text)',
                          border: '1px solid var(--ds-accent)',
                        }}
                      >
                        {plan.secondaryCta}
                      </Link>
                    )}
                  </div>

                  <div
                    className="mt-auto border-t pt-5"
                    style={{ borderColor: 'var(--ds-border)' }}
                  >
                    <p
                      className="mb-4 text-xs font-semibold uppercase tracking-wider"
                      style={{ color: 'var(--ds-text-2)' }}
                    >
                      What is included
                    </p>

                    <ul className="space-y-3">
                      {plan.features.map((feature) => (
                        <li
                          key={feature}
                          className="flex items-start gap-2.5 text-sm"
                          style={{ color: 'var(--ds-text)' }}
                        >
                          <Check
                            className="mt-0.5 h-4 w-4 shrink-0"
                            style={{ color: 'var(--ds-green-text)' }}
                            aria-hidden="true"
                          />
                          <span>{feature}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </article>
            );
          })}
        </div>

        {/* Feature comparison */}
        <div className="mt-20">
          <div className="mb-9 text-center">
            <h3
              className="text-2xl font-bold sm:text-3xl"
              style={{ color: 'var(--ds-text)' }}
            >
              Compare plans
            </h3>
            <p className="mt-2 text-sm" style={{ color: 'var(--ds-text-2)' }}>
              A closer look at what each plan includes.
            </p>
          </div>

          <div
            className="overflow-x-auto rounded-xl"
            style={{
              background: 'var(--ds-bg)',
              border: '1px solid var(--ds-border)',
            }}
          >
            <table className="w-full min-w-[620px] border-collapse">
              <thead>
                <tr
                  style={{
                    background: 'var(--ds-elevated)',
                    borderBottom: '1px solid var(--ds-border)',
                  }}
                >
                  <th
                    scope="col"
                    className="px-4 py-4 text-left text-sm font-semibold"
                    style={{ color: 'var(--ds-text-2)' }}
                  >
                    Feature
                  </th>
                  <th
                    scope="col"
                    className="px-4 py-4 text-center text-sm font-semibold"
                    style={{ color: 'var(--ds-text-2)' }}
                  >
                    Starter
                  </th>
                  <th
                    scope="col"
                    className="px-4 py-4 text-center text-sm font-semibold"
                    style={{ color: 'var(--ds-accent-text)' }}
                  >
                    Growth
                  </th>
                  <th
                    scope="col"
                    className="px-4 py-4 text-center text-sm font-semibold"
                    style={{ color: 'var(--ds-violet-text)' }}
                  >
                    Enterprise
                  </th>
                </tr>
              </thead>

              <tbody>
                {comparison.map((group) => (
                  <Fragment key={group.category}>
                    <tr
                      style={{
                        background: 'var(--ds-surface)',
                        borderBottom: '1px solid var(--ds-border)',
                      }}
                    >
                      <td
                        colSpan={4}
                        className="px-4 py-3 text-xs font-bold uppercase tracking-wider"
                        style={{ color: 'var(--ds-text-3)' }}
                      >
                        {group.category}
                      </td>
                    </tr>

                    {group.rows.map((row) => (
                      <tr
                        key={row.label}
                        style={{ borderBottom: '1px solid var(--ds-border)' }}
                      >
                        <td
                          className="px-4 py-3 text-sm"
                          style={{ color: 'var(--ds-text)' }}
                        >
                          {row.label}
                        </td>

                        {(['starter', 'growth', 'enterprise'] as const).map(
                          (planId) => {
                            const value = row[planId];

                            return (
                              <td
                                key={planId}
                                className="px-4 py-3 text-center text-sm"
                                style={{ color: 'var(--ds-text-2)' }}
                              >
                                {typeof value === 'boolean' ? (
                                  value ? (
                                    <Check
                                      className="mx-auto h-4 w-4"
                                      style={{ color: 'var(--ds-green-text)' }}
                                      aria-label="Included"
                                      role="img"
                                    />
                                  ) : (
                                    <X
                                      className="mx-auto h-4 w-4"
                                      style={{ color: 'var(--ds-text-3)' }}
                                      aria-label="Not included"
                                      role="img"
                                    />
                                  )
                                ) : (
                                  value
                                )}
                              </td>
                            );
                          }
                        )}
                      </tr>
                    ))}
                  </Fragment>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* FAQs */}
        <div className="mx-auto mt-20 max-w-3xl">
          <div className="mb-9 text-center">
            <h3
              className="text-2xl font-bold sm:text-3xl"
              style={{ color: 'var(--ds-text)' }}
            >
              Frequently asked questions
            </h3>
            <p className="mt-2 text-sm" style={{ color: 'var(--ds-text-2)' }}>
              More details about SpiceRoute plans and features.
            </p>
          </div>

          <div className="space-y-3">
            {faqs.map((faq, index) => {
              const isOpen = openFaq === index;

              return (
                <div
                  key={faq.question}
                  className="overflow-hidden rounded-lg"
                  style={{
                    background: 'var(--ds-elevated)',
                    border: '1px solid var(--ds-border)',
                  }}
                >
                  <button
                    type="button"
                    onClick={() => setOpenFaq(isOpen ? null : index)}
                    className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[var(--ds-accent)]"
                    style={{ color: 'var(--ds-text)' }}
                    aria-expanded={isOpen}
                  >
                    <span className="text-sm font-medium sm:text-base">
                      {faq.question}
                    </span>

                    <ChevronDown
                      className={`h-5 w-5 shrink-0 transition-transform duration-200 ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                      style={{ color: 'var(--ds-text-3)' }}
                      aria-hidden="true"
                    />
                  </button>

                  {isOpen && (
                    <div
                      className="px-5 pb-5 text-sm leading-relaxed"
                      style={{ color: 'var(--ds-text-2)' }}
                    >
                      {faq.answer}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Product highlights */}
        <div className="mx-auto mt-16 grid max-w-5xl grid-cols-2 gap-4 lg:grid-cols-4">
          {productHighlights.map((item) => {
            const Icon = item.icon;

            return (
              <div
                key={item.label}
                className="flex flex-col items-center gap-3 rounded-lg p-4 text-center"
                style={{
                  background: 'var(--ds-elevated)',
                  border: '1px solid var(--ds-border)',
                }}
              >
                <Icon
                  className="h-5 w-5"
                  style={{ color: 'var(--ds-accent-text)' }}
                  aria-hidden="true"
                />
                <span
                  className="text-xs font-medium"
                  style={{ color: 'var(--ds-text-2)' }}
                >
                  {item.label}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}