'use client';

import React, { useState } from 'react';
import { Artwork } from '@/types/cocolor';
import WipCarousel from '@/components/WipCarousel';
import BookClubHeader from '@/components/BookClubHeader';
import { BookInfo, uploadImageToStorage, updateBookCover } from '@/lib/cocolorApi';

export function HomeTab({
  artworks,
  onOpenBookPage,
}: {
  artworks: Artwork[];
  onOpenBookPage: (bookIsbn: string, page: number) => void;
}) {
  const [subTab, setSubTab] = useState<'following' | 'discover'>('following');

  return (
    <div>
      <header className="sticky top-0 z-20 bg-white/95 backdrop-blur-md border-b border-slate-200/80 px-4 pt-3">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <div className="relative flex items-center">
              <span className="inline-block h-5 w-4 -rotate-12 rounded-full bg-[#0EA5E9]" />
              <span className="inline-block h-4 w-3.5 rotate-12 -ml-1 mt-1.5 rounded-full bg-[#F97316]" />
            </div>
            <div>
              <h1 className="text-xl font-extrabold text-slate-900 leading-none">CoColor</h1>
              <p className="text-[10px] text-slate-400">The Adult Coloring Club</p>
            </div>
          </div>
        </div>
        <div className="flex">
          <button
            onClick={() => setSubTab('following')}
            className={`flex-1 pb-2.5 text-sm font-semibold border-b-2 ${
              subTab === 'following' ? 'border-[#0EA5E9] text-[#0EA5E9]' : 'border-transparent text-slate-400'
            }`}
          >
            Abonniert
          </button>
          <button
            onClick={() => setSubTab('discover')}
            className={`flex-1 pb-2.5 text-sm font-semibold border-b-2 ${
              subTab === 'discover' ? 'border-[#0EA5E9] text-[#0EA5E9]' : 'border-transparent text-slate-400'
            }`}
          >
            Entdecken
          </button>
        </div>
      </header>

      <main className="divide-y divide-slate-200/80">
        {artworks.map((art) => (
          <article key={art.id} className="bg-white py-4">
            <div className="flex items-center justify-between px-4 mb-3">
              <div>
                <p className="text-sm font-bold text-slate-900">{art.artistHandle}</p>
                <button
                  onClick={() => onOpenBookPage(art.bookIsbn, art.pageNumber)}
                  className="text-xs font-medium text-[#0EA5E9] hover:underline text-left"
                >
                  📖 {art.bookTitle} • S. {art.pageNumber} → Im Buch-Club vergleichen
                </button>
              </div>
            </div>
            <WipCarousel steps={art.steps} />
          </article>
        ))}
      </main>
    </div>
  );
}

