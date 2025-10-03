import { Template } from '@prisma/client';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';

interface TemplateCardProps {
  template: Pick<Template, 'id' | 'name' | 'slug' | 'description' | 'costCredits'>;
  href?: string;
  ctaLabel?: string;
}

export function TemplateCard({ template, href, ctaLabel = 'Use template' }: TemplateCardProps) {
  const card = (
    <Card className="h-full">
      <CardHeader>
        <CardTitle>{template.name}</CardTitle>
        {template.description && <CardDescription>{template.description}</CardDescription>}
      </CardHeader>
      <CardContent className="mt-auto flex items-center justify-between">
        <div className="text-sm text-slate-300">{template.costCredits} credits</div>
        <div className="flex items-center gap-2 text-primary-300">
          <span className="text-sm font-medium">{ctaLabel}</span>
          <ArrowRight className="h-4 w-4" />
        </div>
      </CardContent>
    </Card>
  );

  if (href) {
    return (
      <Link href={href} className="block h-full">
        {card}
      </Link>
    );
  }

  return (
    <div className="h-full">
      {card}
      <Button className="mt-4 w-full" asChild>
        <Link href={`/app/generate/${template.slug}`}>{ctaLabel}</Link>
      </Button>
    </div>
  );
}
