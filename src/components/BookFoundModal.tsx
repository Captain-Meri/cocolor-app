'use client';

import React, { useState } from 'react';
import { BookInfo, saveBookToSupabase, uploadImageToStorage } from '@/lib/cocolorApi';

export default function BookFoundModal({
  initialBook,
  onConfirm,
  onClose,
}: {
  initialBook: BookInfo;
  onConfirm: (savedBook: BookInfo) => void;
  onClose: () => void;
}) {
  const [title, setTitle] = useState(initialBook.title);
  const [author, setAuthor] = useState(initialBook.author);
  const [publisher, setPublisher] = useState(initialBook.publisher || '');
  const [coverFile, setCoverFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string>(initialBook.cover_url);
  const [saving, setSaving] = useState(false);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] || null;
    setCoverFile(file);
    if (file) {
      setPreviewUrl(URL.createObjectURL(file));
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      let finalCoverUrl = initialBook.cover_url;
      if (coverFile) {
        finalCoverUrl = await uploadImageToStorage(coverFile, 'templates');
      }

      const saved = await saveBookToSupabase({
        ...initialBook,
        title: title.trim() || `Malbuch (${initialBook.isbn})`,
        author: author.trim() || 'Community-Eintrag',
        publisher: publisher.trim(),
        cover_url: finalCoverUrl,
      });
      onConfirm(saved);
    } catch (err: any) {
      alert('Konnte Buch nicht speichern: ' + (err?.message || 'Fehler'));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-xs">
      <form
        onSubmit={handleSave}
        className="w-full max-w-sm rounded-2xl bg-white p-5 shadow-2xl space-y-3.5"
      >
        <div className="flex items-center justify-between">
          <span className="rounded-full bg-sky-50 px-2.5 py-1 text-xs font-bold text-[#0EA5E9]">
            {initialBook.isNew ? 'Neues Buch erfassen' : 'Buch im Club gefunden'}
          </span>
          <button
            type="button"
            onClick={onClose}
            className="text-slate-400 hover:text-slate-700 text-sm font-bold"
          >
            ✕
          </button>
        </div>

        {/* Cover-Vorschau + Direkt-Kamera-Button */}
        <div className="flex items-center gap-3.5 bg-slate-50 p-2.5 rounded-xl border border-slate-200/80">
          <img
            src={previewUrl}
            alt="Cover"
            className="h-16 w-14 shrink-0 rounded-lg object-cover border border-slate-200 bg-white"
          />
          <div className="flex-1 min-w-0">
            <p className="text-[11px] font-bold text-slate-700 truncate">ISBN: {initialBook.isbn}</p>
            <label className="mt-1.5 inline-flex items-center gap-1 cursor-pointer rounded-lg bg-[#0EA5E9] px-2.5 py-1.5 text-[11px] font-bold text-white hover:bg-sky-600">
              <span>📷 Cover fotografieren</span>
              <input
                type="file"
                accept="image/*"
                capture="environment"
                onChange={handleFileChange}
                className="hidden"
              />
            </label>
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">Buchtitel *</label>
          <input
            type="text"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="z. B. Mein verzauberter Garten"
            className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-[#0EA5E9] focus:outline-none"
          />
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">Autor / Illustrator</label>
          <input
            type="text"
            value={author}
            onChange={(e) => setAuthor(e.target.value)}
            placeholder="z. B. Johanna Basford"
            className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-[#0EA5E9] focus:outline-none"
          />
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">Verlag (optional)</label>
          <input
            type="text"
            value={publisher}
            onChange={(e) => setPublisher(e.target.value)}
            placeholder="z. B. Bassermann Verlag"
            className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-[#0EA5E9] focus:outline-none"
          />
        </div>

        <button
          type="submit"
          disabled={saving}
          className="w-full rounded-xl bg-[#F97316] py-2.5 text-sm font-bold text-white hover:bg-orange-600 disabled:opacity-50"
        >
          {saving ? 'Wird gespeichert...' : 'Buch & Cover speichern'}
        </button>
      </form>
    </div>
  );
}
