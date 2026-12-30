'use client';

import React, { useState } from 'react';
import { Artwork } from '@/types/cocolor';
import { HomeTab, BookClubTab } from '@/components/FeedAndBookTabs';
import { UploadTab, AtelierTab } from '@/components/UploadAndAtelierTabs';

const DEMO_ARTWORKS: Artwork[] = [
  {
    id: 'art-1',
    bookId: 'book-1',
    bookTitle: 'Secret Garden',
    bookAuthor: 'Johanna Basford',
    bookIsbn: '978-1780671062',
    bookPublisher: 'Laurence King Publishing',
    bookTotalPages: 96,
    bookCoverUrl: 'https://unsplash.com',
    pageNumber: 24,
    pageTemplateUrl: 'https://unsplash.com',
    artistName: 'Katja M.',
    artistHandle: '@ColoringKatja',
    artistAvatar: 'https://unsplash.com',
    likesCount: 48,
    commentsCount: 9,
    steps: [
      {
        id: 's1',
        stepNumber: 1,
        stageLabel: '1. Rohversion',
        imageUrl: 'https://unsplash.com',
        note: 'Erste Grundierung der Blütenblätter gestartet.',
        materials: ['Polychromos'],
        createdAt: 'vor 2 Tagen',
      },
      {
        id: 's2',
        stepNumber: 2,
        stageLabel: '2. In Arbeit',
        imageUrl: 'https://unsplash.com',
        note: 'Schattierungen in den Blättern ausgearbeitet.',
        materials: ['Polychromos', 'Caran d’Ache Blender'],
        createdAt: 'Gestern',
      },
      {
        id: 's3',
        stepNumber: 3,
        stageLabel: '3. Überarbeitet',
        imageUrl: 'https://unsplash.com',
        note: 'Fast fertig! Fehlt nur noch der dunkle Hintergrund.',
        materials: ['Polychromos', 'Blender', 'Weißer Gelstift'],
        createdAt: 'vor 2 Std.',
      },
    ],
  },
];

type TabType = 'home' | 'bookclub' | 'upload' | 'atelier';

export default function CoColorApp() {
  const [activeTab, setActiveTab] = useState<TabType>('home');
  const [currentPage, setCurrentPage] = useState<number>(24);
  const [showScannerModal, setShowScannerModal] = useState(false);

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-slate-900 pb-20">
      <div className="mx-auto max-w-md min-h-screen bg-[#F8FAFC] border-x border-slate-200/60">
        {activeTab === 'home' && (
          <HomeTab
            artworks={DEMO_ARTWORKS}
            onOpenBook={(p) => { setCurrentPage(p); setActiveTab('bookclub'); }}
          />
        )}
        {activeTab === 'bookclub' && (
          <BookClubTab
            artworks={DEMO_ARTWORKS}
            currentPage={currentPage}
            setCurrentPage={setCurrentPage}
            onOpenScanner={() => setShowScannerModal(true)}
          />
        )}
        {activeTab === 'upload' && <UploadTab onOpenScanner={() => setShowScannerModal(true)} />}
        {activeTab === 'atelier' && <AtelierTab artworks={DEMO_ARTWORKS} />}

        <nav className="fixed bottom-0 left-0 right-0 z-30 mx-auto max-w-md bg-white/95 border-t border-slate-200 px-2 py-1.5 grid grid-cols-4">
          <button onClick={() => setActiveTab('home')} className={`flex flex-col items-center py-1 text-[11px] font-semibold ${activeTab === 'home' ? 'text-[#0EA5E9]' : 'text-slate-400'}`}>
            <span className="text-lg">🏠</span><span>Home</span>
          </button>
          <button onClick={() => setActiveTab('bookclub')} className={`flex flex-col items-center py-1 text-[11px] font-semibold ${activeTab === 'bookclub' ? 'text-[#0EA5E9]' : 'text-slate-400'}`}>
            <span className="text-lg">📖</span><span>Buch-Club</span>
          </button>
          <button onClick={() => setActiveTab('upload')} className={`flex flex-col items-center py-1 text-[11px] font-semibold ${activeTab === 'upload' ? 'text-[#F97316]' : 'text-slate-400'}`}>
            <span className="text-lg">➕</span><span>Teilen</span>
          </button>
          <button onClick={() => setActiveTab('atelier')} className={`flex flex-col items-center py-1 text-[11px] font-semibold ${activeTab === 'atelier' ? 'text-[#0EA5E9]' : 'text-slate-400'}`}>
            <span className="text-lg">🎨</span><span>Atelier</span>
          </button>
        </nav>

        {showScannerModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4" onClick={() => setShowScannerModal(false)}>
            <div className="w-full max-w-sm rounded-2xl bg-white p-5 text-center" onClick={(e) => e.stopPropagation()}>
              <h3 className="text-base font-bold mb-2">ISBN-Barcode scannen</h3>
              <p className="text-xs text-slate-500 mb-4">Hier docken wir als Nächstes den scharfen Autofokus-Scanner an.</p>
              <button onClick={() => setShowScannerModal(false)} className="w-full rounded-xl bg-[#0EA5E9] py-2.5 text-sm font-semibold text-white">Schließen</button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
