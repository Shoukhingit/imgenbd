'use client';

import { useState, useTransition } from 'react';
import Image from 'next/image';
import { Template } from '@prisma/client';
import { Loader2 } from 'lucide-react';
import { FileDrop } from '@/components/FileDrop';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

interface QuickGenerateProps {
  templates: Array<Pick<Template, 'id' | 'name' | 'slug' | 'costCredits'>>;
}

export function QuickGenerate({ templates }: QuickGenerateProps) {
  const [selectedTemplate, setSelectedTemplate] = useState<string>(templates[0]?.id ?? '');
  const [file, setFile] = useState<File | null>(null);
  const [isPending, startTransition] = useTransition();
  const [resultUrl, setResultUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = () => {
    if (!selectedTemplate) {
      setError('Select a template to continue');
      return;
    }
    setError(null);
    startTransition(async () => {
      try {
        let inputUrl: string | undefined;
        if (file) {
          const formData = new FormData();
          formData.append('file', file);
          const uploadResponse = await fetch('/api/upload', {
            method: 'POST',
            body: formData
          });
          const uploadJson = await uploadResponse.json();
          if (!uploadResponse.ok) {
            throw new Error(uploadJson.error ?? 'Upload failed');
          }
          inputUrl = uploadJson.url;
        }

        const response = await fetch('/api/generate', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ templateId: selectedTemplate, inputUrl })
        });
        const data = await response.json();
        if (!response.ok) {
          throw new Error(data.error ?? 'Generation failed');
        }
        setResultUrl(data.outputUrl ?? null);
      } catch (err) {
        console.error(err);
        setError(err instanceof Error ? err.message : 'Failed to generate image');
      }
    });
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-white">Quick generate</CardTitle>
        <CardDescription>Select a template and create a new render in seconds.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <label className="text-sm font-medium text-slate-200">Template</label>
            <select
              value={selectedTemplate}
              onChange={(event) => setSelectedTemplate(event.target.value)}
              className="w-full bg-slate-900"
            >
              {templates.map((template) => (
                <option key={template.id} value={template.id}>
                  {template.name} · {template.costCredits} credits
                </option>
              ))}
            </select>
            <p className="text-xs text-slate-400">1 image = 5 credits by default.</p>
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium text-slate-200">Upload (optional)</label>
            <FileDrop onFile={(incoming) => setFile(incoming)} />
          </div>
        </div>
        <Button onClick={handleSubmit} disabled={isPending} className="w-full">
          {isPending ? (
            <span className="flex items-center gap-2">
              <Loader2 className="h-4 w-4 animate-spin" /> Generating…
            </span>
          ) : (
            'Generate image'
          )}
        </Button>
        {error && <p className="text-sm text-red-300">{error}</p>}
        {resultUrl && (
          <div className="space-y-2">
            <p className="text-sm text-slate-300">Latest result</p>
            <div className="relative aspect-square w-full overflow-hidden rounded-2xl border border-slate-800">
              <Image src={resultUrl} alt="Generated" fill className="object-cover" />
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
