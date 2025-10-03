import { Template } from '@prisma/client';
import { TemplateCard } from '@/components/TemplateCard';

interface TemplatesGridProps {
  templates: Array<Pick<Template, 'id' | 'name' | 'slug' | 'description' | 'costCredits'>>;
}

export function TemplatesGrid({ templates }: TemplatesGridProps) {
  return (
    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {templates.map((template) => (
        <TemplateCard key={template.id} template={template} href={`/app/generate/${template.slug}`} />
      ))}
    </div>
  );
}
