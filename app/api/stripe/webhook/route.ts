import { headers } from 'next/headers';
import { NextResponse } from 'next/server';
import Stripe from 'stripe';
import { stripe } from '@/lib/stripe';
import { db } from '@/lib/db';

export const runtime = 'nodejs';

async function getEmailFromInvoice(invoice: Stripe.Invoice) {
  if (invoice.customer_email) {
    return invoice.customer_email;
  }
  if (invoice.customer && typeof invoice.customer === 'string') {
    const customer = await stripe.customers.retrieve(invoice.customer);
    if (!customer.deleted && customer.email) {
      return customer.email;
    }
  }
  return null;
}

export async function POST(req: Request) {
  const body = await req.text();
  const signature = headers().get('stripe-signature');

  if (!signature) {
    return new NextResponse('Missing signature', { status: 400 });
  }

  let event: Stripe.Event;

  try {
    event = stripe.webhooks.constructEvent(body, signature, process.env.STRIPE_WEBHOOK_SECRET ?? '');
  } catch (error) {
    console.error('Stripe webhook signature verification failed', error);
    return new NextResponse('Invalid signature', { status: 400 });
  }

  try {
    switch (event.type) {
      case 'invoice.paid': {
        const invoice = event.data.object as Stripe.Invoice;
        const email = await getEmailFromInvoice(invoice);
        const priceId = invoice.lines.data[0]?.price?.id;
        const periodEnd = invoice.lines.data[0]?.period?.end;

        if (!email || !priceId) break;

        const plan = await db.plan.findUnique({ where: { priceId } });
        if (!plan) break;

        const user = await db.user.upsert({
          where: { email },
          update: {},
          create: {
            email,
            credits: 0,
            role: 'USER'
          }
        });

        const currentPeriodEnd = periodEnd ? new Date(periodEnd * 1000) : new Date();

        await db.$transaction(async (tx) => {
          await tx.subscription.upsert({
            where: { userId: user.id },
            update: {
              planId: plan.id,
              status: 'active',
              currentPeriodEnd
            },
            create: {
              userId: user.id,
              planId: plan.id,
              status: 'active',
              currentPeriodEnd
            }
          });

          await tx.user.update({
            where: { id: user.id },
            data: {
              credits: { increment: plan.monthlyCredits }
            }
          });

          await tx.creditLedger.create({
            data: {
              userId: user.id,
              delta: plan.monthlyCredits,
              reason: 'subscription_topup'
            }
          });
        });

        break;
      }
      case 'customer.subscription.updated':
      case 'customer.subscription.deleted': {
        const subscription = event.data.object as Stripe.Subscription;
        const priceId = subscription.items.data[0]?.price?.id;
        if (!priceId) break;
        const plan = await db.plan.findUnique({ where: { priceId } });
        if (!plan) break;

        if (typeof subscription.customer !== 'string') break;
        const customer = await stripe.customers.retrieve(subscription.customer);
        if (customer.deleted || !customer.email) break;

        const user = await db.user.findUnique({ where: { email: customer.email } });
        if (!user) break;

        await db.subscription.upsert({
          where: { userId: user.id },
          update: {
            status: subscription.status,
            planId: plan.id,
            currentPeriodEnd: new Date((subscription.current_period_end ?? 0) * 1000)
          },
          create: {
            userId: user.id,
            planId: plan.id,
            status: subscription.status,
            currentPeriodEnd: new Date((subscription.current_period_end ?? 0) * 1000)
          }
        });
        break;
      }
      default:
        break;
    }
  } catch (error) {
    console.error('Stripe webhook handling failed', error);
  }

  return NextResponse.json({ received: true });
}
