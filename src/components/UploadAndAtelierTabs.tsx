'use client';

import React, { useState, useEffect } from 'react';
import { Artwork } from '@/types/cocolor';
import { UserProfile } from '@/components/AuthAndAtelier';
import {
  getOrCreateBookByIsbn,
  uploadImageToStorage,
  createNewArtworkWithStep,
  addWipStepToArtwork,
  savePageTemplate,
} from '@/lib/cocolorApi';

export function UploadTab({
  profile,
  onGoToLogin,
  onOpenScanner,
  scannedIsbn,
  existingArtworks,
  onUploadSuccess,
}: {
  profile: UserProfile | null;
  onGoToLogin: () => void;
  onOpenScanner: () => void;
  scannedIsbn?: string;
  existingArtworks: Artwork[];
  onUploadSuccess: (bookIsbn: string, pageNumber: number) => void;
}) {
  const [uploadMode, setUploadMode] = useState<'new' | 'wip'>('new');
  const [isbnInput, setIsbnInput] = useState(scannedIsbn || '');
  const [pageNumber, setPageNumber] = useState(1);
  const [selectedArtworkId, setSelectedArtworkId] = useState(existingArtworks[0]?.id || '');
  const [stage, setStage] = useState('1. Rohversion');
  const [materialInput, setMaterialInput] = useState('');
  const [note, setNote] = useState('');
  const [artFile, setArtFile] = useState<File | null>(null);
  const [templateFile, setTemplateFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (scannedIsbn) setIsbnInput(scannedIsbn);
  }, [scannedIsbn]);

  // Wenn nicht eingeloggt -> direkt zum Profil-Login schicken
  if (!profile) {
    return (
      <div className="p-6 text-center">
        <div className="rounded-2xl bg-white p-6 border border-slate-200/80 space-y-3">
          <p className="text-sm font-bold text-slate-800">Bitte zuerst anmelden</p>
          <p className="text-xs text-slate-500">
            Erstelle kurz dein Atelier-Profil, damit deine Fotos deinem Namen zugeordnet werden.
          </p>
          <button
            onClick={onGoToLogin}
            className="w-full rounded-xl bg-[#0EA5E9] py-2.5 text-sm font-bold text-white"
          >
            Zum Profil / Login →
          </button>
        </div>
      </div>
    );
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!artFile) return alert('Bitte fotografiere oder wähle zuerst deine Malseite aus.');

    setLoading(true);
    try {
      const materials = materialInput.split(',').map((m) => m.trim()).filter(Boolean);
      const imageUrl = await uploadImageToStorage(artFile, 'steps');

      if (uploadMode === 'new') {
        if (!isbnInput.trim()) {
          alert('Bitte scanne zuerst dein Buch oder gib die ISBN ein.');
          setLoading(false);
          return;
        }
        const book = await getOrCreateBookByIsbn(isbnInput);

        if (templateFile) {
          const tplUrl = await uploadImageToStorage(templateFile, 'templates');
          await savePageTemplate(book.isbn, pageNumber, tplUrl);
        }

        await createNewArtworkWithStep({
          bookIsbn: book.isbn,
          pageNumber,
          artistName: profile.display_name,
          stage,
          imageUrl,
          note,
          materials,
        });
        onUploadSuccess(book.isbn, pageNumber);
      } else {
        const target = existingArtworks.find((a) => a.id === selectedArtworkId) || existingArtworks[0];
        if (!target) {
          alert('Kein bestehendes Werk gefunden.');
          setLoading(false);
          return;
        }
        await addWipStepToArtwork({
          artworkId: target.id,
          stepOrder: (target.steps?.length || 0) + 1,
          stage,
          imageUrl,
          note,
          materials,
        });
        onUploadSuccess(target.bookIsbn, target.pageNumber);
      }
    } catch (err: any) {
      alert('Upload-Fehler: ' + (err?.message || 'Bitte Supabase Storage prüfen'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="p-4">
      <h2 className="text-lg font-extrabold text-slate-900 mb-3">Malseite festhalten</h2>

      <div className="grid grid-cols-2 rounded-xl bg-slate-200/70 p-1 mb-4">
        <button
          type="button"
          onClick={() => setUploadMode('new')}
          className={`rounded-lg py-2 text-xs font-semibold ${
            uploadMode === 'new' ? 'bg-white text-[#0EA5E9] shadow-2xs' : 'text-slate-600'
          }`}
        >
          Neue Seite starten
        </button>
        <button
          type="button"
          onClick={() => setUploadMode('wip')}
          className={`rounded-lg py-2 text-xs font-semibold ${
            uploadMode === 'wip' ? 'bg-white text-[#F97316] shadow-2xs' : 'text-slate-600'
          }`}
        >
          + WIP-Schritt anhängen
        </button>
      </div>

      <div className="space-y-3.5 bg-white p-4 rounded-2xl border border-slate-200/80">
        {uploadMode === 'new' ? (
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Buch (ISBN) *</label>
            <div className="flex gap-2">
              <input
                type="text"
                value={isbnInput}
                onChange={(e) => setIsbnInput(e.target.value)}
                placeholder="Barcode scannen oder ISBN..."
                className="flex-1 rounded-xl border border-slate-200 px-3 py-2 text-sm"
              />
              <button
                type="button"
                onClick={onOpenScanner}
                className="rounded-xl bg-sky-50 px-3 py-2 text-xs font-bold text-[#0EA5E9] border border-sky-200"
              >
                📷 Scan
              </button>
            </div>
          </div>
        ) : (
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Bestehendes Werk</label>
            <select
              value={selectedArtworkId}
              onChange={(e) => setSelectedArtworkId(e.target.value)}
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm bg-white"
            >
              {existingArtworks.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.bookTitle} • S. {a.pageNumber} ({a.steps.length} Schritte)
                </option>
              ))}
            </select>
          </div>
        )}

        <div className="grid grid-cols-2 gap-3">
          {uploadMode === 'new' && (
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Seitenzahl *</label>
              <input
                type="number"
                min={1}
                value={pageNumber}
                onChange={(e) => setPageNumber(Number(e.target.value))}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
              />
            </div>
          )}
          <div className={uploadMode === 'wip' ? 'col-span-2' : ''}>
            <label className="block text-xs font-bold text-slate-700 mb-1">Mal-Stufe</label>
            <select
              value={stage}
              onChange={(e) => setStage(e.target.value)}
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm bg-white"
            >
              <option>1. Rohversion</option>
              <option>2. In Arbeit</option>
              <option>3. Überarbeitet</option>
              <option>4. Final</option>
            </select>
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">
            Malseite fotografieren / wählen *
          </label>
          <input
            type="file"
            accept="image/*"
            capture="environment"
            onChange={(e) => setArtFile(e.target.files?.[0] || null)}
            className="w-full text-xs text-slate-600 file:mr-3 file:rounded-lg file:border-0 file:bg-orange-50 file:px-3 file:py-2 file:font-bold file:text-[#F97316]"
          />
        </div>

        {uploadMode === 'new' && (
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Optional: Unbemalte Rohseite fotografieren
            </label>
            <input
              type="file"
              accept="image/*"
              capture="environment"
              onChange={(e) => setTemplateFile(e.target.files?.[0] || null)}
              className="w-full text-xs text-slate-600 file:mr-3 file:rounded-lg file:border-0 file:bg-sky-50 file:px-3 file:py-2 file:font-bold file:text-[#0EA5E9]"
            />
          </div>
        )}

        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">Malmaterial</label>
          <input
            type="text"
            value={materialInput}
            onChange={(e) => setMaterialInput(e.target.value)}
            placeholder="z. B. Polychromos, Ohuhu Marker"
            className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
          />
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">Notiz</label>
          <input
            type="text"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="Kurze Notiz zu Farben oder Licht..."
            className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-xl bg-[#F97316] py-3 text-sm font-bold text-white shadow-sm disabled:opacity-50"
        >
          {loading ? 'Wird gespeichert...' : 'Speichern & Veröffentlichen'}
        </button>
      </div>
    </form>
  );
}
