'use client';

import React, { useState, useRef } from 'react';
import { WipStep } from '@/types/cocolor';

interface WipCarouselProps {
  steps: WipStep[];
}

export default function WipCarousel({ steps }: WipCarouselProps) {
  const [currentIndex, setCurrentIndex] = useState(Math.max(0, steps.length - 1));
  const touchStartX = useRef<number | null>(null);

  const currentStep = steps[currentIndex] || steps[0];

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current === null) return;
    const diff = touchStartX.current - e.changedTouches[0].clientX;

    if (diff > 40 && currentIndex < steps.length - 1) {
      setCurrentIndex((prev) => prev + 1);
    } else if (diff < -40 && currentIndex > 0) {
      setCurrentIndex((prev) => prev - 1);
    }
    touchStartX.current = null;
  };

  if (!currentStep) return null;

  return (
    <div className="w-full">
      <div
        className="relative aspect-square w-full overflow-hidden bg-slate-100 select-none"
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
      >
        <img
          src={currentStep.imageUrl}
          alt={currentStep.stageLabel}
          className="h-full w-full object-cover transition-opacity duration-200"
        />

        <div className="absolute top-3 right-3 rounded-full bg-orange-500/95 px-3 py-1 text-xs font-semibold text-white shadow-sm backdrop-blur-sm">
          {steps.length > 1 ? `${currentIndex + 1}/${steps.length} • ` : ''}
          {currentStep.stageLabel}
        </div>

        {currentIndex > 0 && (
          <button
            onClick={() => setCurrentIndex((prev) => prev - 1)}
            aria-label="Vorheriger Schritt"
            className="absolute left-2 top-1/2 -translate-y-1/2 flex h-7 w-7 items-center justify-center rounded-full bg-white/80 text-slate-700 shadow hover:bg-white"
          >
            ‹
          </button>
        )}
        {currentIndex < steps.length - 1 && (
          <button
            onClick={() => setCurrentIndex((prev) => prev + 1)}
            aria-label="Nächster Schritt"
            className="absolute right-2 top-1/2 -translate-y-1/2 flex h-7 w-7 items-center justify-center rounded-full bg-white/80 text-slate-700 shadow hover:bg-white"
          >
            ›
          </button>
        )}

        {steps.length > 1 && (
          <div className="absolute bottom-2.5 left-1/2 flex -translate-x-1/2 gap-1.5 rounded-full bg-black/30 px-2.5 py-1 backdrop-blur-xs">
            {steps.map((step, idx) => (
              <button
                key={step.id}
                onClick={() => setCurrentIndex(idx)}
                aria-label={`Schritt ${idx + 1}`}
                className={`h-1.5 rounded-full transition-all ${
                  idx === currentIndex ? 'w-4 bg-white' : 'w-1.5 bg-white/60'
                }`}
              />
            ))}
          </div>
        )}
      </div>

      <div className="px-4 pt-3">
        {currentStep.materials && currentStep.materials.length > 0 && (
          <div className="flex flex-wrap gap-1.5 mb-2">
            {currentStep.materials.map((mat, i) => (
              <span
                key={i}
                className="inline-flex items-center gap-1 rounded-full bg-sky-50 border border-sky-100 px-2.5 py-0.5 text-xs font-medium text-sky-700"
              >
                ✏️ {mat}
              </span>
            ))}
          </div>
        )}

        {currentStep.note && (
          <p className="text-sm text-slate-700 leading-snug">
            {currentStep.note}
          </p>
        )}
      </div>
    </div>
  );
}
