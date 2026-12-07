
import type { ReactNode } from 'react';
import { Building2, QrCode, Zap } from 'lucide-react';

export interface Plan {
  name: string;
  price: string;
  priceSuffix?: string;
  tagline: string;
  cta: string;
  href: string;
  secondaryCta?: string;
  secondaryHref?: string;
  featured?: boolean;
  icon: ReactNode;
  iconColor: string;
  barColor: string;
  featuresLabel: string;
  features: string[];
}

export const PLANS: Plan[] = [
  {
    name: 'Starter',
    price: '৳0',
    priceSuffix: '/forever',
    tagline: 'For a single restaurant. No credit card required.',
    cta: 'Start for free',
    href: '/register?plan=STARTER',
    icon: <QrCode className="h-4 w-4" />,
    iconColor: 'var(--ds-green-text)',
    barColor: 'var(--ds-green)',
    featuresLabel: 'Includes',
    features: [
      '1 branch',
      'Up to 10 tables',
      'A unique QR code for every table',
      'Basic rating analytics',
      'Email support',
    ],
  },
  {
    name: 'Growth',
    price: '৳999',
    priceSuffix: '/month',
    tagline: 'For expanding restaurant groups. Includes a 14-day free trial.',
    cta: 'Start 14-day free trial',
    href: '/register?plan=GROWTH&action=TRIAL',
    secondaryCta: 'Pay Now',
    secondaryHref: '/register?plan=GROWTH&action=PAY',
    featured: true,
    icon: <Zap className="h-4 w-4" />,
    iconColor: 'var(--ds-accent-text)',
    barColor: 'var(--ds-accent)',
    featuresLabel: 'Includes',
    features: [
      'Up to 5 branches',
      'Unlimited tables',
      'Full analytics and trends',
      'Manager accounts',
      'AI summaries',
      'PDF exports',
      'Priority support',
    ],
  },
  {
    name: 'Enterprise',
    price: 'From ৳2,999',
    priceSuffix: '/month',
    tagline: 'For large chains and franchises. Custom arrangements available.',
    cta: 'Contact sales',
    href: '/login',
    icon: <Building2 className="h-4 w-4" />,
    iconColor: 'var(--ds-violet-text)',
    barColor: 'var(--ds-violet)',
    featuresLabel: 'Everything in Growth, plus',
    features: [
      'Unlimited branches',
      'Custom integrations',
      'SSO / SAML',
      'Dedicated onboarding',
      'SLA and dedicated support',
    ],
  },
];
