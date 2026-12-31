'use client';

import React, { useState } from 'react';
import { Artwork } from '@/types/cocolor';
import WipCarousel from '@/components/WipCarousel';
import BookClubHeader from '@/components/BookClubHeader';
import { BookInfo, uploadImageToStorage, updateBookCover } from '@/lib/cocolorApi';


export function HomeTab({
  artworks,
  onOpenBook,
}: {
  artworks: Artwork[];
  onOpenBook: (page: number) => void;
}) {
  const [subTab, setSubTab] = useState<'following' | 'discover'>('following');
  const [likedIds, setLikedIds] = useState<Record<string, boolean>>({});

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
          <button
            onClick={() => onOpenBook(24)}
            className="rounded-full bg-sky-50 px-3 py-1.5 text-xs font-semibold text-[#0EA5E9]"
          >
            Zum Buch-Club →
          </button>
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
        {artworks.map((art) => {
          const isLiked = !!likedIds[art.id];
          return (
            <article key={art.id} className="bg-white py-4">
              <div className="flex items-center gap-2.5 px-4 mb-3">
                <img src={art.artistAvatar} alt={art.artistName} className="h-9 w-9 rounded-full object-cover" />
                <div>
                  <p className="text-sm font-bold text-slate-900">{art.artistHandle}</p>
                  <button
                    onClick={() => onOpenBook(art.pageNumber)}
                    className="text-xs text-slate-500 hover:text-[#0EA5E9]"
                  >
                    📖 {art.bookTitle} • S. {art.pageNumber}
                  </button>
                </div>
              </div>
              <WipCarousel steps={art.steps} />
              <div className="flex items-center gap-5 px-4 pt-3 mt-1">
                <button
                  onClick={() => setLikedIds((p) => ({ ...p, [art.id]: !p[art.id] }))}
                  className={`flex items-center gap-1.5 text-xs font-semibold ${
                    isLiked ? 'text-[#F97316]' : 'text-slate-600'
                  }`}
                >
                  <span>{isLiked ? '🧡' : '🤍'}</span>
                  <span>{art.likesCount + (isLiked ? 1 : 0)}</span>
                </button>
                <span className="text-xs font-semibold text-slate-600">💬 {art.commentsCount} Kommentare</span>
              </div>
            </article>
          );
        })}
      </main>
    </div>
  );
}

export function BookClubTab({
  artworks,
  book,
  templateUrl,
  currentPage,
  setCurrentPage,
  onOpenScanner,
}: {
  artworks: Artwork[];
  book: { isbn: string; title: string; author: string; cover_url: string; publisher?: string; total_pages?: number } | null;
  templateUrl?: string;
  currentPage: number;
  setCurrentPage: React.Dispatch<React.SetStateAction<number>>;
  onOpenScanner: () => void;
}) {
  const [view, setView] = useState<'stack' | 'grid'>('stack');

  return (
    <div>
      <BookClubHeader
        title={book?.title || 'Secret Garden'}
        author={book?.author || 'Johanna Basford'}
        isbn={book?.isbn || '9781780671062'}
        publisher={book?.publisher || 'Laurence King Publishing'}
        totalPages={book?.total_pages || 96}
        coverUrl={book?.cover_url || 'https://unsplash.com'}
        pageNumber={currentPage}
        pageTemplateUrl={templateUrl}
        onPrevPage={() => setCurrentPage((p) => Math.max(1, p - 1))}
        onNextPage={() => setCurrentPage((p) => p + 1)}
        onOpenScanner={onOpenScanner}
      />

      <div className="px-3 pt-3 pb-2">
        <div className="grid grid-cols-2 rounded-xl bg-slate-200/70 p-1">
          <button
            onClick={() => setView('stack')}
            className={`rounded-lg py-1.5 text-xs font-semibold ${
              view === 'stack' ? 'bg-white text-[#0EA5E9]' : 'text-slate-500'
            }`}
          >
            Untereinander
          </button>
          <button
            onClick={() => setView('grid')}
            className={`rounded-lg py-1.5 text-xs font-semibold ${
              view === 'grid' ? 'bg-white text-[#0EA5E9]' : 'text-slate-500'
            }`}
          >
            Nebeneinander (2er-Raster)
          </button>
        </div>
      </div>

      {artworks.length === 0 ? (
        <div className="p-8 text-center text-xs text-slate-400">
          Noch keine Bilder auf Seite {currentPage}. Sei der Erste und lade dein Werk im Tab „Teilen“ hoch!
        </div>
      ) : view === 'stack' ? (
        <div className="divide-y divide-slate-200/80">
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
