'use client';

import { useRef, useState } from 'react';
import Image from 'next/image';
import { Upload } from 'lucide-react';
import { cn } from '@/lib/utils';

interface FileDropProps {
  onFile: (file: File) => void;
  className?: string;
}

export function FileDrop({ onFile, className }: FileDropProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [preview, setPreview] = useState<string | null>(null);

  const handleFiles = (files: FileList | null) => {
    if (!files || files.length === 0) return;
    const file = files[0];
    if (!['image/png', 'image/jpeg', 'image/webp'].includes(file.type)) {
      alert('Please upload a PNG, JPG, or WebP image.');
      return;
    }
    setPreview(URL.createObjectURL(file));
    onFile(file);
  };

  return (
    <div
      className={cn(
        'flex cursor-pointer flex-col items-center justify-center gap-3 rounded-2xl border border-dashed border-slate-700 bg-slate-900/40 p-8 text-center transition hover:border-primary-400 hover:bg-slate-900/70',
        className
      )}
      onDragOver={(event) => {
        event.preventDefault();
        event.stopPropagation();
      }}
      onDrop={(event) => {
        event.preventDefault();
        event.stopPropagation();
        handleFiles(event.dataTransfer.files);
      }}
      onClick={() => inputRef.current?.click()}
    >
      {preview ? (
        <div className="relative h-40 w-40 overflow-hidden rounded-xl border border-slate-700">
          <Image src={preview} alt="Preview" fill className="object-cover" />
        </div>
      ) : (
        <Upload className="h-10 w-10 text-primary-300" />
      )}
      <div className="space-y-1">
        <p className="text-sm font-medium text-slate-100">Drop your product photo</p>
        <p className="text-xs text-slate-400">PNG, JPG or WebP up to 5MB</p>
      </div>
      <input
        ref={inputRef}
        type="file"
        className="hidden"
        accept="image/png,image/jpeg,image/webp"
        onChange={(event) => handleFiles(event.target.files)}
      />
    </div>
  );
}
