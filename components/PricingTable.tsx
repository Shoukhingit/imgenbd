import { Plan } from '@prisma/client';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';

interface PricingTableProps {
  plans: Array<Pick<Plan, 'id' | 'name' | 'monthlyCredits' | 'features'>>;
}

export function PricingTable({ plans }: PricingTableProps) {
  return (
    <div className="grid gap-6 lg:grid-cols-2">
      {plans.map((plan) => {
        const features = Array.isArray(plan.features) ? plan.features : [];
        return (
          <Card key={plan.id} className="flex h-full flex-col">
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="text-2xl text-white">{plan.name}</CardTitle>
                {plan.name === 'Pro' && <Badge>Popular</Badge>}
              </div>
              <CardDescription className="text-slate-300">
                {plan.monthlyCredits} credits per month · 1 image = 5 credits
              </CardDescription>
            </CardHeader>
            <CardContent className="flex flex-1 flex-col justify-between gap-6">
              <ul className="space-y-2 text-sm text-slate-300">
                {features.map((feature: string) => (
                  <li key={feature}>• {feature}</li>
                ))}
              </ul>
              <Button className="w-full" asChild>
                <Link href="/app/billing">Subscribe</Link>
              </Button>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}
