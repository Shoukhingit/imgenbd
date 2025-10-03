import { notFound, redirect } from 'next/navigation';
import Image from 'next/image';
import { currentUser } from '@/lib/auth';
import { db } from '@/lib/db';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';

export default async function JobPage({ params }: { params: { id: string } }) {
  const user = await currentUser();
  if (!user) {
    redirect('/sign-in');
  }

  const job = await db.job.findFirst({
    where: { id: params.id, userId: user.id },
    include: { template: { select: { name: true } } }
  });

  if (!job) {
    notFound();
  }

  return (
    <Card>
      <CardHeader className="flex flex-col gap-2">
        <CardTitle className="text-white">{job.template.name}</CardTitle>
        <CardDescription>Job ID: {job.id}</CardDescription>
        <Badge className="w-fit">{job.status}</Badge>
      </CardHeader>
      <CardContent className="space-y-6">
        {job.outputUrl ? (
          <div className="relative aspect-square w-full overflow-hidden rounded-2xl border border-slate-800">
            <Image src={job.outputUrl} alt={job.template.name} fill className="object-cover" />
          </div>
        ) : (
          <div className="flex h-64 items-center justify-center rounded-2xl border border-dashed border-slate-700 text-slate-400">
            Job is still processing.
          </div>
        )}
        {job.error && <p className="text-sm text-red-300">{job.error}</p>}
        {job.outputUrl && (
          <a href={job.outputUrl} target="_blank" className="text-primary-300">
            Download image
          </a>
        )}
      </CardContent>
    </Card>
  );
}
