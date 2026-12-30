'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { Artwork } from '@/types/cocolor';
import { HomeTab, BookClubTab } from '@/components/FeedAndBookTabs';
import { UploadTab } from '@/components/UploadAndAtelierTabs';
import AuthAndAtelier, { UserProfile } from '@/components/AuthAndAtelier';
import BarcodeScanner from '@/components/BarcodeScanner';
import BookFoundModal from '@/components/BookFoundModal';
import { supabase } from '@/lib/supabase';
import {
  fetchArtworks,
  lookupBookByIsbn,
  getOrCreateBookByIsbn,
  getPageTemplate,
  BookInfo,
} from '@/lib/cocolorApi';

type TabType = 'home' | 'bookclub' | 'upload' | 'atelier';

export default function CoColorApp() {
  const [activeTab, setActiveTab] = useState<TabType>('home');
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [currentIsbn, setCurrentIsbn] = useState<string>('9781780671062');
  const [activeBook, setActiveBook] = useState<BookInfo | null>(null);
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [templateUrl, setTemplateUrl] = useState<string | undefined>(undefined);
  const [feedArtworks, setFeedArtworks] = useState<Artwork[]>([]);
  const [bookArtworks, setBookArtworks] = useState<Artwork[]>([]);
  const [showScannerModal, setShowScannerModal] = useState(false);
  const [scannedForUpload, setScannedForUpload] = useState<string>('');
  const [pendingBook, setPendingBook] = useState<BookInfo | null>(null);

  // Prüfen, ob Nutzer bereits eingeloggt ist
  useEffect(() => {
    supabase.auth.getUser().then(async ({ data }) => {
      if (data.user) {
        const { data: prof } = await supabase
          .from('profiles')
          .select('*')
          .eq('id', data.user.id)
          .maybeSingle();
        setProfile({
          id: data.user.id,
          email: data.user.email || '',
          username: prof?.username || '@' + (data.user.email || 'user').split('@')[0],
          display_name: prof?.display_name || (data.user.email || 'Künstler').split('@')[0],
        });
      }
    });
  }, []);

  const loadData = useCallback(async () => {
    const all = await fetchArtworks();
    setFeedArtworks(all);

    const book = await getOrCreateBookByIsbn(currentIsbn);
    setActiveBook(book);

    const pageArts = await fetchArtworks(currentIsbn, currentPage);
    setBookArtworks(pageArts);

    const tpl = await getPageTemplate(currentIsbn, currentPage);
    setTemplateUrl(tpl);
  }, [currentIsbn, currentPage]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-slate-900 pb-20">
      <div className="mx-auto max-w-md min-h-screen bg-[#F8FAFC] border-x border-slate-200/60">
        {activeTab === 'home' && (
          <HomeTab
            artworks={feedArtworks}
            onOpenBook={(p) => {
              setCurrentPage(p);
              setActiveTab('bookclub');
            }}
          />
        )}

        {activeTab === 'bookclub' && (
          <BookClubTab
            artworks={bookArtworks}
            book={activeBook}
            templateUrl={templateUrl}
            currentPage={currentPage}
            setCurrentPage={setCurrentPage}
            onOpenScanner={() => setShowScannerModal(true)}
          />
        )}

        {activeTab === 'upload' && (
          <UploadTab
            profile={profile}
            onGoToLogin={() => setActiveTab('atelier')}
            onOpenScanner={() => setShowScannerModal(true)}
            scannedIsbn={scannedForUpload}
            existingArtworks={feedArtworks}
            onUploadSuccess={(isbn, page) => {
              setCurrentIsbn(isbn);
              setCurrentPage(page);
              setActiveTab('bookclub');
              loadData();
            }}
          />
        )}

        {activeTab === 'atelier' && (
          <AuthAndAtelier
            profile={profile}
            onProfileChange={setProfile}
            artworks={feedArtworks}
          />
        )}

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
            <span className="text-lg">🎨</span><span>{profile ? 'Atelier' : 'Login'}</span>
          </button>
        </nav>

        {showScannerModal && (
          <BarcodeScanner
            onScanSuccess={async (isbn) => {
              setShowScannerModal(false);
              const found = await lookupBookByIsbn(isbn);
              setPendingBook(found);
            }}
            onClose={() => setShowScannerModal(false)}
          />
        )}

        {pendingBook && (
          <BookFoundModal
            initialBook={pendingBook}
            onConfirm={(savedBook) => {
              setPendingBook(null);
              setCurrentIsbn(savedBook.isbn);
              setActiveBook(savedBook);
              if (activeTab === 'upload') {
                setScannedForUpload(savedBook.isbn);
              } else {
                setCurrentPage(1);
                setActiveTab('bookclub');
              }
            }}
            onClose={() => setPendingBook(null)}
          />
        )}
      </div>
    </div>
  );
}
