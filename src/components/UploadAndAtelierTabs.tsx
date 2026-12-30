'use client';

import React, { useState } from 'react';
import { Artwork } from '@/types/cocolor';
import {
  getOrCreateBookByIsbn,
  uploadImageToStorage,
  createNewArtworkWithStep,
  addWipStepToArtwork,
  savePageTemplate,
} from '@/lib/cocolorApi';

export function UploadTab({
  onOpenScanner,
  scannedIsbn,
  existingArtworks,
  onUploadSuccess,
}: {
  onOpenScanner: () => void;
  scannedIsbn?: string;
  existingArtworks: Artwork[];
  onUploadSuccess: (bookIsbn: string, pageNumber: number) => void;
}) {
  const [uploadMode, setUploadMode] = useState<'new' | 'wip'>('new');
  const [isbnInput, setIsbnInput] = useState(scannedIsbn || '');
  const [artistName, setArtistName] = useState('Katja M.');
  const [pageNumber, setPageNumber] = useState(24);
  const [selectedArtworkId, setSelectedArtworkId] = useState(existingArtworks[0]?.id || '');
  const [stage, setStage] = useState('1. Rohversion');
  const [materialInput, setMaterialInput] = useState('');
  const [note, setNote] = useState('');
  const [artFile, setArtFile] = useState<File | null>(null);
  const [templateFile, setTemplateFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);

  React.useEffect(() => {
    if (scannedIsbn) setIsbnInput(scannedIsbn);
  }, [scannedIsbn]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!artFile) {
      alert('Bitte wähle zuerst ein Foto deines Kunstwerks aus.');
      return;
    }

    setLoading(true);
    try {
      const materials = materialInput
        .split(',')
        .map((m) => m.trim())
        .filter(Boolean);

      const imageUrl = await uploadImageToStorage(artFile, 'steps');

      if (uploadMode === 'new') {
        if (!isbnInput.trim()) {
          alert('Bitte gib eine ISBN ein oder scanne das Buch.');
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
          artistName,
          stage,
          imageUrl,
          note,
          materials,
        });

        onUploadSuccess(book.isbn, pageNumber);
      } else {
        const target = existingArtworks.find((a) => a.id === selectedArtworkId) || existingArtworks[0];
        if (!target) {
          alert('Kein bestehendes Werk ausgewählt.');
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
      alert('Fehler beim Hochladen: ' + (err?.message || 'Unbekannter Fehler'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="p-4">
      <h2 className="text-lg font-extrabold text-slate-900 mb-4">Werk teilen</h2>

      <div className="grid grid-cols-2 rounded-xl bg-slate-200/70 p-1 mb-5">
        <button
          type="button"
          onClick={() => setUploadMode('new')}
          className={`rounded-lg py-2 text-xs font-semibold transition ${
            uploadMode === 'new' ? 'bg-white text-[#0EA5E9] shadow-2xs' : 'text-slate-600'
          }`}
        >
          Neues Bild starten
        </button>
        <button
          type="button"
          onClick={() => setUploadMode('wip')}
          className={`rounded-lg py-2 text-xs font-semibold transition ${
            uploadMode === 'wip' ? 'bg-white text-[#F97316] shadow-2xs' : 'text-slate-600'
          }`}
        >
          + WIP-Schritt anhängen
        </button>
      </div>

      <div className="space-y-4 bg-white p-4 rounded-2xl border border-slate-200/80 shadow-2xs">
        {uploadMode === 'new' ? (
          <>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Buch-ISBN scannen oder eintippen
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={isbnInput}
                  onChange={(e) => setIsbnInput(e.target.value)}
                  placeholder="z. B. 9781780671062"
                  className="flex-1 rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-[#0EA5E9] focus:outline-none"
                />
                <button
                  type="button"
                  onClick={onOpenScanner}
                  className="rounded-xl bg-sky-50 px-3 py-2 text-xs font-bold text-[#0EA5E9] border border-sky-200 hover:bg-sky-100"
                >
                  📷 Scan
                </button>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Dein Künstlername</label>
              <input
                type="text"
                value={artistName}
                onChange={(e) => setArtistName(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
              />
            </div>
          </>
        ) : (
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Bestehendes Werk wählen
            </label>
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
              <label className="block text-xs font-bold text-slate-700 mb-1">Buchseite</label>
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
          <label className="block text-xs font-bold text-slate-700 mb-1">Foto deines Kunstwerks *</label>
          <input
            type="file"
            accept="image/*"
            onChange={(e) => setArtFile(e.target.files?.[0] || null)}
            className="w-full text-xs text-slate-600 file:mr-3 file:rounded-lg file:border-0 file:bg-orange-50 file:px-3 file:py-1.5 file:font-semibold file:text-[#F97316]"
          />
        </div>

        {uploadMode === 'new' && (
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Optional: Unbemalte Rohseite (Vorlage)
            </label>
            <input
              type="file"
              accept="image/*"
              onChange={(e) => setTemplateFile(e.target.files?.[0] || null)}
              className="w-full text-xs text-slate-600 file:mr-3 file:rounded-lg file:border-0 file:bg-sky-50 file:px-3 file:py-1.5 file:font-semibold file:text-[#0EA5E9]"
            />
          </div>
        )}

        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">Malmaterial</label>
          <input
            type="text"
            value={materialInput}
            onChange={(e) => setMaterialInput(e.target.value)}
            placeholder="z. B. Polychromos, Ohuhu Marker, Gelstift"
            className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-[#0EA5E9] focus:outline-none"
          />
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">Notiz zum Schritt</label>
          <textarea
            rows={2}
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="Welche Farben oder Techniken hast du genutzt?"
            className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-[#0EA5E9] focus:outline-none"
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-xl bg-[#F97316] py-3 text-sm font-bold text-white shadow-sm hover:bg-orange-600 disabled:opacity-50 transition"
        >
          {loading ? 'Wird hochgeladen...' : 'Bild hochladen'}
        </button>
      </div>
    </form>
  );
}

export function AtelierTab({ artworks }: { artworks: Artwork[] }) {
  const allMaterials = Array.from(
    new Set(artworks.flatMap((a) => a.steps.flatMap((s) => s.materials)))
  );
  const materials =
    allMaterials.length > 0
      ? allMaterials
      : ['Faber-Castell Polychromos', 'Prismacolor Premier', 'Caran d’Ache Blender'];

  return (
    <div className="p-4 space-y-5">
      <div className="flex items-center gap-3.5 bg-white p-4 rounded-2xl border border-slate-200/80">
        <img
          src="https://unsplash.com"
          alt="Profil"
          className="h-16 w-16 rounded-full object-cover border-2 border-[#0EA5E9]"
        />
        <div className="flex-1">
          <h2 className="text-base font-extrabold text-slate-900">Katja M.</h2>
          <p className="text-xs text-slate-500">@ColoringKatja</p>
          <div className="flex gap-4 mt-2 text-xs text-slate-600">
            <span><strong className="text-slate-900">{artworks.length}</strong> Werke</span>
            <span><strong className="text-slate-900">1</strong> Buch</span>
          </div>
        </div>
      </div>

      <div className="bg-white p-4 rounded-2xl border border-slate-200/80">
        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2.5">
          Malmaterial
        </h3>
        <div className="flex flex-wrap gap-1.5">
          {materials.map((item) => (
            <span
              key={item}
              className="rounded-full bg-sky-50 border border-sky-100 px-3 py-1 text-xs font-medium text-sky-700"
            >
              ✏️ {item}
            </span>
          ))}
        </div>
      </div>

      <div>
        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2.5 px-1">
          Meine Galerie
        </h3>
        <div className="grid grid-cols-2 gap-2.5">
          {artworks.map((art) => {
            const latest = art.steps[art.steps.length - 1];
            if (!latest) return null;
            return (
              <div
                key={art.id}
                className="aspect-square overflow-hidden rounded-xl bg-white border border-slate-200/80"
              >
                <img src={latest.imageUrl} alt={art.bookTitle} className="h-full w-full object-cover" />
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
