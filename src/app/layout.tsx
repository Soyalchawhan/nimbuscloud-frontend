import type { Metadata } from 'next';
import './globals.css';
import { Providers } from '@/components/layout/Providers';

export const metadata: Metadata = {
  title: 'NimbusCloud – Cloud Media Storage',
  description: 'Fast, secure cloud file storage and sharing',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="dark">
      <body style={{ fontFamily: 'system-ui, sans-serif' }} className="antialiased bg-surface-900 text-slate-200">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}