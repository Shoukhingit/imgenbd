import Link from 'next/link';
import { ArrowRight, Sparkles } from 'lucide-react';
import { BeforeAfterSlider } from '@/components/BeforeAfterSlider';
import { TemplatesGrid } from '@/components/TemplatesGrid';
import { PricingTable } from '@/components/PricingTable';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { db } from '@/lib/db';

const heroImages = {
  before: 'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=1200&q=80',
  after: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=1200&q=80'
};

export default async function MarketingPage() {
  const [templates, plans] = await Promise.all([
    db.template.findMany({ take: 9, orderBy: { name: 'asc' } }),
    db.plan.findMany({ orderBy: { monthlyCredits: 'asc' } })
  ]);

  const howItWorks = [
    {
      title: 'Upload your product photo',
      description: 'Drop a single product shot or use our stock-ready placeholders for quick testing.'
    },
    {
      title: 'Pick a template',
      description: 'Choose from studio, lifestyle, or campaign-ready styles crafted by art directors.'
    },
    {
      title: 'Generate & download',
      description: 'Our SDXL pipeline restyles your product in seconds. Download unlimited variants.'
    }
  ];

  const faq = [
    {
      question: 'How do credits work?',
      answer: 'Every generated image consumes credits based on the template cost. Most templates cost 5 credits per image.'
    },
    {
      question: 'Can I bring my own assets?',
      answer: 'Yes! Upload product PNGs, remove backgrounds, and generate high-resolution marketing-ready renders.'
    },
    {
      question: 'Do unused credits roll over?',
      answer: 'Credits reset every billing cycle, but you can top-up manually or upgrade plans anytime.'
    }
  ];

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-20 px-6 py-24">
      <section className="grid gap-10 lg:grid-cols-[1.2fr_1fr] lg:items-center">
        <div className="space-y-6">
          <Badge className="w-fit bg-primary-500/20 text-primary-200">
            <Sparkles className="mr-2 inline h-3.5 w-3.5" /> Powered by Stability SDXL
          </Badge>
          <h1 className="text-4xl font-bold text-white sm:text-5xl lg:text-6xl">
            AI product photography that ships faster than your marketing calendar.
          </h1>
          <p className="max-w-xl text-lg text-slate-300">
            LuminaFrame turns your raw product shots into polished campaign assets. Upload, pick a template, and deliver ecommerce-ready visuals in minutes.
          </p>
          <div className="flex flex-wrap items-center gap-4">
            <Button size="lg" asChild>
              <Link href="/app">Try for free</Link>
            </Button>
            <Button variant="ghost" asChild>
              <Link href="#how-it-works" className="flex items-center gap-2 text-slate-300">
                See how it works <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
          </div>
          <div className="text-sm text-slate-400">
            No credit card required · Free trial includes 20 credits.
          </div>
        </div>
        <BeforeAfterSlider beforeSrc={heroImages.before} afterSrc={heroImages.after} className="shadow-2xl" />
      </section>

      <section id="templates" className="space-y-8">
        <div className="flex flex-col gap-4">
          <h2 className="text-3xl font-semibold text-white">Curated templates</h2>
          <p className="max-w-2xl text-slate-300">
            Shot by creative directors and brand designers. Every style is tuned for SDXL to preserve product fidelity.
          </p>
        </div>
        <TemplatesGrid templates={templates} />
      </section>

      <section id="how-it-works" className="space-y-10">
        <h2 className="text-3xl font-semibold text-white">How it works</h2>
        <div className="grid gap-6 md:grid-cols-3">
          {howItWorks.map((step, index) => (
            <div key={step.title} className="rounded-3xl border border-slate-800 bg-slate-900/60 p-6">
              <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-full bg-primary-500/20 text-primary-200">
                {index + 1}
              </div>
              <h3 className="text-lg font-semibold text-white">{step.title}</h3>
              <p className="mt-2 text-sm text-slate-300">{step.description}</p>
            </div>
          ))}
        </div>
      </section>

      <section id="pricing" className="space-y-8">
        <div className="flex flex-col gap-4">
          <h2 className="text-3xl font-semibold text-white">Pricing built for teams</h2>
          <p className="max-w-2xl text-slate-300">
            Subscriptions automatically top up credits every month. One render uses 5 credits by default.
          </p>
        </div>
        <PricingTable plans={plans} />
      </section>

      <section id="faq" className="space-y-8">
        <div className="space-y-2">
          <h2 className="text-3xl font-semibold text-white">Frequently asked questions</h2>
          <p className="text-slate-300">Answers to the most common questions about credits, plans, and workflows.</p>
        </div>
        <div className="space-y-4">
          {faq.map((item) => (
            <details key={item.question} className="rounded-2xl border border-slate-800 bg-slate-900/60 p-6">
              <summary className="cursor-pointer text-lg font-medium text-white">{item.question}</summary>
              <p className="mt-3 text-sm text-slate-300">{item.answer}</p>
            </details>
          ))}
        </div>
      </section>
    </div>
  );
}
