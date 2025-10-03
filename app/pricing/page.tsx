import { Metadata } from 'next';
import { PricingTable } from '@/components/PricingTable';
import { db } from '@/lib/db';

export const metadata: Metadata = {
  title: 'Pricing - LuminaFrame'
};

export default async function PricingPage() {
  const plans = await db.plan.findMany({ orderBy: { monthlyCredits: 'asc' } });
  return (
    <section className="mx-auto flex w-full max-w-5xl flex-col gap-10 px-6 py-24">
      <div className="space-y-4 text-center">
        <h1 className="text-4xl font-bold text-white">Choose your plan</h1>
        <p className="text-slate-300">
          Monthly subscriptions include automatic credit refills and Stripe-powered billing. 1 image = 5 credits.
        </p>
      </div>
      <PricingTable plans={plans} />
    </section>
  );
}
