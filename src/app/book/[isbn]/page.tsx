'use client';
import { Suspense, useEffect, useState, use } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowLeft, ChevronLeft, ChevronRight, Plus, BookOpen, Upload, X } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { BookInfo } from '@/lib/bookApi';

function BookContent({ params }: { params: Promise<{ isbn: string }> }) {
  const { isbn } = use(params);
  const router = useRouter();
  const [book, setBook] = useState<BookInfo | null>(null);
  const [pageNumber, setPageNumber] = useState<number>(1);
  const [artworks, setArtworks] = useState<any[]>([]);
  const [showUpload, setShowUpload] = useState(false);
  const [artistName, setArtistName] = useState('');
  const [stage, setStage] = useState('zwischenstand');
  const [note, setNote] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    supabase.from('books').select('*').eq('isbn', isbn).single().then(({ data }) => { if (data) setBook(data); });
  }, [isbn]);

  async function loadArtworks() {
    const { data } = await supabase.from('artworks').select('*, artwork_steps(*), comments(*)').eq('book_isbn', isbn).eq('page_number', pageNumber);
    if (data) setArtworks(data);
  }

  useEffect(() => { loadArtworks(); }, [isbn, pageNumber]);

  async function handleUpload(e: React.FormEvent) {
    e.preventDefault();
    if (!file) return;
    setUploading(true);
    const filePath = isbn + '/' + pageNumber + '/' + Date.now() + '.jpg';
    await supabase.storage.from('artworks').upload(filePath, file);
    const { data: urlData } = supabase.storage.from('artworks').getPublicUrl(filePath);
    const { data: newArt } = await supabase.from('artworks').insert([{ book_isbn: isbn, page_number: pageNumber, artist_name: artistName || 'Fan' }]).select().single();
    if (newArt) {
      await supabase.from('artwork_steps').insert([{ artwork_id: newArt.id, stage, image_url: urlData.publicUrl, note, step_order: 1 }]);
    }
    setUploading(false);
    setShowUpload(false);
    setFile(null);
    loadArtworks();
  }

  return (
    <main className="min-h-screen bg-slate-50 pb-16">
      <header className="bg-white border-b p-4 flex items-center gap-3">
        <button onClick={() => router.push('/')} className="p-2"><ArrowLeft className="h-5 w-5" /></button>
        {book?.cover_url ? <img src={book.cover_url} alt="" className="h-12 w-9 rounded object-cover" /> : <BookOpen className="h-6 w-6 text-sky-500" />}
        <div>
          <h1 className="font-bold text-sm">{book?.title || 'Buch ' + isbn}</h1>
          <p className="text-xs text-slate-500">Seite {pageNumber}</p>
        </div>
      </header>
      <div className="flex items-center justify-between bg-white px-4 py-2 border-b">
        <button onClick={() => setPageNumber(p => Math.max(1, p - 1))} className="flex items-center text-xs font-bold text-sky-600"><ChevronLeft className="h-4 w-4" /> Zurück</button>
        <span className="font-bold text-sm">Seite {pageNumber}</span>
        <button onClick={() => setPageNumber(p => p + 1)} className="flex items-center text-xs font-bold text-orange-500">Weiter <ChevronRight className="h-4 w-4" /></button>
      </div>
      <div className="max-w-xl mx-auto p-4 space-y-4">
        <button onClick={() => setShowUpload(true)} className="w-full py-3 rounded-2xl bg-gradient-to-r from-sky-500 to-orange-500 text-white font-bold text-sm flex items-center justify-center gap-2">
          <Plus className="h-4 w-4" /> Mein Bild auf Seite {pageNumber} teilen
        </button>
        {artworks.map((art) => (
          <div key={art.id} className="bg-white rounded-2xl border p-4 space-y-2">
            <p className="font-bold text-sm">{art.artist_name}</p>
            {art.artwork_steps?.map((s: any) => (
              <div key={s.id} className="space-y-1">
                <span className="text-xs font-semibold px-2 py-0.5 rounded bg-sky-100 text-sky-700">{s.stage}</span>
                <img src={s.image_url} alt="" className="w-full rounded-xl max-h-96 object-contain bg-slate-100" />
                {s.note && <p className="text-xs text-slate-600">{s.note}</p>}
              </div>
            ))}
          </div>
        ))}
      </div>
      {showUpload && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center p-4 z-50">
          <form onSubmit={handleUpload} className="bg-white rounded-2xl p-5 w-full max-w-md space-y-3">
            <div className="flex justify-between items-center">
              <h3 className="font-bold text-sm">Bild hochladen (Seite {pageNumber})</h3>
              <button type="button" onClick={() => setShowUpload(false)}><X className="h-5 w-5" /></button>
            </div>
            <input type="text" placeholder="Dein Name" value={artistName} onChange={e => setArtistName(e.target.value)} className="w-full border rounded-xl p-2 text-sm" />
            <select value={stage} onChange={e => setStage(e.target.value)} className="w-full border rounded-xl p-2 text-sm">
              <option value="rohversion">Rohversion</option>
              <option value="zwischenstand">In Arbeit (WIP)</option>
              <option value="ueberarbeitet">Überarbeitet</option>
              <option value="final">Final</option>
            </select>
            <input type="text" placeholder="Notiz (optional)" value={note} onChange={e => setNote(e.target.value)} className="w-full border rounded-xl p-2 text-sm" />
            <input type="file" accept="image/*" required onChange={e => setFile(e.target.files?.[0] || null)} className="text-xs" />
            <button type="submit" disabled={uploading} className="w-full py-2.5 rounded-xl bg-sky-500 text-white font-bold text-sm flex items-center justify-center gap-2">
              <Upload className="h-4 w-4" /> {uploading ? 'Lädt...' : 'Hochladen'}
            </button>
          </form>
        </div>
      )}
    </main>
  );
}

export default function BookPage({ params }: { params: Promise<{ isbn: string }> }) {
  return (
    <Suspense fallback={<div className="p-8 text-center text-sm text-slate-500">Lade Buch...</div>}>
      <BookContent params={params} />
    </Suspense>
  );
}
