import type { Metadata } from 'next';
import { ClerkProvider } from '@clerk/nextjs';
import { cn } from '@/lib/utils';
import './globals.css';

export const metadata: Metadata = {
  title: 'LuminaFrame - AI Product Photos',
  description: 'Generate stunning product photography with AI templates powered by SDXL.'
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <ClerkProvider>
      <html lang="en" suppressHydrationWarning>
        <body className={cn('min-h-screen bg-slate-950 text-slate-100 antialiased')}>{children}</body>
      </html>
    </ClerkProvider>
  );
}
