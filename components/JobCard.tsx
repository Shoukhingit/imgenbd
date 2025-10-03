import Image from 'next/image';
import Link from 'next/link';
import { formatDistanceToNow } from 'date-fns';
import { Job, Template } from '@prisma/client';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';

interface JobCardProps {
  job: Job & { template: Pick<Template, 'name' | 'slug'> };
}

const statusColors: Record<Job['status'], string> = {
  QUEUED: 'bg-yellow-400/20 text-yellow-200',
  RUNNING: 'bg-blue-400/20 text-blue-200',
  SUCCEEDED: 'bg-emerald-400/20 text-emerald-200',
  FAILED: 'bg-red-400/20 text-red-200'
};

export function JobCard({ job }: JobCardProps) {
  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <div>
          <CardTitle className="text-white">{job.template.name}</CardTitle>
          <CardDescription className="text-slate-400">
            {formatDistanceToNow(job.createdAt, { addSuffix: true })}
          </CardDescription>
        </div>
        <Badge className={statusColors[job.status]}>{job.status}</Badge>
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        {job.outputUrl ? (
          <div className="relative aspect-square w-full overflow-hidden rounded-xl border border-slate-800">
            <Image src={job.outputUrl} alt={job.template.name} fill className="object-cover" />
          </div>
        ) : (
          <div className="flex h-40 w-full items-center justify-center rounded-xl border border-dashed border-slate-700 text-sm text-slate-400">
            Generation pending…
          </div>
        )}
        <div className="flex items-center justify-between text-sm text-slate-300">
          <span>Job ID: {job.id}</span>
          {job.outputUrl && (
            <Link href={job.outputUrl} target="_blank" className="text-primary-300">
              Download
            </Link>
          )}
        </div>
        {job.error && <p className="text-sm text-red-300">{job.error}</p>}
      </CardContent>
    </Card>
  );
}
