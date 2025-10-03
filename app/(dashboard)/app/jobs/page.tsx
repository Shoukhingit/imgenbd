import { redirect } from 'next/navigation';
import { currentUser } from '@/lib/auth';
import { db } from '@/lib/db';
import { JobCard } from '@/components/JobCard';

export default async function JobsPage() {
  const user = await currentUser();
  if (!user) {
    redirect('/sign-in');
  }

  const jobs = await db.job.findMany({
    where: { userId: user.id },
    include: { template: { select: { name: true, slug: true } } },
    orderBy: { createdAt: 'desc' }
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-semibold text-white">All jobs</h1>
        <p className="text-slate-300">Track the status of every generation.</p>
      </div>
      {jobs.length === 0 ? (
        <p className="text-slate-400">No jobs yet. Generate your first product photo.</p>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
          {jobs.map((job) => (
            <JobCard key={job.id} job={job} />
          ))}
        </div>
      )}
    </div>
  );
}
