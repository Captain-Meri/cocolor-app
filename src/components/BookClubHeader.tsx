'use client';

import React, { useState } from 'react';

interface BookClubHeaderProps {
  title: string;
  author: string;
  isbn: string;
  publisher?: string;
  totalPages?: number;
  coverUrl: string;
  pageNumber: number;
  pageTemplateUrl?: string;
  onPrevPage: () => void;
  onNextPage: () => void;
  onOpenScanner: () => void;
}

export default function BookClubHeader({
  title,
  author,
  isbn,
  publisher = 'Unbekannter Verlag',
  totalPages = 96,
  coverUrl,
  pageNumber,
  pageTemplateUrl,
  onPrevPage,
  onNextPage,
  onOpenScanner,
}: BookClubHeaderProps) {
  const [showBookInfo, setShowBookInfo] = useState(false);
  const [showTemplateZoom, setShowTemplateZoom] = useState(false);

  return (
    <>
      <div className="sticky top-0 z-20 bg-white/95 backdrop-blur-md border-b border-slate-200/80 px-3 py-2.5">
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs font-bold uppercase tracking-wider text-sky-500">
            Buch-Club
          </span>
          <button
            onClick={onOpenScanner}
            className="flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-sky-50 hover:text-sky-600 transition"
          >
            <span>📷</span>
            <span>Buch wechseln / Scan</span>
          </button>
        </div>

        {/* Reihenfolge: [Cover] | Titel + ⓘ | [Vorlage] | ← S. 24 → */}
        <div className="flex items-center justify-between gap-2">
          {/* 1. Buch-Cover */}
          <button
            onClick={() => setShowBookInfo(true)}
            className="h-11 w-11 shrink-0 overflow-hidden rounded-lg border border-slate-200 bg-slate-100 shadow-2xs"
            title="Buch-Details anzeigen"
          >
            <img
              src={coverUrl}
              alt={title}
              className="h-full w-full object-cover"
            />
          </button>

          {/* 2. Buchtitel + Info-Icon (ⓘ) & Autor */}
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-1">
              <h2 className="truncate text-sm font-bold text-slate-900">
                {title}
              </h2>
              <button
                onClick={() => setShowBookInfo(true)}
                aria-label="Buch-Informationen"
                className="shrink-0 text-sky-500 hover:text-sky-600 text-xs font-bold"
              >
                ⓘ
              </button>
            </div>
            <p className="truncate text-xs text-slate-500">{author}</p>
          </div>

          {/* 3. Quadratische Seiten-Vorlage (Rohbild) */}
          <button
            onClick={() => pageTemplateUrl && setShowTemplateZoom(true)}
            className="relative h-11 w-11 shrink-0 overflow-hidden rounded-lg border border-dashed border-slate-300 bg-slate-50 flex items-center justify-center"
            title="Unbemalte Seiten-Vorlage vergrößern"
          >
            {pageTemplateUrl ? (
              <img
                src={pageTemplateUrl}
                alt={`Vorlage Seite ${pageNumber}`}
                className="h-full w-full object-cover"
              />
            ) : (
              <span className="text-[10px] text-center leading-tight text-slate-400 px-0.5">
                Rohbild
              </span>
            )}
          </button>

          {/* 4. Kompakte Seitennavigation (← S. 24 →) */}
          <div className="flex shrink-0 items-center gap-1 rounded-lg bg-slate-100 px-1.5 py-1">
            <button
              onClick={onPrevPage}
              disabled={pageNumber <= 1}
              aria-label="Vorherige Seite"
              className="flex h-6 w-6 items-center justify-center rounded text-xs font-bold text-slate-700 hover:bg-white disabled:opacity-30 transition"
            >
              ←
            </button>
            <span className="min-w-[38px] text-center text-xs font-semibold text-slate-800">
              S. {pageNumber}
            </span>
            <button
              onClick={onNextPage}
              aria-label="Nächste Seite"
              className="flex h-6 w-6 items-center justify-center rounded text-xs font-bold text-slate-700 hover:bg-white transition"
            >
              →
            </button>
          </div>
        </div>
      </div>

      {/* Modal 1: Buch-Details (ISBN, Verlag, Seitenanzahl) */}
      {showBookInfo && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/40 p-4 backdrop-blur-xs"
          onClick={() => setShowBookInfo(false)}
        >
          <div
            className="w-full max-w-sm rounded-2xl bg-white p-5 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start gap-3.5">
              <img
                src={coverUrl}
                alt={title}
                className="h-20 w-20 rounded-xl object-cover border border-slate-200"
              />
              <div className="flex-1">
                <h3 className="text-base font-bold text-slate-900">{title}</h3>
                <p className="text-sm text-slate-500">{author}</p>
                <div className="mt-2 space-y-1 text-xs text-slate-600">
                  <p>
                    <span className="font-semibold">ISBN:</span> {isbn}
                  </p>
                  <p>
                    <span className="font-semibold">Verlag:</span> {publisher}
                  </p>
                  <p>
                    <span className="font-semibold">Umfang:</span> {totalPages} Seiten
                  </p>
                </div>
              </div>
            </div>
            <button
              onClick={() => setShowBookInfo(false)}
              className="mt-5 w-full rounded-xl bg-sky-500 py-2.5 text-sm font-semibold text-white hover:bg-sky-600"
            >
              Schließen
            </button>
          </div>
        </div>
      )}

      {/* Modal 2: Vollbild-Vorschau der unbemalten Rohseite */}
      {showTemplateZoom && pageTemplateUrl && (
        <div
          className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-black/80 p-4 backdrop-blur-xs"
          onClick={() => setShowTemplateZoom(false)}
        >
          <div
            className="relative max-w-md w-full rounded-2xl bg-white p-3 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-2 px-1">
              <span className="text-xs font-bold text-slate-700">
                Unbemalte Vorlage • Seite {pageNumber}
              </span>
              <button
                onClick={() => setShowTemplateZoom(false)}
                className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-bold text-slate-600"
              >
                ✕
              </button>
            </div>
            <img
              src={pageTemplateUrl}
              alt={`Vorlage Seite ${pageNumber}`}
              className="w-full rounded-xl object-contain max-h-[70vh] bg-slate-50"
            />
          </div>
        </div>
      )}
    </>
  );
}

