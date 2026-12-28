import type { Metadata } from 'next';
import localFont from 'next/font/local';
import './globals.css';
import { Providers } from './providers';
import { cookies } from 'next/headers';

const notoSansBengali = localFont({
  src: [
    {
      path: '../../public/fonts/NotoSansBengali-Regular.ttf',
      weight: '400',
      style: 'normal',
    },
    {
      path: '../../public/fonts/NotoSansBengali-Bold.ttf',
      weight: '700',
      style: 'normal',
    },
  ],
  display: 'swap',
  variable: '--font-noto',
  preload: false,
});

const siteUrl = 'https://spice-route-frontend-peach.vercel.app';

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: 'SpiceRoute | Restaurant Feedback & Management',
    template: '%s | SpiceRoute',
  },
  description:
    'Collect guest feedback with table QR codes, review ratings and comments, and manage restaurant branches from one dashboard.',
  applicationName: 'SpiceRoute',
  alternates: {
    canonical: '/',
  },
  openGraph: {
    type: 'website',
    url: siteUrl,
    siteName: 'SpiceRoute',
    title: 'SpiceRoute | Restaurant Feedback & Management',
    description:
      'Collect guest feedback with table QR codes, review ratings and comments, and manage restaurant branches from one dashboard.',
    images: [
      {
        url: '/spice-route-logo.webp',
        alt: 'SpiceRoute logo',
      },
    ],
  },
  twitter: {
    card: 'summary',
    title: 'SpiceRoute | Restaurant Feedback & Management',
    description:
      'Collect feedback, manage branches, and understand your restaurant performance with SpiceRoute.',
    images: ['/spice-route-logo.webp'],
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const cookieStore = await cookies();
  const hasRefreshCookie = Boolean(cookieStore.get('refreshToken')?.value);

  return (
    <html
      lang="en"
      className={`${notoSansBengali.variable}`}
    >
      <body>
        <Providers hasRefreshCookie={hasRefreshCookie}>{children}</Providers>
      </body>
    </html>
  );
}