export function BookClubTab({
  artworks,
  allBooks,
  book,
  onSelectBook,
  pageSummaries,
  templateUrl,
  currentPage,
  setCurrentPage,
  onOpenScanner,
  onColorThisPage,
  onCoverUpdated,
}: {
  artworks: Artwork[];
  allBooks: BookInfo[];
  book: BookInfo | null;
  onSelectBook: (isbn: string) => void;
  pageSummaries: { pageNumber: number; count: number; previewUrl: string }[];
  templateUrl?: string;
  currentPage: number;
  setCurrentPage: React.Dispatch<React.SetStateAction<number>>;
  onOpenScanner: () => void;
  onColorThisPage: (isbn: string, page: number) => void;
  onCoverUpdated: () => void;
}) {
  const [view, setView] = useState<'stack' | 'grid'>('stack');

  return (
    <div>
      {/* EBENE 1: Alle 8 Bücher in der Buch-Galerie */}
      <div className="bg-white border-b border-slate-200/80 px-3 pt-3 pb-2.5">
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
            1. Buch-Galerie ({allBooks.length})
          </span>
          <button
            onClick={onOpenScanner}
            className="rounded-full bg-sky-50 px-2.5 py-1 text-xs font-bold text-[#0EA5E9]"
          >
            📷 Buch scannen
          </button>
        </div>

        <div className="flex gap-2.5 overflow-x-auto pb-1">
          {allBooks.map((b) => {
            const active = b.isbn === book?.isbn;
            return (
              <button
                key={b.isbn}
                onClick={() => onSelectBook(b.isbn)}
                className={`flex items-center gap-2 shrink-0 rounded-xl p-1.5 pr-3 border text-left transition ${
                  active
                    ? 'border-[#0EA5E9] bg-sky-50/70 shadow-2xs'
                    : 'border-slate-200 bg-slate-50 hover:bg-white'
                }`}
              >
                <img
                  src={b.cover_url}
                  alt={b.title}
                  className="h-10 w-10 rounded-lg object-cover bg-slate-200"
                />
                <div className="max-w-[120px]">
                  <p className="truncate text-xs font-bold text-slate-900">{b.title}</p>
                  <p className="truncate text-[10px] text-slate-500">{b.author}</p>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Nachträglicher Cover-Upload für jedes Buch */}
      {book && (
        <div className="bg-sky-50/70 border-b border-sky-100 px-3 py-2 flex items-center justify-between gap-2">
          <span className="text-[11px] font-medium text-slate-600">Cover hinzufügen/ändern:</span>
          <input
            type="file"
            accept="image/*"
            capture="environment"
            onChange={async (e) => {
              const file = e.target.files?.[0];
              if (!file) return;
              try {
                const url = await uploadImageToStorage(file, 'templates');
                await updateBookCover(book.isbn, url);
                onCoverUpdated();
              } catch (err: any) {
                alert('Fehler: ' + (err?.message || 'Cover-Upload fehlgeschlagen'));
              }
            }}
            className="max-w-[190px] text-[11px] text-slate-600 file:mr-2 file:rounded-lg file:border-0 file:bg-[#0EA5E9] file:px-2.5 file:py-1 file:font-bold file:text-white"
          />
        </div>
      )}

      <BookClubHeader
        title={book?.title || 'Malbuch wählen'}
        author={book?.author || 'Scan starten'}
        isbn={book?.isbn || ''}
        publisher={book?.publisher || ''}
        totalPages={book?.total_pages || 96}
        coverUrl={book?.cover_url || 'https://picsum.photos'}
        pageNumber={currentPage}
        pageTemplateUrl={templateUrl}
        onPrevPage={() => setCurrentPage((p) => Math.max(1, p - 1))}
        onNextPage={() => setCurrentPage((p) => p + 1)}
        onOpenScanner={onOpenScanner}
      />

      {/* EBENE 2: Seiten-Galerie dieses Buchs */}
      <div className="bg-slate-100/70 border-b border-slate-200/80 px-3 py-2.5">
        <div className="flex items-center justify-between mb-2">
          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
            2. Gemalte Seiten in diesem Buch
          </span>
          {book && (
            <button
              onClick={() => onColorThisPage(book.isbn, currentPage)}
              className="rounded-lg bg-[#F97316] px-2.5 py-1 text-[11px] font-bold text-white"
            >
              + Seite {currentPage} malen
            </button>
          )}
        </div>

        {pageSummaries.length === 0 ? (
          <p className="text-xs text-slate-400 py-1">
            Noch keine gemalten Seiten in diesem Buch. Starte mit „+ Seite {currentPage} malen“!
          </p>
        ) : (
          <div className="flex gap-2 overflow-x-auto pb-1">
            {pageSummaries.map((ps) => {
              const isSelected = ps.pageNumber === currentPage;
              return (
                <button
                  key={ps.pageNumber}
                  onClick={() => setCurrentPage(ps.pageNumber)}
                  className={`relative shrink-0 w-16 rounded-xl overflow-hidden border-2 bg-white transition ${
                    isSelected ? 'border-[#0EA5E9] shadow-xs' : 'border-transparent opacity-80'
                  }`}
                >
                  <img
                    src={ps.previewUrl}
                    alt={`Seite ${ps.pageNumber}`}
                    className="h-14 w-full object-cover bg-slate-200"
                  />
                  <div className="px-1 py-0.5 text-center bg-white">
                    <p className="text-[11px] font-bold text-slate-800">S. {ps.pageNumber}</p>
                    <p className="text-[9px] text-slate-500">{ps.count} {ps.count === 1 ? 'Bild' : 'Bilder'}</p>
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* EBENE 3: Werke zu dieser Seite */}
      <div className="px-3 pt-2.5 flex items-center justify-between">
        <span className="text-xs font-bold text-slate-700">
          3. Werke zu Seite {currentPage} ({artworks.length})
        </span>
        <div className="flex rounded-lg bg-slate-200/70 p-0.5">
          <button
            onClick={() => setView('stack')}
            className={`rounded-md px-2.5 py-1 text-[11px] font-semibold ${
              view === 'stack' ? 'bg-white text-[#0EA5E9]' : 'text-slate-500'
            }`}
          >
            Untereinander
          </button>
          <button
            onClick={() => setView('grid')}
            className={`rounded-md px-2.5 py-1 text-[11px] font-semibold ${
              view === 'grid' ? 'bg-white text-[#0EA5E9]' : 'text-slate-500'
            }`}
          >
            Nebeneinander
          </button>
        </div>
      </div>
      {artworks.length === 0 ? (
        <div className="p-8 text-center text-xs text-slate-400">
          Auf Seite {currentPage} hat noch niemand ein Bild geteilt.
        </div>
      ) : view === 'stack' ? (
        <div className="divide-y divide-slate-200/80 mt-2">
          {artworks.map((art) => (
            <article key={art.id} className="bg-white py-4">
              <p className="px-4 mb-3 text-sm font-bold text-slate-900">{art.artistHandle}</p>
              <WipCarousel steps={art.steps} />
            </article>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-2.5 p-3">
          {artworks.map((art) => {
            const latest = art.steps[art.steps.length - 1];
            if (!latest) return null;
            return (
              <div
                key={art.id}
                onClick={() => setView('stack')}
                className="rounded-xl bg-white border border-slate-200 overflow-hidden cursor-pointer"
              >
                <img src={latest.imageUrl} alt={art.artistHandle} className="aspect-square w-full object-cover" />
                <div className="p-2">
                  <p className="text-xs font-bold truncate">{art.artistHandle}</p>
                  <p className="text-[11px] text-sky-600 truncate">✏️ {latest.materials.join(', ')}</p>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
