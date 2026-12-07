import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import '@fontsource-variable/noto-sans-bengali';
import './globals.css';
import { Providers } from './providers';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: 'Spice Route — Restaurant Feedback Platform',
  description: 'Collect, analyze, and act on customer feedback for your restaurant.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className={inter.className}>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
