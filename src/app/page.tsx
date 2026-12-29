'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Camera, Search, BookOpen, Sparkles } from 'lucide-react';
import BarcodeScanner from '@/components/BarcodeScanner';
import { supabase } from '@/lib/supabase';
import { fetchBookByIsbn, BookInfo } from '@/lib/bookApi';

export default function HomePage() {
  const router = useRouter();
  const [showScanner, setShowScanner] = useState(false);
  const [manualIsbn, setManualIsbn] = useState('');
  const [loading, setLoading] = useState(false);
  const [recentBooks, setRecentBooks] = useState<BookInfo[]>([]);

  useEffect(() => {
    supabase
      .from('books')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(8)
      .then(({ data }) => {
        if (data) setRecentBooks(data);
      });
  }, []);

  async function handleIsbnFound(rawIsbn: string) {
    const cleanIsbn = rawIsbn.replace(/[^0-9X]/gi, '');
    if (!cleanIsbn) return;

    setShowScanner(false);
    setLoading(true);

    const { data: existing } = await supabase
      .from('books')
      .select('*')
      .eq('isbn', cleanIsbn)
      .single();

    if (!existing) {
      const bookInfo = await fetchBookByIsbn(cleanIsbn);
      await supabase.from('books').insert([bookInfo]);
    }

    setLoading(false);
    router.push(`/book/${cleanIsbn}`);
  }

  return (
    <main className="min-h-screen bg-slate-50 pb-16">
      {/* Header mit CoColor Brand */}
      <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/90 backdrop-blur">
        <div className="mx-auto flex max-w-2xl items-center justify-between px-4 py-3">
          <div className="flex items-center gap-2.5">
            {/* Stilisiertes Doppel-Tropfen Herz in Himmelblau & Orange */}
            <svg className="h-9 w-9" viewBox="0 0 40 40" fill="none">
              <path
                d="M18.5 34C18.5 34 5 25.5 5 14.5C5 9.8 8.5 6.5 12.8 6.5C15.8 6.5 18.2 8.4 18.8 11.2C19.2 15.5 18.5 34 18.5 34Z"
                fill="#0EA5E9"
              />
              <path
                d="M21.5 34C21.5 34 35 25.5 35 14.5C35 9.8 31.5 6.5 27.2 6.5C24.2 6.5 21.8 8.4 21.2 11.2C20.8 15.5 21.5 34 21.5 34Z"
                fill="#F97316"
              />
            </svg>
            <div>
              <h1 className="text-xl font-extrabold tracking-tight text-slate-900 leading-none">
                CoColor
              </h1>
              <p className="text-[10px] font-semibold tracking-widest text-slate-500 uppercase mt-0.5">
                The Adult Coloring Club
              </p>
            </div>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-2xl px-4 pt-6 space-y-6">
        {/* Hero Scan Box */}
        <section className="rounded-3xl bg-gradient-to-br from-sky-500 via-sky-600 to-orange-500 p-6 text-white shadow-lg">
          <div className="inline-flex items-center gap-1.5 rounded-full bg-white/20 px-3 py-1 text-xs font-medium backdrop-blur-sm mb-3">
            <Sparkles className="h-3.5 w-3.5" />
            <span>Gemeinsam ausmalen &amp; Prozesse teilen</span>
          </div>
          <h2 className="text-2xl font-bold leading-snug">
            Scanne dein Ausmalbuch &amp; entdecke deine Seiten-Community
          </h2>
          <p className="mt-1.5 text-sm text-sky-50">
            Halte die Kamera auf den ISBN-Barcode auf der Rückseite deines Buchs.
          </p>

          <button
            onClick={() => setShowScanner(true)}
            disabled={loading}
            className="mt-5 flex w-full items-center justify-center gap-2.5 rounded-2xl bg-white py-3.5 px-5 text-base font-bold text-slate-900 shadow-md transition hover:bg-orange-50 active:scale-[0.99]"
          >
            <Camera className="h-5 w-5 text-orange-500" />
            <span>{loading ? 'Buch wird gesucht...' : 'ISBN-Barcode jetzt scannen'}</span>
          </button>

          {/* Manuelle Eingabe als Alternative */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleIsbnFound(manualIsbn);
            }}
            className="mt-3 flex gap-2"
          >
            <input
              type="text"
              value={manualIsbn}
              onChange={(e) => setManualIsbn(e.target.value)}
              placeholder="Oder ISBN eintippen (z.B. 9781780671062)"
              className="w-full rounded-xl bg-white/95 px-3.5 py-2.5 text-sm text-slate-900 placeholder-slate-400 focus:outline-none"
            />
            <button
              type="submit"
              disabled={loading || !manualIsbn.trim()}
              className="flex items-center justify-center rounded-xl bg-orange-500 px-4 py-2.5 font-semibold text-white hover:bg-orange-600 disabled:opacity-50"
            >
              <Search className="h-4 w-4" />
            </button>
          </form>
        </section>

        {/* Zuletzt entdeckte Bücher */}
        <section>
          <div className="mb-3 flex items-center justify-between">
            <h3 className="text-sm font-bold uppercase tracking-wider text-slate-500">
              Bücher im Club
            </h3>
          </div>

          {recentBooks.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center">
              <BookOpen className="mx-auto h-8 w-8 text-sky-400 mb-2" />
              <p className="text-sm font-medium text-slate-700">
                Noch kein Buch gescannt
              </p>
              <p className="text-xs text-slate-500 mt-1">
                Scanne dein erstes Ausmalbuch oben, um den Club dafür zu eröffnen!
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {recentBooks.map((book) => (
                <button
                  key={book.isbn}
                  onClick={() => router.push(`/book/${book.isbn}`)}
                  className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white p-3 text-left shadow-sm transition hover:border-sky-300 hover:shadow"
                >
                  {book.cover_url ? (
                    <img
                      src={book.cover_url}
                      alt={book.title}
                      className="h-16 w-12 rounded-lg object-cover bg-slate-100 shrink-0"
                    />
                  ) : (
                    <div className="flex h-16 w-12 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-sky-100 to-orange-100 text-sky-600">
                      <BookOpen className="h-5 w-5" />
                    </div>
                  )}
                  <div className="min-w-0">
                    <p className="truncate text-sm font-bold text-slate-900">
                      {book.title}
                    </p>
                    <p className="truncate text-xs text-slate-500">{book.author}</p>
                    <span className="mt-1 inline-block rounded-md bg-slate-100 px-2 py-0.5 text-[10px] font-mono text-slate-600">
                      ISBN {book.isbn}
                    </span>
                  </div>
                </button>
              ))}
            </div>
          )}
        </section>
      </div>

      {showScanner && (
        <BarcodeScanner
          onScanSuccess={handleIsbnFound}
          onClose={() => setShowScanner(false)}
        />
      )}
    </main>
  );
}
