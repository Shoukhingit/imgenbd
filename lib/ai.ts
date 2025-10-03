const STABILITY_ENDPOINT = 'https://api.stability.ai/v2beta/stable-image/generate/sdxl';

type GenerateOptions = {
  prompt: string;
  inputUrl?: string | null;
  mode?: 'image-to-image' | 'text-to-image';
  params?: Record<string, unknown>;
};

export async function generateWithSDXL({ prompt, inputUrl, mode, params }: GenerateOptions): Promise<Buffer> {
  const apiKey = process.env.STABILITY_API_KEY;
  if (!apiKey) {
    throw new Error('Missing STABILITY_API_KEY');
  }

  const form = new FormData();
  form.append('prompt', prompt);
  form.append('output_format', 'webp');

  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null) {
        form.append(key, typeof value === 'string' ? value : JSON.stringify(value));
      }
    });
  }

  if (inputUrl) {
    const res = await fetch(inputUrl);
    if (!res.ok) {
      throw new Error('Failed to download input image for SDXL generation');
    }
    const arrayBuffer = await res.arrayBuffer();
    const blob = new Blob([arrayBuffer]);
    form.append('image', blob, 'input.png');
    form.append('mode', mode ?? 'image-to-image');
  } else {
    form.append('mode', mode ?? 'text-to-image');
  }

  const response = await fetch(STABILITY_ENDPOINT, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`
    },
    body: form
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`Stability API error: ${errorText}`);
  }

  const buffer = Buffer.from(await response.arrayBuffer());
  return buffer;
}
