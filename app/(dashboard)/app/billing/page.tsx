import Link from 'next/link';
import { redirect } from 'next/navigation';
import { currentUser } from '@/lib/auth';
import { db } from '@/lib/db';
import { stripe } from '@/lib/stripe';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

async function startCheckout(formData: FormData) {
  'use server';
  const user = await currentUser();
  if (!user) {
    redirect('/sign-in');
  }

  const priceId = formData.get('priceId')?.toString();
  if (!priceId) {
    throw new Error('Missing price');
  }

  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000';
  const session = await stripe.checkout.sessions.create({
    mode: 'subscription',
    customer_email: user.email,
    line_items: [{ price: priceId, quantity: 1 }],
    success_url: `${siteUrl}/app/billing?success=1`,
    cancel_url: `${siteUrl}/app/billing`
  });

  redirect(session.url ?? `${siteUrl}/app/billing`);
}

async function openPortal() {
  'use server';
  const user = await currentUser();
  if (!user) {
    redirect('/sign-in');
  }

  const customers = await stripe.customers.list({ email: user.email, limit: 1 });
  const customer = customers.data[0];
  if (!customer) {
    throw new Error('No customer found for billing portal');
  }

  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000';
  const portal = await stripe.billingPortal.sessions.create({
    customer: customer.id,
    return_url: `${siteUrl}/app/billing`
  });

  redirect(portal.url);
}

export default async function BillingPage({ searchParams }: { searchParams?: { success?: string } }) {
  const user = await currentUser();
  if (!user) {
    redirect('/sign-in');
  }

  const [plans, subscription] = await Promise.all([
    db.plan.findMany({ orderBy: { monthlyCredits: 'asc' } }),
    db.subscription.findUnique({
      where: { userId: user.id },
      include: { plan: true }
    })
  ]);

  return (
    <div className="space-y-8">
      <div className="space-y-2">
        <h1 className="text-3xl font-semibold text-white">Billing & credits</h1>
        <p className="text-slate-300">Manage your subscription, view your plan, and access the Stripe portal.</p>
        {searchParams?.success && <p className="text-sm text-emerald-400">Checkout successful. Credits will appear after Stripe processes the payment.</p>}
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-white">Current plan</CardTitle>
          <CardDescription>
            {subscription ? `${subscription.plan.name} · ${subscription.plan.monthlyCredits} credits / month` : 'No active subscription.'}
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-wrap items-center gap-4">
          {subscription ? (
            <form action={openPortal}>
              <Button type="submit">Open billing portal</Button>
            </form>
          ) : (
            <p className="text-sm text-slate-400">Subscribe below to unlock monthly credits.</p>
          )}
        </CardContent>
      </Card>

      <div className="grid gap-6 md:grid-cols-2">
        {plans.map((plan) => (
          <Card key={plan.id}>
            <CardHeader>
              <CardTitle className="text-white">{plan.name}</CardTitle>
              <CardDescription>{plan.monthlyCredits} credits every month</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <ul className="space-y-1 text-sm text-slate-300">
                {Array.isArray(plan.features) &&
                  plan.features.map((feature: string) => <li key={feature}>• {feature}</li>)}
              </ul>
              <form action={startCheckout}>
                <input type="hidden" name="priceId" value={plan.priceId} />
                <Button type="submit" className="w-full">
                  {subscription?.planId === plan.id ? 'Manage plan' : 'Subscribe'}
                </Button>
              </form>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="text-sm text-slate-500">
        Looking for enterprise pricing? <Link href="mailto:sales@luminaframe.ai" className="text-primary-300">Contact sales</Link>.
      </div>
    </div>
  );
}
