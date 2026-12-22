import type { Metadata } from 'next';
import localFont from 'next/font/local';
import './globals.css';
import { Providers } from './providers';
import { cookies } from 'next/headers';

const geist = localFont({
  src: './fonts/GeistVF.woff',
  display: 'swap',
  variable: '--font-geist',
  weight: '100 900',
  preload: true,
});

const geistMono = localFont({
  src: './fonts/GeistMonoVF.woff',
  display: 'swap',
  variable: '--font-geist-mono',
  weight: '100 900',
  preload: false,
});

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
    'Collect customer feedback with QR codes, manage restaurant branches, monitor performance, and turn guest feedback into actionable insights with SpiceRoute.',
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
      'A centralized platform for QR-based customer feedback, restaurant branch management, analytics, and AI-powered insights.',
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
      className={`${geist.variable} ${geistMono.variable} ${notoSansBengali.variable}`}
    >
      <body className={geist.className}>
        <Providers hasRefreshCookie={hasRefreshCookie}>{children}</Providers>
      </body>
    </html>
  );
}
