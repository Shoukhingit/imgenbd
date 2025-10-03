import { Prisma, PrismaClient } from '@prisma/client';
import { db } from '@/lib/db';

type Tx = Prisma.TransactionClient | PrismaClient;

export class InsufficientCreditsError extends Error {
  constructor(message = 'Insufficient credits') {
    super(message);
    this.name = 'InsufficientCreditsError';
  }
}

async function reserveInternal(trx: Prisma.TransactionClient | PrismaClient, userId: string, amount: number, jobId?: string) {
  const user = await trx.user.findUnique({ where: { id: userId }, select: { credits: true } });
  if (!user || user.credits < amount) {
    throw new InsufficientCreditsError();
  }

  const updated = await trx.user.update({
    where: { id: userId },
    data: { credits: { decrement: amount } },
    select: { credits: true }
  });

  await trx.creditLedger.create({
    data: {
      userId,
      delta: -amount,
      reason: 'job_reserve',
      jobId
    }
  });

  return updated.credits;
}

async function refundInternal(trx: Prisma.TransactionClient | PrismaClient, userId: string, amount: number, jobId?: string) {
  const updated = await trx.user.update({
    where: { id: userId },
    data: { credits: { increment: amount } },
    select: { credits: true }
  });

  await trx.creditLedger.create({
    data: {
      userId,
      delta: amount,
      reason: 'job_refund',
      jobId
    }
  });

  return updated.credits;
}

export async function reserveCredits(userId: string, amount: number, jobId?: string, tx?: Tx) {
  if (tx) {
    return reserveInternal(tx, userId, amount, jobId);
  }
  return db.$transaction((trx) => reserveInternal(trx, userId, amount, jobId));
}

export async function refundCredits(userId: string, amount: number, jobId?: string, tx?: Tx) {
  if (tx) {
    return refundInternal(tx, userId, amount, jobId);
  }
  return db.$transaction((trx) => refundInternal(trx, userId, amount, jobId));
}

export async function spendCredits(jobId: string, tx?: Tx) {
  const client = tx ?? db;
  await client.creditLedger.updateMany({
    where: { jobId, reason: 'job_reserve' },
    data: { reason: 'job_spend' }
  });
}
