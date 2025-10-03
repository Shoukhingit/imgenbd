import Link from 'next/link';
import { ReactNode } from 'react';
import { currentUser } from '@/lib/auth';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';

const navItems = [
  { href: '/app', label: 'Overview' },
  { href: '/app/templates', label: 'Templates' },
  { href: '/app/billing', label: 'Billing' },
  { href: '/app/jobs', label: 'Jobs' }
];

export default async function DashboardLayout({ children }: { children: ReactNode }) {
  const user = await currentUser();

  return (
    <div className="min-h-screen bg-slate-950">
      <header className="border-b border-slate-800 bg-slate-950/80 backdrop-blur">
        <div className="mx-auto flex w-full max-w-6xl items-center justify-between px-6 py-4">
          <Link href="/app" className="text-lg font-semibold text-white">
            LuminaFrame
          </Link>
          <nav className="flex items-center gap-6 text-sm text-slate-300">
            {navItems.map((item) => (
              <Link key={item.href} href={item.href} className="hover:text-white">
                {item.label}
              </Link>
            ))}
          </nav>
          <div className="flex items-center gap-3 text-sm text-slate-300">
            {user && <Badge className="bg-primary-500/10 text-primary-200">{user.credits} credits</Badge>}
            {user?.role === 'ADMIN' && (
              <Button variant="ghost" size="sm" asChild>
                <Link href="/admin">Admin</Link>
              </Button>
            )}
          </div>
        </div>
      </header>
      <main className="mx-auto w-full max-w-6xl px-6 py-10">{children}</main>
    </div>
  );
}
