import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  const starterPrice = process.env.NEXT_PUBLIC_STRIPE_PRICE_STARTER;
  const proPrice = process.env.NEXT_PUBLIC_STRIPE_PRICE_PRO;

  if (!starterPrice || !proPrice) {
    throw new Error('Missing NEXT_PUBLIC_STRIPE_PRICE_STARTER or NEXT_PUBLIC_STRIPE_PRICE_PRO');
  }

  await prisma.creditLedger.deleteMany();
  await prisma.job.deleteMany();
  await prisma.subscription.deleteMany();
  await prisma.plan.deleteMany();
  await prisma.template.deleteMany();

  const plans = [
    {
      name: 'Starter',
      priceId: starterPrice,
      monthlyCredits: 250,
      features: ['50 renders per month', 'Background removal', 'Access to all templates']
    },
    {
      name: 'Pro',
      priceId: proPrice,
      monthlyCredits: 1500,
      features: ['300 renders per month', 'Priority queue', 'Brand kit templates', 'Dedicated success manager']
    }
  ];

  await prisma.plan.createMany({ data: plans });

  const templates = [
    {
      name: 'Perfume Ad',
      slug: 'perfume-ad',
      description: 'Glass bottle on reflective marble with dramatic lighting.',
      prompt: 'ultra realistic perfume bottle advertisement on polished marble, cinematic lighting, droplets, depth of field',
      params: { style_strength: 0.8, aspect_ratio: '1:1' }
    },
    {
      name: 'Fashion Poster',
      slug: 'fashion-poster',
      description: 'Editorial campaign background for apparel.',
      prompt: 'fashion editorial poster, bold typography backdrop, soft spotlights, gradient haze',
      params: { style_strength: 0.7, aspect_ratio: '9:16' }
    },
    {
      name: 'Rings Macro',
      slug: 'rings-macro',
      description: 'Jewelry macro with soft bokeh.',
      prompt: 'macro photography of luxury rings on velvet, sparkling highlights, shallow depth of field',
      params: { style_strength: 0.85, aspect_ratio: '4:5' }
    },
    {
      name: 'Handbag Studio',
      slug: 'handbag-studio',
      description: 'Minimal studio background for bags.',
      prompt: 'handbag product shot in studio, pastel gradient background, soft shadows, reflective floor',
      params: { style_strength: 0.6, aspect_ratio: '4:5' }
    },
    {
      name: 'Watch Luxury',
      slug: 'watch-luxury',
      description: 'Premium watch advertisement.',
      prompt: 'luxury watch floating above water splash, dramatic lighting, macro lens detail',
      params: { style_strength: 0.75, aspect_ratio: '16:9' }
    },
    {
      name: 'Gadget Packshot',
      slug: 'gadget-packshot',
      description: 'Tech product packshot on neon grid.',
      prompt: 'futuristic gadget packshot, neon rim lights, volumetric fog, cyberpunk palette',
      params: { style_strength: 0.65, aspect_ratio: '16:9' }
    },
    {
      name: 'White Studio',
      slug: 'white-studio',
      description: 'Classic ecommerce white sweep.',
      prompt: 'clean white studio sweep background, soft overhead lighting, realistic shadows',
      params: { style_strength: 0.4, aspect_ratio: '1:1' }
    },
    {
      name: 'Lifestyle Desk',
      slug: 'lifestyle-desk',
      description: 'Desk scene with natural light.',
      prompt: 'lifestyle desk scene with sunlight, plants, warm tones, minimal props',
      params: { style_strength: 0.55, aspect_ratio: '3:2' }
    }
  ];

  for (const template of templates) {
    await prisma.template.create({
      data: {
        ...template,
        engine: 'stability-sdxl',
        costCredits: 5
      }
    });
  }

  console.log('Database seeded');
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
