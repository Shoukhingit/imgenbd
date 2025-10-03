import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { currentUser } from '@/lib/auth';
import { generateWithSDXL } from '@/lib/ai';
import { uploadBuffer } from '@/lib/cloudinary';
import { InsufficientCreditsError, refundCredits, reserveCredits, spendCredits } from '@/lib/credits';

export const runtime = 'nodejs';

export async function POST(req: Request) {
  const user = await currentUser();
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { templateId, inputUrl } = await req.json();

  if (!templateId) {
    return NextResponse.json({ error: 'Missing templateId' }, { status: 400 });
  }

  const template = await db.template.findUnique({ where: { id: templateId } });
  if (!template) {
    return NextResponse.json({ error: 'Template not found' }, { status: 404 });
  }

  let job;
  try {
    job = await db.$transaction(async (tx) => {
      const newJob = await tx.job.create({
        data: {
          userId: user.id,
          templateId: template.id,
          status: 'QUEUED',
          inputUrl: inputUrl ?? null
        }
      });

      await reserveCredits(user.id, template.costCredits, newJob.id, tx);
      return newJob;
    });
  } catch (error) {
    if (error instanceof InsufficientCreditsError) {
      return NextResponse.json({ error: 'Insufficient credits' }, { status: 402 });
    }
    console.error('Failed to queue job', error);
    return NextResponse.json({ error: 'Failed to queue job' }, { status: 500 });
  }

  try {
    await db.job.update({ where: { id: job.id }, data: { status: 'RUNNING' } });

    const params =
      template.params && typeof template.params === 'object'
        ? (template.params as Record<string, unknown>)
        : undefined;

    const buffer = await generateWithSDXL({
      prompt: template.prompt,
      inputUrl: inputUrl ?? undefined,
      mode: inputUrl ? 'image-to-image' : 'text-to-image',
      params
    });

    const outputUrl = await uploadBuffer(buffer, `users/${user.id}`);

    await db.job.update({
      where: { id: job.id },
      data: {
        status: 'SUCCEEDED',
        outputUrl
      }
    });

    await spendCredits(job.id);

    return NextResponse.json({ jobId: job.id, outputUrl });
  } catch (error) {
    console.error('Generation failed', error);
    const message = error instanceof Error ? error.message : 'Generation failed';
    await db.job.update({
      where: { id: job.id },
      data: {
        status: 'FAILED',
        error: message
      }
    });
    await refundCredits(user.id, template.costCredits, job.id);

    return NextResponse.json({ error: message, jobId: job.id }, { status: 500 });
  }
}
