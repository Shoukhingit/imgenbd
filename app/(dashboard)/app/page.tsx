import { redirect } from 'next/navigation';
import { currentUser } from '@/lib/auth';
import { db } from '@/lib/db';
import { QuickGenerate } from '@/components/dashboard/QuickGenerate';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { JobCard } from '@/components/JobCard';

export default async function DashboardPage() {
  const user = await currentUser();
  if (!user) {
    redirect('/sign-in');
  }

  const [templates, jobs] = await Promise.all([
    db.template.findMany({ orderBy: { name: 'asc' }, take: 12 }),
    db.job.findMany({
      where: { userId: user.id },
      include: {
        template: { select: { name: true, slug: true } }
      },
      orderBy: { createdAt: 'desc' },
      take: 6
    })
  ]);

  return (
    <div className="space-y-10">
      <section className="grid gap-6 lg:grid-cols-[1.2fr_1fr]">
        <QuickGenerate templates={templates} />
        <Card>
          <CardHeader>
            <CardTitle className="text-white">Credits overview</CardTitle>
            <CardDescription>Your balance updates automatically after each generation and subscription renewal.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3 text-sm text-slate-300">
            <div className="flex justify-between">
              <span>Current balance</span>
              <span className="font-semibold text-white">{user.credits} credits</span>
            </div>
            <div className="flex justify-between">
              <span>Default cost per image</span>
              <span>5 credits</span>
            </div>
            <p className="text-xs text-slate-500">
              Need more credits? Upgrade your plan or contact support for enterprise tiers.
            </p>
          </CardContent>
        </Card>
      </section>

      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-semibold text-white">Recent jobs</h2>
        </div>
        {jobs.length === 0 ? (
          <Card>
            <CardContent className="py-10 text-center text-slate-400">
              No generations yet. Start by uploading a product photo above.
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
            {jobs.map((job) => (
              <JobCard key={job.id} job={job} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
