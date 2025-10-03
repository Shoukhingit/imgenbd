import Link from 'next/link';
import { redirect } from 'next/navigation';
import { currentUser } from '@/lib/auth';
import { db } from '@/lib/db';
import { TemplatesGrid } from '@/components/TemplatesGrid';
import { Button } from '@/components/ui/button';

export default async function TemplatesPage() {
  const user = await currentUser();
  if (!user) {
    redirect('/sign-in');
  }

  const templates = await db.template.findMany({ orderBy: { name: 'asc' } });

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-semibold text-white">Templates</h1>
          <p className="text-slate-300">Select a style to start generating product imagery.</p>
        </div>
        <Button asChild>
          <Link href="/admin#templates">Manage templates</Link>
        </Button>
      </div>
      <TemplatesGrid templates={templates} />
    </div>
  );
}
