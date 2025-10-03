import { notFound, redirect } from 'next/navigation';
import { currentUser } from '@/lib/auth';
import { db } from '@/lib/db';
import { QuickGenerate } from '@/components/dashboard/QuickGenerate';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

export default async function GenerateTemplatePage({ params }: { params: { slug: string } }) {
  const user = await currentUser();
  if (!user) {
    redirect('/sign-in');
  }

  const template = await db.template.findUnique({ where: { slug: params.slug } });
  if (!template) {
    notFound();
  }

  return (
    <div className="space-y-8">
      <Card>
        <CardHeader>
          <CardTitle className="text-white">{template.name}</CardTitle>
          <CardDescription>{template.description ?? 'Use this template to generate campaign-ready visuals.'}</CardDescription>
        </CardHeader>
        <CardContent className="space-y-3 text-sm text-slate-300">
          <p>Engine: {template.engine}</p>
          <p>Cost: {template.costCredits} credits per render</p>
        </CardContent>
      </Card>
      <QuickGenerate templates={[template]} />
    </div>
  );
}
