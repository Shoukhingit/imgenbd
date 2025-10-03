'use client';

import { useState } from 'react';
import Image from 'next/image';
import { cn } from '@/lib/utils';

interface BeforeAfterSliderProps {
  beforeSrc: string;
  afterSrc: string;
  alt?: string;
  className?: string;
}

export function BeforeAfterSlider({ beforeSrc, afterSrc, alt = 'Before and after', className }: BeforeAfterSliderProps) {
  const [position, setPosition] = useState(50);

  return (
    <div className={cn('relative overflow-hidden rounded-3xl border border-slate-800 bg-slate-900/70', className)}>
      <div className="relative aspect-[4/3] w-full">
        <Image src={afterSrc} alt={alt} fill className="object-cover" priority />
        <div className="absolute inset-0 overflow-hidden" style={{ width: `${position}%` }}>
          <Image src={beforeSrc} alt={alt} fill className="object-cover" priority />
        </div>
        <div className="absolute inset-y-0" style={{ left: `${position}%` }}>
          <div className="h-full w-[3px] -translate-x-1/2 bg-primary-400 shadow-xl"></div>
        </div>
      </div>
      <input
        type="range"
        min={0}
        max={100}
        value={position}
        onChange={(event) => setPosition(Number(event.target.value))}
        className="absolute bottom-4 left-1/2 w-1/2 -translate-x-1/2"
        aria-label="Adjust before and after view"
      />
    </div>
  );
}
